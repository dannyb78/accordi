import { createPackageRepertoireLoader } from './repertoire-loader-v2.ts'
import { openPackageRepertoireDB, packageRepertoireStore } from './repertoire-store-v2.ts'
import { createVersionedRepertoireTransport } from './repertoire-sync.ts'
import { wireRepertoireSession, type RepertoireSessionStorage, type RepertoireSessionHooks } from './repertoire-session.ts'
import { readSupportedManifest, verifySupportedSnapshot,
  type SupportedManifest, type SupportedSnapshot } from './repertoire-v2.ts'
import type { RepertoireStartup } from './repertoire-store.ts'

async function withDB<T>(task: (db: IDBDatabase) => Promise<T>): Promise<T> {
  const db = await openPackageRepertoireDB()
  try { return await task(db) } finally { db.close() }
}
export function nativePackageRepertoireSessionStorage(): RepertoireSessionStorage<SupportedSnapshot> {
  return {
    read: () => withDB(db => packageRepertoireStore.readRepertoireStartup(db)),
    activate: (id, guard) => withDB(db => packageRepertoireStore.activateRepertoireSnapshot(db,id,guard)),
    rollback: (id, guard) => withDB(db => packageRepertoireStore.rollbackRepertoireSnapshot(db,id,guard))
  }
}
export function persistentPackageRepertoireTransport(baseUrl: string) {
  return createVersionedRepertoireTransport(baseUrl,{
    inspect: manifest => withDB(db => packageRepertoireStore.inspectRepertoireManifest(db,manifest)),
    stage: (manifest,bytes) => withDB(db => packageRepertoireStore.stageRepertoireSnapshot(db,manifest,bytes))
  },{readManifest:readSupportedManifest, verifySnapshot:verifySupportedSnapshot})
}

// P05 supplies the original verified embedded bytes and manifest. They are
// never converted to a fake revision/identity or written over a local copy.
export async function createPersistentPackageRepertoireLoader(initialBytes: Uint8Array<ArrayBuffer>,
    initialManifest: SupportedManifest, timeout = 3000) {
  const manifest = structuredClone(initialManifest)
  const initial = await verifySupportedSnapshot(new Uint8Array(initialBytes),manifest)
  const fallback = createPackageRepertoireLoader(initial,{
    revision:manifest.repertoireRevision, sha256:manifest.snapshot.sha256
  })
  let timer: ReturnType<typeof setTimeout> | undefined
  const startup = await Promise.race([
    withDB(db => packageRepertoireStore.readRepertoireStartup(db)).catch((): RepertoireStartup<SupportedSnapshot> =>
      ({source:'initial',issues:['storage-unavailable']})),
    new Promise<RepertoireStartup<SupportedSnapshot>>(resolve => {
      timer = setTimeout(() => resolve({source:'initial',issues:['storage-timeout']}),timeout)
    })
  ]).finally(() => clearTimeout(timer))
  if (startup.issues.length) console.warn('Repertorio locale:',startup.issues.join(', '))
  // Do not promote pending on startup. If migration completes after timeout,
  // the existing safe session boundary will reconcile persisted state later.
  return startup.snapshot && startup.selectedIdentity
    ? createPackageRepertoireLoader(startup.snapshot,startup.selectedIdentity) : fallback
}
export function setupPackageRepertoireSession(loader: ReturnType<typeof createPackageRepertoireLoader>,
    baseUrl: string, hooks: Omit<RepertoireSessionHooks,'notifyPeers'>) {
  return wireRepertoireSession(loader,nativePackageRepertoireSessionStorage(),
    persistentPackageRepertoireTransport(baseUrl),hooks,'chords-repertoire-v2')
}
