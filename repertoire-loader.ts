import { resolveSong, type Collection, type SongRef } from './collections.ts'
import { validateSnapshot, type RepertoireSnapshot } from './repertoire.ts'
import { openRepertoireDB, readRepertoireStartup, type RepertoireStartup, type RepertoireHighWater } from './repertoire-store.ts'

export function createRepertoireLoader(initial: readonly Collection[], initialIdentity?: RepertoireHighWater) {
  if (!initial.length) throw Error('Missing initial repertoire')
  let active = initial
  let activeIdentity = initialIdentity
  let pending: RepertoireSnapshot | undefined

  return {
    collections: () => active,
    resolve: (ref: SongRef) => resolveSong(active, ref),
    hasPending: () => pending !== undefined,
    identity: () => activeIdentity && { ...activeIdentity },
    // Caller has verified the persisted bytes and is at the safe boundary.
    // Hash, not revision alone, identifies the snapshot in use.
    adoptPersisted(snapshot: RepertoireSnapshot, identity: RepertoireHighWater) {
      if (activeIdentity?.revision === identity.revision && activeIdentity.sha256 === identity.sha256) return false
      validateSnapshot(snapshot)
      if (snapshot.repertoireRevision !== identity.revision) throw Error('Invalid repertoire identity')
      active = snapshot.collections
      activeIdentity = { ...identity }
      pending = undefined
      return true
    },
    stage(snapshot: RepertoireSnapshot) {
      validateSnapshot(snapshot)
      pending = snapshot
    },
    activatePending() {
      if (!pending) return false
      active = pending.collections
      activeIdentity = undefined
      pending = undefined
      return true
    }
  }
}


// Read the persisted snapshot before exposing any navigation or musical state.
// A stalled storage operation must not hold the application indefinitely.
// The timed-out read can finish and close its connection but cannot change
// the loader created from the embedded fallback.
export async function createPersistentRepertoireLoader(initial: readonly Collection[]) {
  const read = async (): Promise<RepertoireStartup> => {
    let db: IDBDatabase | undefined
    try {
      db = await openRepertoireDB()
      return await readRepertoireStartup(db)
    } catch {
      return { source: 'initial', issues: ['storage-unavailable'] }
    } finally { db?.close() }
  }
  let timer: ReturnType<typeof setTimeout> | undefined
  const startup = await Promise.race([
    read(),
    new Promise<RepertoireStartup>(resolve => {
      timer = setTimeout(() => resolve({ source: 'initial', issues: ['storage-timeout'] }), 3000)
    })
  ]).finally(() => clearTimeout(timer))
  if (startup.issues.length) console.warn('Repertorio locale:', startup.issues.join(', '))
  // Pending remains persisted and untouched. I02.6 will coordinate its
  // transactional activation with the safe library boundary; never promote
  // it merely by constructing this loader.
  return createRepertoireLoader(startup.snapshot?.collections ?? initial, startup.selectedIdentity)
}
