
import {
  verifySnapshot, validateManifest,
  type RepertoireManifest, type RepertoireSnapshot
} from './repertoire.ts'

export const REPERTOIRE_DB = 'chords-repertoire'
export const REPERTOIRE_DB_VERSION = 1

export function openRepertoireDB(): Promise<IDBDatabase> {
  return openRepertoireGeneration(REPERTOIRE_DB, REPERTOIRE_DB_VERSION)
}

export function openRepertoireGeneration(name: string, version: number): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    let blocked = false
    const request = indexedDB.open(
      name,
      version
    )

    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains('snapshots'))
        db.createObjectStore('snapshots')
      if (!db.objectStoreNames.contains('state'))
        db.createObjectStore('state')
    }

    request.onerror = () => reject(request.error)

    request.onblocked = () => {
      blocked = true
      reject(new Error('Repertoire database blocked'))
    }

    request.onsuccess = () => {
      const db = request.result
      if (blocked) {
        db.close()
        return
      }
      db.onversionchange = () => db.close()
      resolve(db)
    }
  })
}

export function readRepertoireRecord(
  db: IDBDatabase,
  store: 'snapshots' | 'state',
  key: string
): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(store, 'readonly')
    const request = transaction.objectStore(store).get(key)

    transaction.oncomplete = () => resolve(request.result)
    transaction.onabort = () => reject(transaction.error)
    transaction.onerror = () => reject(transaction.error)
  })
}

export type StoredRepertoire<M = RepertoireManifest> = {
  manifest: M
  bytes: Uint8Array<ArrayBuffer>
}


export type RepertoireHighWater = {
  revision: number
  sha256: string
}

export type StageResult = 'staged' | 'unchanged' | 'obsolete'
export type ActivationResult = 'activated' | 'missing' | 'superseded' | 'deferred'
export type RollbackResult = 'rolled-back' | 'missing' | 'superseded' | 'unchanged' | 'pending' | 'deferred'

export type LocalState = {
  active: unknown
  previous: unknown
  pending: unknown
  highWater: unknown
}
type ManifestShape = Omit<RepertoireManifest, 'schemaVersion'> & { schemaVersion: number }
type VerifiedRepertoire<M, S> = { record: StoredRepertoire<M>, snapshot: S }
export type RepertoireCodec<M extends ManifestShape, S> = {
  validateManifest: (value: unknown) => void
  verifySnapshot: (bytes: Uint8Array<ArrayBuffer>, manifest: M) => Promise<S>
}
const slots = ['active', 'previous', 'pending'] as const
const maxComparisons = 8

function highWater(value: unknown): RepertoireHighWater | undefined {
  if (value === undefined) return undefined
  const high = value as RepertoireHighWater
  if (!high || !Number.isSafeInteger(high.revision) || high.revision <= 0 ||
      typeof high.sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(high.sha256)) {
    throw new Error('Invalid repertoire high-water')
  }
  return high
}

function identity(record: StoredRepertoire<ManifestShape>): RepertoireHighWater {
  return { revision: record.manifest.repertoireRevision, sha256: record.manifest.snapshot.sha256 }
}
function sameIdentity(a: RepertoireHighWater | undefined, b: RepertoireHighWater | undefined) {
  return a === undefined ? b === undefined : b !== undefined &&
    a.revision === b.revision && a.sha256 === b.sha256
}

// All reads belong to one transaction. The callback is synchronous and invoked
// in the last request's success event, where IDB still permits new requests.
function localTransaction<T>(db: IDBDatabase, mode: IDBTransactionMode,
    action: (view: LocalState, snapshots: IDBObjectStore, state: IDBObjectStore) => T,
    abortMessage = 'Repertoire transaction aborted',
    marker?: Readonly<{key:string,value:string}>): Promise<T> {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['snapshots', 'state'], mode)
    const snapshots = transaction.objectStore('snapshots')
    const state = transaction.objectStore('state')
    let result: T
    let failure: unknown
    transaction.oncomplete = () => resolve(result)
    transaction.onabort = () => reject(failure ?? transaction.error ?? new Error(abortMessage))
    const active = snapshots.get('active')
    const previous = snapshots.get('previous')
    const pending = snapshots.get('pending')
    const high = state.get('highWater')
    const initialized = marker && state.get(marker.key)
    const last = initialized || high
    last.onsuccess = () => {
      try {
        if (marker && initialized?.result !== marker.value) throw Error('Uninitialized repertoire generation')
        result = action({ active: active.result, previous: previous.result,
          pending: pending.result, highWater: high.result }, snapshots, state)
      } catch (error) {
        failure = error
        transaction.abort()
      }
    }
  })
}
export const readLocalState = (db: IDBDatabase) => localTransaction(db, 'readonly', view => view)

