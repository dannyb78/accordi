import { resolveSong, type SongRef } from './collections.ts'
import { LEGACY_PACKAGES, type LegacyPackage } from './repertoire-legacy.ts'
import {
  validPackageId, validatePackage, validateSupportedSnapshot,
  type PackageCollection, type RepertoirePackage, type SupportedSnapshot
} from './repertoire-v2.ts'

export type NormalizedCollection = Readonly<Omit<PackageCollection, 'catalog'> & {
  catalog: readonly Readonly<PackageCollection['catalog'][number]>[]
}>
export type RepertoireModel = Readonly<{
  schemaVersion: 1 | 2
  repertoireRevision: number
  sourceRevision: string
  packages: readonly RepertoirePackage[]
  collections: readonly NormalizedCollection[]
}>

// Validate and copy injected mappings, including fixture mappings. A collection
// must belong to exactly one package. Extra mapped collections are not exposed.
export function copyLegacyMapping(mapping: readonly LegacyPackage[]): readonly LegacyPackage[] {
  const packages = new Set<string>(), collections = new Set<string>()
  return Object.freeze(mapping.map(p => {
    const { packageId, label, collectionIds } = p
    validatePackage({ packageId, label })
    if (packages.has(packageId) || !Array.isArray(collectionIds) || !collectionIds.length)
      throw Error('Legacy: invalid package mapping')
    packages.add(packageId)
    for (const id of collectionIds) {
      if (!validPackageId(id) || collections.has(id)) throw Error('Legacy: duplicate or invalid collection mapping')
      collections.add(id)
    }
    return Object.freeze({ packageId, label, collectionIds: Object.freeze([...collectionIds]) })
  }))
}

export function normalizeRepertoire(snapshot: SupportedSnapshot, mapping: readonly LegacyPackage[] = LEGACY_PACKAGES): RepertoireModel {
  validateSupportedSnapshot(snapshot)
  let packages: readonly RepertoirePackage[]
  let collections: readonly PackageCollection[]
  if (snapshot.schemaVersion === 2) {
    packages = snapshot.packages
    collections = snapshot.collections
  } else {
    const legacy = copyLegacyMapping(mapping)
    const byCollection = new Map(legacy.flatMap(p => p.collectionIds.map(id => [id, p.packageId] as const)))
    collections = snapshot.collections.map(c => {
      const packageId = byCollection.get(c.collectionId)
      if (!packageId) throw Error('Legacy: unmapped collection ' + c.collectionId)
      return { ...c, packageId }
    })
    const used = new Set(collections.map(c => c.packageId))
    packages = legacy.filter(p => used.has(p.packageId))
  }
  // Do not freeze or rewrite the caller's validated bytes/object. Copy the
  // whole model; only immutable strings are shared. Preserve both array orders.
  return Object.freeze({
    schemaVersion: snapshot.schemaVersion,
    repertoireRevision: snapshot.repertoireRevision,
    sourceRevision: snapshot.sourceRevision,
    packages: Object.freeze(packages.map(p => Object.freeze({ packageId: p.packageId, label: p.label }))),
    collections: Object.freeze(collections.map(c => Object.freeze({
      packageId: c.packageId, collectionId: c.collectionId, label: c.label,
      catalog: Object.freeze(c.catalog.map(song => Object.freeze({ ...song }))),
      sources: Object.freeze({ ...c.sources })
    })))
  })
}
export function resolveModel(model: RepertoireModel, ref: SongRef) {
  const found = resolveSong(model.collections, ref)
  return found && Object.freeze(found)
}
