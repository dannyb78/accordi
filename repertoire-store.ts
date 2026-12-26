
import {
  verifySnapshot,
  type RepertoireManifest
} from './repertoire.ts'

export const REPERTOIRE_DB = 'chords-repertoire'
export const REPERTOIRE_DB_VERSION = 1

export function openRepertoireDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    let blocked = false
    const request = indexedDB.open(
      REPERTOIRE_DB,
      REPERTOIRE_DB_VERSION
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

export type StoredRepertoire = {
  manifest: RepertoireManifest
  bytes: Uint8Array<ArrayBuffer>
}


export type RepertoireHighWater = {
  revision: number
  sha256: string
}

export type StageResult = 'staged' | 'unchanged' | 'obsolete'

export async function stageRepertoireSnapshot(
  db: IDBDatabase,
  manifest: RepertoireManifest,
  bytes: Uint8Array<ArrayBuffer>
): Promise<StageResult> {
  const record: StoredRepertoire = {
    manifest: structuredClone(manifest),
    bytes: new Uint8Array(bytes)
  }

  await verifySnapshot(record.bytes, record.manifest)

  const incoming: RepertoireHighWater = {
    revision: record.manifest.repertoireRevision,
    sha256: record.manifest.snapshot.sha256
  }

  return new Promise<StageResult>((resolve, reject) => {
    const transaction = db.transaction(
      ['snapshots', 'state'],
      'readwrite'
    )

    const snapshots = transaction.objectStore('snapshots')
    const state = transaction.objectStore('state')

    let result: StageResult = 'staged'
    let failure: Error | undefined

    transaction.oncomplete = () => resolve(result)

    transaction.onabort = () =>
      reject(failure ?? transaction.error ??
        new Error('Repertoire transaction aborted'))

    const request = state.get('highWater')

    request.onsuccess = () => {
      try {
        const current = request.result as
          RepertoireHighWater | undefined

        if (current !== undefined) {
          if (
            !current ||
            !Number.isSafeInteger(current.revision) ||
            current.revision <= 0 ||
            typeof current.sha256 !== 'string' ||
            !/^[0-9a-f]{64}$/.test(current.sha256)
          ) {
            throw new Error('Invalid repertoire high-water')
          }

          if (incoming.revision < current.revision) {
            result = 'obsolete'
            return
          }

          if (incoming.revision === current.revision) {
            if (incoming.sha256 !== current.sha256) {
              throw new Error('Repertoire revision conflict')
            }

            result = 'unchanged'
            return
          }
        }

        snapshots.put(record, 'pending')
        state.put(incoming, 'highWater')
      } catch (error) {
        failure = error instanceof Error
          ? error
          : new Error(String(error))

        transaction.abort()
      }
    }
  })
}

export type ActivationResult =
  'activated' | 'missing' | 'superseded'

export function activateRepertoireSnapshot(
  db: IDBDatabase,
  expected: RepertoireHighWater
): Promise<ActivationResult> {
  const target = { ...expected }

  return new Promise<ActivationResult>((resolve, reject) => {
    const transaction = db.transaction(
      ['snapshots', 'state'],
      'readwrite'
    )

    const snapshots = transaction.objectStore('snapshots')
    const state = transaction.objectStore('state')

    let result: ActivationResult = 'missing'
    let failure: Error | undefined

    transaction.oncomplete = () => resolve(result)

    transaction.onabort = () =>
      reject(failure ?? transaction.error ??
        new Error('Repertoire activation aborted'))

    const pendingRequest = snapshots.get('pending')
    const activeRequest = snapshots.get('active')
    const highRequest = state.get('highWater')

    highRequest.onsuccess = () => {
      try {
        const pending = pendingRequest.result as
          StoredRepertoire | undefined

        if (pending === undefined) return

        const high = highRequest.result as
          RepertoireHighWater | undefined

        if (
          pending.manifest.repertoireRevision !== target.revision ||
          pending.manifest.snapshot.sha256 !== target.sha256
        ) {
          result = 'superseded'
          return
        }

        if (
          !high ||
          high.revision !== target.revision ||
          high.sha256 !== target.sha256
        ) {
          throw new Error('Inconsistent repertoire state')
        }

        const active = activeRequest.result as
          StoredRepertoire | undefined

        if (active !== undefined) {
          if (
            active.manifest.repertoireRevision >= target.revision
          ) {
            throw new Error('Invalid activation revision')
          }

          snapshots.put(active, 'previous')
        }

        snapshots.put(pending, 'active')
        snapshots.delete('pending')

        result = 'activated'
      } catch (error) {
        failure = error instanceof Error
          ? error
          : new Error(String(error))

        transaction.abort()
      }
    }
  })
}
