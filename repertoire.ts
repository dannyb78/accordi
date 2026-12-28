import type { Collection } from './collections.js'

export type RepertoireManifest = {
  schemaVersion: 1
  repertoireRevision: number
  sourceRevision: string
  snapshot: { path: string; sha256: string; bytes: number }
}
export type RepertoireSnapshot = {
  schemaVersion: 1
  repertoireRevision: number
  sourceRevision: string
  collections: readonly Collection[]
}
function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}
function object(value: unknown, allowed: readonly string[], at: string): asserts value is Record<string, unknown> {
  check(typeof value === 'object' && value !== null && !Array.isArray(value), at + ': invalid object')
  check(Object.keys(value).every(key => allowed.includes(key)), at + ': unknown property')
}
function positiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}
function hex(value: unknown, length: number): value is string {
  return typeof value === 'string' && value.length === length && /^[0-9a-f]+$/.test(value)
}
function revision(data: Record<string, unknown>, at: string) {
  check(data.schemaVersion === 1, at + ': unsupported schema')
  check(positiveInteger(data.repertoireRevision), at + ': invalid repertoire revision')
  check(hex(data.sourceRevision, 40), at + ': invalid source revision')
}
export function snapshotPath(repertoireRevision: number) {
  check(positiveInteger(repertoireRevision), 'Invalid repertoire revision')
  return `snapshots/${repertoireRevision}/repertoire.json`
}
export function validateManifest(value: unknown): asserts value is RepertoireManifest {
  object(value, ['schemaVersion', 'repertoireRevision', 'sourceRevision', 'snapshot'], 'Manifest')
  revision(value, 'Manifest')
  const snapshot = value.snapshot
  object(snapshot, ['path', 'sha256', 'bytes'], 'Manifest snapshot')
  check(snapshot.path === snapshotPath(value.repertoireRevision as number), 'Manifest: invalid snapshot path')
  check(hex(snapshot.sha256, 64), 'Manifest: invalid SHA-256')
  check(positiveInteger(snapshot.bytes), 'Manifest: invalid snapshot size')
}
export function readManifest(text: string): RepertoireManifest {
  const value: unknown = JSON.parse(text)
  validateManifest(value)
  return value
}
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
function validUuid(value: unknown): value is string {
  return typeof value === 'string' && value.length === 36 && uuidPattern.test(value)
}
function validPath(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith('songs/')
    && /\.crd$/i.test(value) && !value.includes('\\')
    && !/[\u0000-\u001f\u007f]/.test(value)
    && value.split('/').every(part => part !== '' && part !== '.' && part !== '..')
}
function nonEmpty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}
export function validateSnapshot(value: unknown): asserts value is RepertoireSnapshot {
  object(value, ['schemaVersion', 'repertoireRevision', 'sourceRevision', 'collections'], 'Snapshot')
  revision(value, 'Snapshot')
  check(Array.isArray(value.collections) && value.collections.length > 0, 'Snapshot: missing collections')
  const collectionIds = new Set<string>()
  for (const collection of value.collections) {
    object(collection, ['collectionId', 'label', 'catalog', 'sources'], 'Collection')
    check(validUuid(collection.collectionId), 'Collection: invalid ID')
    check(!collectionIds.has(collection.collectionId), 'Collection: duplicate ID')
    collectionIds.add(collection.collectionId)
    check(nonEmpty(collection.label), 'Collection: invalid label')
    check(Array.isArray(collection.catalog), 'Collection: invalid catalog')
    const sources = collection.sources
    check(typeof sources === 'object' && sources !== null && !Array.isArray(sources), 'Collection: invalid sources')
    const raw = sources as Record<string, unknown>
    const ids = new Set<string>()
    const paths = new Set<string>()
    for (const song of collection.catalog) {
      object(song, ['id', 'path', 'title', 'artist', 'key'], 'Song')
      check(validUuid(song.id), 'Song: invalid ID')
      check(!ids.has(song.id), 'Song: duplicate ID')
      ids.add(song.id)
      check(validPath(song.path), 'Song: invalid path')
      check(!paths.has(song.path), 'Song: duplicate path')
      paths.add(song.path)
      check(typeof song.title === 'string', 'Song: invalid title')
      if (Object.hasOwn(song, 'artist')) check(nonEmpty(song.artist), 'Song: invalid artist')
      if (Object.hasOwn(song, 'key')) check(nonEmpty(song.key), 'Song: invalid key')
      check(Object.hasOwn(raw, song.path), 'Song: missing source')
      check(typeof raw[song.path] === 'string', 'Song: invalid source')
    }
    check(Object.keys(raw).length === paths.size && Object.keys(raw).every(path => paths.has(path)), 'Collection: unexpected source')
  }
}
export function readSnapshot(text: string): RepertoireSnapshot {
  const value: unknown = JSON.parse(text)
  validateSnapshot(value)
  return value
}
export async function verifySnapshot(bytes: Uint8Array<ArrayBuffer>, manifest: RepertoireManifest): Promise<RepertoireSnapshot> {
  validateManifest(manifest)
  check(bytes.byteLength === manifest.snapshot.bytes, 'Snapshot: size mismatch')
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
  check(hash === manifest.snapshot.sha256, 'Snapshot: SHA-256 mismatch')
  const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  const snapshot = readSnapshot(text)
  check(snapshot.schemaVersion === manifest.schemaVersion, 'Snapshot: schema mismatch')
  check(snapshot.repertoireRevision === manifest.repertoireRevision, 'Snapshot: repertoire revision mismatch')
  check(snapshot.sourceRevision === manifest.sourceRevision, 'Snapshot: source revision mismatch')
  return snapshot
}
