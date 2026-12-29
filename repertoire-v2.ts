import type { Collection } from './collections.ts'
import {
  validateManifest, validateSnapshot, verifySnapshot, snapshotPath,
  type RepertoireManifest, type RepertoireSnapshot
} from './repertoire.ts'

export type RepertoirePackage = Readonly<{ packageId: string; label: string }>
export type PackageCollection = Collection & Readonly<{ packageId: string }>
export type RepertoireManifestV2 = Omit<RepertoireManifest, 'schemaVersion'> & { schemaVersion: 2 }
export type RepertoireSnapshotV2 = Omit<RepertoireSnapshot, 'schemaVersion' | 'collections'> & {
  schemaVersion: 2
  packages: readonly RepertoirePackage[]
  collections: readonly PackageCollection[]
}
export type SupportedManifest = RepertoireManifest | RepertoireManifestV2
export type SupportedSnapshot = RepertoireSnapshot | RepertoireSnapshotV2

function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw Error(message)
}
function record(value: unknown, at: string): asserts value is Record<string, unknown> {
  check(typeof value === 'object' && value !== null && !Array.isArray(value), at + ': invalid object')
}
function exact(value: unknown, keys: readonly string[], at: string): asserts value is Record<string, unknown> {
  record(value, at)
  check(Object.keys(value).length === keys.length && keys.every(k => Object.hasOwn(value, k)), at + ': invalid properties')
}
export function validPackageId(id: unknown): id is string {
  return typeof id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)
}
export function validatePackage(value: unknown): asserts value is RepertoirePackage {
  exact(value, ['packageId', 'label'], 'Package')
  check(validPackageId(value.packageId), 'Package: invalid ID')
  check(typeof value.label === 'string' && value.label.trim().length > 0, 'Package: invalid label')
}
export function validateManifestV2(value: unknown): asserts value is RepertoireManifestV2 {
  exact(value, ['schemaVersion', 'repertoireRevision', 'sourceRevision', 'snapshot'], 'Manifest')
  check(value.schemaVersion === 2, 'Manifest: unsupported schema')
  // Reuse every version-independent constraint without changing the v1 validator.
  validateManifest({ ...value, schemaVersion: 1 })
}
export function validateSnapshotV2(value: unknown): asserts value is RepertoireSnapshotV2 {
  exact(value, ['schemaVersion', 'repertoireRevision', 'sourceRevision', 'packages', 'collections'], 'Snapshot')
  check(value.schemaVersion === 2, 'Snapshot: unsupported schema')
  check(Array.isArray(value.packages) && value.packages.length > 0, 'Snapshot: missing packages')
  const ids = new Set<string>()
  for (const p of value.packages) {
    validatePackage(p)
    check(!ids.has(p.packageId), 'Package: duplicate ID')
    ids.add(p.packageId)
  }
  check(Array.isArray(value.collections), 'Snapshot: invalid collections')
  const used = new Set<string>()
  const collections = value.collections.map(c => {
    exact(c, ['packageId', 'collectionId', 'label', 'catalog', 'sources'], 'Collection')
    check(typeof c.packageId === 'string' && ids.has(c.packageId), 'Collection: unknown package')
    used.add(c.packageId)
    // Keep logical catalog paths and exact raw sources; no archive root/status/registry.
    const { packageId: _, ...collection } = c
    return collection
  })
  validateSnapshot({
    schemaVersion: 1, repertoireRevision: value.repertoireRevision,
    sourceRevision: value.sourceRevision, collections
  })
  check(used.size === ids.size, 'Snapshot: package without collections')
}

export function validateSupportedManifest(value: unknown): asserts value is SupportedManifest {
  record(value, 'Manifest')
  if (value.schemaVersion === 2) validateManifestV2(value)
  else validateManifest(value)
}
export function validateSupportedSnapshot(value: unknown): asserts value is SupportedSnapshot {
  record(value, 'Snapshot')
  if (value.schemaVersion === 2) validateSnapshotV2(value)
  else validateSnapshot(value)
}
export function readSupportedManifest(text: string): SupportedManifest {
  const value: unknown = JSON.parse(text)
  validateSupportedManifest(value)
  return value
}
export function readSupportedSnapshot(text: string): SupportedSnapshot {
  const value: unknown = JSON.parse(text)
  validateSupportedSnapshot(value)
  return value
}
export async function verifySupportedSnapshot(bytes: Uint8Array<ArrayBuffer>, manifest: SupportedManifest): Promise<SupportedSnapshot> {
  validateSupportedManifest(manifest)
  if (manifest.schemaVersion === 1) return verifySnapshot(bytes, manifest)
  check(bytes.byteLength === manifest.snapshot.bytes, 'Snapshot: size mismatch')
  const hash = await sha256(bytes)
  check(hash === manifest.snapshot.sha256, 'Snapshot: SHA-256 mismatch')
  const snapshot = readSupportedSnapshot(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
  check(snapshot.schemaVersion === manifest.schemaVersion, 'Snapshot: schema mismatch')
  check(snapshot.repertoireRevision === manifest.repertoireRevision, 'Snapshot: repertoire revision mismatch')
  check(snapshot.sourceRevision === manifest.sourceRevision, 'Snapshot: source revision mismatch')
  return snapshot
}
async function sha256(bytes: Uint8Array<ArrayBuffer>) {
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
}

// Pure producer boundary for P01/P05: accepts a logical, already selected model,
// never scans files, edits a registry, infers a scope or publishes. Require an
// explicit previous revision and the exact collection scope approved by caller.
export async function encodeRepertoireV2(input: RepertoireSnapshotV2, previousRevision: number,
    allowedCollectionIds: readonly string[]) {
  check(Number.isSafeInteger(previousRevision) && previousRevision >= 0 &&
    input.repertoireRevision === previousRevision + 1, 'Snapshot: non-monotone revision')
  validateSnapshotV2(input)
  const allowed = new Set(allowedCollectionIds)
  check(allowed.size === allowedCollectionIds.length &&
    allowed.size === input.collections.length &&
    input.collections.every(c => allowed.has(c.collectionId)), 'Snapshot: unexpected collection scope')
  // Encode before awaiting; do not retain mutable input.
  const bytes = new TextEncoder().encode(JSON.stringify(input))
  const serialized: unknown = JSON.parse(new TextDecoder().decode(bytes))
  validateSnapshotV2(serialized)
  check(serialized.repertoireRevision === input.repertoireRevision && serialized.sourceRevision === input.sourceRevision &&
    serialized.collections.length === allowed.size && serialized.collections.every(c => allowed.has(c.collectionId)),
    'Snapshot: unexpected serialized model')
  const manifest: RepertoireManifestV2 = {
    schemaVersion: 2, repertoireRevision: serialized.repertoireRevision, sourceRevision: serialized.sourceRevision,
    snapshot: { path: snapshotPath(serialized.repertoireRevision), sha256: await sha256(bytes), bytes: bytes.byteLength }
  }
  await verifySupportedSnapshot(bytes, manifest)
  return { manifest, bytes }
}
