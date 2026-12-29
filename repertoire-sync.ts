import { readManifest, verifySnapshot, type RepertoireManifest } from './repertoire.ts'
import { openRepertoireDB, inspectRepertoireManifest, stageRepertoireSnapshot, type StageResult } from './repertoire-store.ts'

export const REPERTOIRE_SYNC_INTERVAL = 5 * 60 * 1000
const NETWORK_TIMEOUT = 30_000
const MANIFEST_LIMIT = 16 * 1024

type Preflight = 'download' | 'unchanged' | 'obsolete'
type ManifestShape = Omit<RepertoireManifest,'schemaVersion'> & {schemaVersion: number}
export type RepertoireTransport<M = RepertoireManifest> = {
  inspect(manifest: M): Promise<Preflight>
  stage(manifest: M, bytes: Uint8Array<ArrayBuffer>): Promise<StageResult>
}
export type RepertoireSyncResult = StageResult | 'offline' | 'throttled' | 'error'

// Read decoded HTTP bytes, not Content-Length (which may describe compressed
// bytes). Reject as soon as the declared maximum is exceeded.
async function readBytes(response: Response, max: number): Promise<Uint8Array<ArrayBuffer>> {
  if (!response.ok || !response.body) throw new Error('Repertoire HTTP response unavailable')
  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let length = 0
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      length += value.byteLength
      if (length > max) throw new Error('Repertoire response too large')
      chunks.push(value)
    }
  } catch (error) {
    void reader.cancel().catch(() => {})
    throw error
  } finally { reader.releaseLock() }
  const bytes = new Uint8Array(length)
  let offset = 0
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength }
  return bytes
}

// The deployment supplies a fixed base URL; the manifest can only select a
// revision-specific relative path validated by readManifest.
export function createRepertoireTransport(baseUrl: string, storage: RepertoireTransport,
    request: typeof fetch = fetch, timeout = NETWORK_TIMEOUT) {
  return createVersionedRepertoireTransport(baseUrl,storage,{readManifest,verifySnapshot},request,timeout)
}

export function createVersionedRepertoireTransport<M extends ManifestShape>(baseUrl: string, storage: RepertoireTransport<M>,
    codec: {readManifest(text: string): M; verifySnapshot(bytes: Uint8Array<ArrayBuffer>, manifest: M): Promise<unknown>},
    request: typeof fetch = fetch, timeout = NETWORK_TIMEOUT) {
  const base = new URL(baseUrl)
  if (!['https:', 'http:'].includes(base.protocol) || base.username || base.password ||
      base.search || base.hash || !base.pathname.endsWith('/')) throw new Error('Invalid repertoire base URL')
  async function get(path: string, limit: number) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeout)
    try {
      const response = await request(new URL(path, base), {
        signal: controller.signal, cache: 'no-store', credentials: 'omit', redirect: 'error'
      })
      return await readBytes(response, limit)
    } finally { clearTimeout(timer) }
  }
  return async (): Promise<StageResult> => {
    const manifest = codec.readManifest(new TextDecoder('utf-8', { fatal: true }).decode(await get('manifest.json', MANIFEST_LIMIT)))
    const preflight = await storage.inspect(manifest)
    if (preflight !== 'download') return preflight
    const bytes = await get(manifest.snapshot.path, manifest.snapshot.bytes)
    await codec.verifySnapshot(bytes, manifest)
    return storage.stage(manifest, bytes)
  }
}

export function persistentRepertoireTransport(baseUrl: string) {
  async function withDB<T>(task: (db: IDBDatabase) => Promise<T>): Promise<T> {
    const db = await openRepertoireDB()
    try { return await task(db) } finally { db.close() }
  }
  return createRepertoireTransport(baseUrl, {
    inspect: manifest => withDB(db => inspectRepertoireManifest(db, manifest)),
    stage: (manifest, bytes) => withDB(db => stageRepertoireSnapshot(db, manifest, bytes))
  })
}

// No polling: the UI calls refresh on startup, visibility, online and library
// return. Manual refresh bypasses the interval, but joins an in-flight attempt.
// Each attempt (including a failure or a manual request) establishes the next
// automatic eligibility time. The interval is per running client.
export function createRepertoireSync(transfer: () => Promise<StageResult>,
    online: () => boolean, now: () => number = () => performance.now()) {
  let lastAttempt: number | undefined
  let inFlight: Promise<RepertoireSyncResult> | undefined
  function refresh(manual = false): Promise<RepertoireSyncResult> {
    if (inFlight) return inFlight
    if (!online()) return Promise.resolve('offline')
    const time = now()
    if (!manual && lastAttempt !== undefined && time - lastAttempt < REPERTOIRE_SYNC_INTERVAL)
      return Promise.resolve('throttled')
    lastAttempt = time
    inFlight = Promise.resolve().then(transfer).catch(() => 'error' as const)
      .finally(() => { inFlight = undefined })
    return inFlight
  }
  return { refresh, busy: () => inFlight !== undefined }
}
