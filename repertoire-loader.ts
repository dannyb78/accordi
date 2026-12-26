import { resolveSong, type Collection, type SongRef } from './collections.ts'
import { validateSnapshot, type RepertoireSnapshot } from './repertoire.ts'
import { openRepertoireDB, readRepertoireStartup, type RepertoireStartup } from './repertoire-store.ts'

export function createRepertoireLoader(initial: readonly Collection[]) {
  if (!initial.length) throw Error('Missing initial repertoire')
  let active = initial
  let pending: RepertoireSnapshot | undefined

  return {
    collections: () => active,
    resolve: (ref: SongRef) => resolveSong(active, ref),
    hasPending: () => pending !== undefined,
    stage(snapshot: RepertoireSnapshot) {
      validateSnapshot(snapshot)
      pending = snapshot
    },
    activatePending() {
      if (!pending) return false
      active = pending.collections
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
  return createRepertoireLoader(startup.snapshot?.collections ?? initial)
}
