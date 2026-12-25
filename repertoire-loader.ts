import { resolveSong, type Collection, type SongRef } from './collections.ts'
import { validateSnapshot, type RepertoireSnapshot } from './repertoire.ts'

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
