import {
  createRepertoireStore, openRepertoireGeneration, readLocalState,
  readRepertoireRecord, REPERTOIRE_DB, REPERTOIRE_DB_VERSION,
  type LocalState
} from './repertoire-store.ts'
import { validateSupportedManifest, verifySupportedSnapshot,
  type SupportedManifest, type SupportedSnapshot } from './repertoire-v2.ts'
import { normalizeRepertoire, copyLegacyMapping } from './repertoire-model.ts'
import { LEGACY_PACKAGES, type LegacyPackage } from './repertoire-legacy.ts'

// Never upgrade or delete the v1 database: older service-worker clients may
// still be alive, and application rollback must retain their exact copies.
export const PACKAGE_REPERTOIRE_DB = 'chords-repertoire-v2'
export const PACKAGE_REPERTOIRE_DB_VERSION = 1
export const MIGRATION_KEY = 'legacyImport'
const marker = 'v1-copy-complete'
const slots = ['active', 'previous', 'pending'] as const
const empty = (): LocalState => ({active: undefined, previous: undefined, pending: undefined, highWater: undefined})

function openExistingLegacy(): Promise<IDBDatabase | undefined> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(REPERTOIRE_DB, REPERTOIRE_DB_VERSION)
    let absent = false, blocked = false
    req.onupgradeneeded = event => {
      // No legacy DB on fresh install. Abort the creation rather than write
      // any data or schema into the legacy generation.
      absent = event.oldVersion === 0
      req.transaction!.abort()
    }
    req.onerror = () => absent ? resolve(undefined) : reject(req.error)
    req.onblocked = () => { blocked = true; reject(Error('Legacy repertoire database blocked')) }
    req.onsuccess = () => {
      const db = req.result
      if (blocked) { db.close(); return }
      db.onversionchange = () => db.close()
      resolve(db)
    }
  })
}

async function captureLegacy(): Promise<LocalState> {
  const db = await openExistingLegacy()
  if (!db) return empty()
  try { return await readLocalState(db) } finally { db.close() }
}

// One transaction in the destination; no cross-database atomicity is claimed.
// Source was captured by one readonly transaction. If a peer initializes first,
// its complete copy wins, including any subsequently acquired revisions.
function commitImport(db: IDBDatabase, source: LocalState): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['snapshots','state'], 'readwrite')
    const snapshots = tx.objectStore('snapshots'), state = tx.objectStore('state')
    let failure: unknown
    tx.oncomplete = () => resolve()
    tx.onabort = () => reject(failure ?? tx.error ?? Error('Repertoire migration aborted'))
    const ready = state.get(MIGRATION_KEY)
    const snapshotCount = snapshots.count(), stateCount = state.count()
    stateCount.onsuccess = () => {
      try {
        if (ready.result === marker) return
        if (ready.result !== undefined || snapshotCount.result !== 0 || stateCount.result !== 0)
          throw Error('Unmarked repertoire generation')
        // Raw records and watermark are copied exactly, not re-encoded. Damage
        // is not made valid by migration: the same verification/fallback engine
        // runs on every read and before any activation or repair.
        for (const key of slots) if (source[key] !== undefined) snapshots.put(source[key],key)
        if (source.highWater !== undefined) state.put(source.highWater,'highWater')
        state.put(marker,MIGRATION_KEY)
      } catch (error) { failure = error; tx.abort() }
    }
  })
}

export async function openPackageRepertoireDB(): Promise<IDBDatabase> {
  const db = await openRepertoireGeneration(PACKAGE_REPERTOIRE_DB, PACKAGE_REPERTOIRE_DB_VERSION)
  try {
    const ready = await readRepertoireRecord(db,'state',MIGRATION_KEY)
    if (ready !== marker) {
      if (ready !== undefined) throw Error('Invalid repertoire migration marker')
      await commitImport(db, await captureLegacy())
    }
    return db
  } catch (error) { db.close(); throw error }
}

// Production mapping defaults to the explicit immutable P02 legacy mapping.
// A separate injected mapping is permitted only by test callers. Validation
// includes normalization: an unmapped legacy record is never an adoptable
// snapshot and cannot enter pending via network staging.
export function createPackageRepertoireStore(mapping: readonly LegacyPackage[] = LEGACY_PACKAGES) {
  const legacy = copyLegacyMapping(mapping)
  return createRepertoireStore<SupportedManifest, SupportedSnapshot>({
    validateManifest: validateSupportedManifest,
    async verifySnapshot(bytes, manifest) {
      const snapshot = await verifySupportedSnapshot(bytes,manifest)
      normalizeRepertoire(snapshot,legacy)
      return snapshot
    }
  }, PACKAGE_REPERTOIRE_DB,{key:MIGRATION_KEY,value:marker})
}
export const packageRepertoireStore = createPackageRepertoireStore()