export type RepertoireStartup<S = RepertoireSnapshot> = {
  source: 'active' | 'previous' | 'initial'
  snapshot?: S
  pending?: S
  pendingPresent?: boolean
  selectedIdentity?: RepertoireHighWater
  previousIdentity?: RepertoireHighWater
  highWater?: RepertoireHighWater
  issues: string[]
}


// Shared transaction engine; the legacy codec and generation remain isolated.
// Only the generation-specific codec controls which decoded snapshots may be
// staged or used as active/previous. No cryptography inside write transactions.
export function createRepertoireStore<M extends ManifestShape, S>(
    codec: RepertoireCodec<M, S>, generation = REPERTOIRE_DB,
    marker?: Readonly<{key:string,value:string}>) {
  function readState(db: IDBDatabase) {
    if (db.name !== generation) throw Error('Wrong repertoire generation')
    return localTransaction(db,'readonly',view=>view,undefined,marker)
  }
  // Validate the record's shape synchronously. Hash validation is deliberately
  // separate: crypto.subtle.digest must never be awaited in an IDB transaction.
  function stored(value: unknown): StoredRepertoire<M> | undefined {
    if (!value || typeof value !== 'object') return undefined
    const record = value as StoredRepertoire<M>
    if (!(record.bytes instanceof Uint8Array) || !(record.bytes.buffer instanceof ArrayBuffer)) return undefined
    try { codec.validateManifest(record.manifest) } catch { return undefined }
    return record
  }
  async function verified(value: unknown): Promise<VerifiedRepertoire<M, S> | undefined> {
    const record = stored(value)
    if (!record) return undefined
    try { return { record, snapshot: await codec.verifySnapshot(record.bytes, record.manifest) } }
    catch { return undefined }
  }

  // Compare all fields needed by verifySnapshot, including the actual bytes.
  // Two malformed records cannot become a valid source for promotion; they may
  // compare equal only if both fail the synchronous shape validation.
  function sameStored(a: unknown, b: unknown): boolean {
    if (a === undefined || b === undefined) return a === b
    const x = stored(a), y = stored(b)
    if (!x || !y) return !x && !y
    const m = x.manifest, n = y.manifest
    return m.schemaVersion === n.schemaVersion &&
      m.repertoireRevision === n.repertoireRevision && m.sourceRevision === n.sourceRevision &&
      m.snapshot.path === n.snapshot.path && m.snapshot.bytes === n.snapshot.bytes &&
      m.snapshot.sha256 === n.snapshot.sha256 && x.bytes.length === y.bytes.length &&
      x.bytes.every((byte, i) => byte === y.bytes[i])
  }
  function sameState(a: LocalState, b: LocalState): boolean {
    try {
      return sameIdentity(highWater(a.highWater), highWater(b.highWater)) &&
        slots.every(key => sameStored(a[key], b[key]))
    } catch { return false }
  }

  // A false comparison means another window changed the data before commit.
  // Re-read/re-validate locally, never retry a failed write or a quota abort.
  function compareAndWrite<T>(db: IDBDatabase, observed: LocalState,
      write: (snapshots: IDBObjectStore, state: IDBObjectStore) => T,
      abortMessage?: string): Promise<{ committed: true, result: T } | { committed: false }> {
    return localTransaction(db, 'readwrite', (current, snapshots, state) => {
      if (!sameState(observed, current)) return { committed: false } as const
      return { committed: true, result: write(snapshots, state) } as const
    }, abortMessage, marker)
  }

  // A valid copy cannot outrun highWater or disagree with its hash at the
  // same revision. Corrupt copies may be repaired instead of blocking staging.
  async function assertConsistentHighWater(view: LocalState, high: RepertoireHighWater | undefined) {
    for (const key of slots) {
      const record = stored(view[key])
      if (!record) continue
      if (!high) throw new Error('Missing repertoire high-water')
      const id = identity(record)
      if ((id.revision > high.revision || (id.revision === high.revision && !sameIdentity(id, high))) &&
          await verified(record)) throw new Error('Inconsistent repertoire state')
    }
  }

  async function stageRepertoireSnapshot(db: IDBDatabase, manifest: M,
      bytes: Uint8Array<ArrayBuffer>): Promise<StageResult> {
    const record: StoredRepertoire<M> = { manifest: structuredClone(manifest), bytes: new Uint8Array(bytes) }
    await codec.verifySnapshot(record.bytes, record.manifest)
    const incoming = identity(record)
    for (let attempt = 0; attempt < maxComparisons; attempt++) {
      const view = await readState(db)
      const high = highWater(view.highWater)
      await assertConsistentHighWater(view, high)
      if (high && incoming.revision < high.revision) return 'obsolete'
      let unchanged = false
      if (high && incoming.revision === high.revision) {
        if (incoming.sha256 !== high.sha256) throw new Error('Repertoire revision conflict')
        // Same revision/hash is idempotent while any corresponding valid copy
        // exists (including previous after local rollback). Otherwise repair it.
        for (const key of slots) {
          const candidate = stored(view[key])
          if (candidate && sameIdentity(identity(candidate), incoming) && await verified(candidate)) {
            unchanged = true
            break
          }
        }
      }
      const committed = await compareAndWrite(db, view, (snapshots, state): StageResult => {
        if (unchanged) return 'unchanged'
        snapshots.put(record, 'pending')
        state.put(incoming, 'highWater')
        return 'staged'
      })
      if (committed.committed) return committed.result
    }
    throw new Error('Repertoire state changed repeatedly')
  }

  async function activateRepertoireSnapshot(db: IDBDatabase,
      expected: RepertoireHighWater, mayCommit: () => boolean = () => true): Promise<ActivationResult> {
    const target = { ...expected }
    for (let attempt = 0; attempt < maxComparisons; attempt++) {
      const view = await readState(db)
      if (view.pending === undefined) return 'missing'
      const pending = stored(view.pending)
      if (!pending) throw new Error('Invalid pending repertoire record')
      if (!sameIdentity(identity(pending), target)) return 'superseded'
      const high = highWater(view.highWater)
      if (!sameIdentity(high, target)) throw new Error('Inconsistent repertoire state')
      await assertConsistentHighWater(view, high)
      // Validate the actual reread bytes, not just the stored manifest.
      await codec.verifySnapshot(pending.bytes, pending.manifest)
      const active = await verified(view.active)
      if (active && identity(active.record).revision >= target.revision) {
        throw new Error('Invalid activation revision')
      }
      const committed = await compareAndWrite(db, view, (snapshots): ActivationResult => {
        // Synchronous UI guard at the last possible point, after comparison.
        if (!mayCommit()) return 'deferred'
        // A damaged active copy must never replace previous.
        if (active) snapshots.put(active.record, 'previous')
        snapshots.put(pending, 'active')
        snapshots.delete('pending')
        return 'activated' as const
      }, 'Repertoire activation aborted')
      if (committed.committed) return committed.result
    }
    throw new Error('Repertoire state changed repeatedly')
  }

  // Read-only startup: no implicit repair, promotion, rollback or deletion.
  // The embedded snapshot is owned by the loader, not by this database.
  async function readRepertoireStartup(db: IDBDatabase): Promise<RepertoireStartup<S>> {
    let view: LocalState
    try { view = await readState(db) }
    catch { return { source: 'initial', issues: ['storage-unavailable'] } }
    const issues: string[] = []
    let high: RepertoireHighWater | undefined
    try { high = highWater(view.highWater) }
    catch { issues.push('invalid-high-water') }
    const [active, previous, pending] = await Promise.all(slots.map(key => verified(view[key])))
    const records = { active, previous, pending }
    for (const key of slots) {
      const value = records[key]
      if (view[key] !== undefined && !value) issues.push('invalid-' + key)
      if (value && (!high || identity(value.record).revision > high.revision ||
          (identity(value.record).revision === high.revision && !sameIdentity(identity(value.record), high)))) {
        issues.push('inconsistent-high-water-' + key)
      }
    }
    // Valid lower-revision copies remain readable even if highWater is damaged;
    // inconsistent data must not be used for writes (guarded by the writer).
    const readable = (key: 'active' | 'previous') => records[key] &&
      (!high || !issues.includes('inconsistent-high-water-' + key)) ? records[key] : undefined
    const selectedActive = readable('active'), selectedPrevious = readable('previous')
    const selected = selectedActive ?? selectedPrevious
    const validPending = pending && high && sameIdentity(identity(pending.record), high) ? pending.snapshot : undefined
    return { source: selectedActive ? 'active' : selectedPrevious ? 'previous' : 'initial',
      snapshot: selected?.snapshot, pending: validPending, pendingPresent: view.pending !== undefined,
      selectedIdentity: selected && identity(selected.record),
      previousIdentity: selectedPrevious && identity(selectedPrevious.record), highWater: high, issues }
  }

  // Rollback is explicit and conditional on the expected previous revision/hash.
  // Conservatively defer it while a pending record exists: do not discard an
  // accepted download or allow it to immediately undo the rollback on activation.
  async function rollbackRepertoireSnapshot(db: IDBDatabase,
      expected: RepertoireHighWater, mayCommit: () => boolean = () => true): Promise<RollbackResult> {
    const target = { ...expected }
    for (let attempt = 0; attempt < maxComparisons; attempt++) {
      const view = await readState(db)
      if (view.pending !== undefined) return 'pending'
      if (view.previous === undefined) return 'missing'
      const previous = stored(view.previous)
      if (!previous) throw new Error('Invalid previous repertoire record')
      if (!sameIdentity(identity(previous), target)) return 'superseded'
      const high = highWater(view.highWater)
      if (!high || target.revision > high.revision ||
          (target.revision === high.revision && !sameIdentity(high, target))) {
        throw new Error('Inconsistent repertoire state')
      }
      await assertConsistentHighWater(view, high)
      await codec.verifySnapshot(previous.bytes, previous.manifest)
      const active = await verified(view.active)
      if (active && sameIdentity(identity(active.record), target)) return 'unchanged'
      if (active && (identity(active.record).revision > high.revision ||
          (identity(active.record).revision === high.revision && !sameIdentity(identity(active.record), high)))) {
        throw new Error('Inconsistent repertoire state')
      }
      const committed = await compareAndWrite(db, view, (snapshots): RollbackResult => {
        if (!mayCommit()) return 'deferred'
        // If active is corrupt, retain the valid previous as a redundant copy.
        if (active) snapshots.put(active.record, 'previous')
        snapshots.put(previous, 'active')
        return 'rolled-back' as const
      })
      if (committed.committed) return committed.result
    }
    throw new Error('Repertoire state changed repeatedly')
  }

  // Advisory preflight: avoid downloading an immutable snapshot already held
  // locally (also previous after rollback). No write is performed here; staging
  // still checks revision, integrity and the current state transactionally.
  async function inspectRepertoireManifest(db: IDBDatabase,
      manifest: M): Promise<'download' | 'unchanged' | 'obsolete'> {
    codec.validateManifest(manifest)
    const view = await readState(db)
    const high = highWater(view.highWater)
    await assertConsistentHighWater(view, high)
    if (!high || manifest.repertoireRevision > high.revision) return 'download'
    if (manifest.repertoireRevision < high.revision) return 'obsolete'
    if (manifest.snapshot.sha256 !== high.sha256) throw new Error('Repertoire revision conflict')
    for (const key of slots) {
      const candidate = stored(view[key])
      if (!candidate || !sameIdentity(identity(candidate), high) || !await verified(candidate)) continue
      const saved = candidate.manifest
      if (saved.schemaVersion !== manifest.schemaVersion || saved.sourceRevision !== manifest.sourceRevision || saved.snapshot.bytes !== manifest.snapshot.bytes)
        throw new Error('Repertoire manifest conflict')
      return 'unchanged'
    }
    return 'download'
  }
  return {stageRepertoireSnapshot, activateRepertoireSnapshot, readRepertoireStartup,
    rollbackRepertoireSnapshot, inspectRepertoireManifest}
}

const legacyStore = createRepertoireStore<RepertoireManifest, RepertoireSnapshot>({validateManifest, verifySnapshot})
export const {stageRepertoireSnapshot, activateRepertoireSnapshot, readRepertoireStartup,
  rollbackRepertoireSnapshot, inspectRepertoireManifest} = legacyStore
