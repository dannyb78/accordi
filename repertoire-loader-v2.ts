import type { SongRef } from './collections.ts'
import { LEGACY_PACKAGES, type LegacyPackage } from './repertoire-legacy.ts'
import { copyLegacyMapping, normalizeRepertoire, resolveModel } from './repertoire-model.ts'
import type { SupportedSnapshot } from './repertoire-v2.ts'
import type { RepertoireHighWater } from './repertoire-store.ts'

type Identity = Readonly<RepertoireHighWater>
type Candidate = Readonly<{ model: ReturnType<typeof normalizeRepertoire>; identity: Identity }>
function same(a: Identity, b: Identity) {
  return a.revision === b.revision && a.sha256 === b.sha256
}

// In-memory package-aware loader for P02. Persistence/generation isolation and
// the reader-safe transaction boundary remain P03. The current v1 application
// continues to use repertoire-loader.ts until that integration is authorized.
export function createPackageRepertoireLoader(initial: SupportedSnapshot, initialIdentity: Identity,
    mapping: readonly LegacyPackage[] = LEGACY_PACKAGES) {
  const legacy = copyLegacyMapping(mapping)
  function candidate(snapshot: SupportedSnapshot, identity: Identity): Candidate {
    const model = normalizeRepertoire(snapshot, legacy)
    if (identity.revision !== model.repertoireRevision ||
        typeof identity.sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(identity.sha256)) throw Error('Invalid repertoire identity')
    return Object.freeze({ model, identity: Object.freeze({ revision: identity.revision, sha256: identity.sha256 }) })
  }
  let active = candidate(initial, initialIdentity)
  let pending: Candidate | undefined
  return {
    packages: () => active.model.packages,
    collections: () => active.model.collections,
    collectionsForPackage: (packageId: string) => Object.freeze(active.model.collections.filter(c => c.packageId === packageId)),
    packageForCollection: (collectionId: string) => {
      const collection = active.model.collections.find(c => c.collectionId === collectionId)
      return collection && active.model.packages.find(p => p.packageId === collection.packageId)
    },
    resolve: (ref: SongRef) => resolveModel(active.model, ref),
    identity: () => active.identity,
    hasPending: () => pending !== undefined,
    // Only verified candidates supplied by caller. No persistence or promotion
    // occurs at staging, including if normalization rejects an unknown legacy ID.
    stage(snapshot: SupportedSnapshot, identity: Identity) {
      const next = candidate(snapshot, identity)
      const current = pending ?? active
      if (next.identity.revision < current.identity.revision) throw Error('Obsolete repertoire revision')
      if (next.identity.revision === current.identity.revision) {
        if (!same(next.identity, current.identity)) throw Error('Repertoire revision conflict')
        return false
      }
      pending = next
      return true
    },
    // Caller establishes the existing safe library boundary synchronously.
    activatePending() {
      if (!pending) return false
      active = pending
      pending = undefined
      return true
    },
    // Caller has already verified bytes and committed its selected persisted
    // identity at the safe boundary. This may be an explicit local rollback;
    // the persistent highWater is not reset or managed here (P03).
    adoptPersisted(snapshot: SupportedSnapshot, identity: Identity) {
      const next = candidate(snapshot, identity)
      if (same(active.identity, next.identity)) return false
      if (active.identity.revision === next.identity.revision) throw Error('Repertoire revision conflict')
      active = next
      pending = undefined
      return true
    }
  }
}
