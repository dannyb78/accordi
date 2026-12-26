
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

export async function stageRepertoireSnapshot(
  db: IDBDatabase,
  manifest: RepertoireManifest,
  bytes: Uint8Array<ArrayBuffer>
): Promise<void> {
  const record: StoredRepertoire = {
    manifest: structuredClone(manifest),
    bytes: new Uint8Array(bytes)
  }

  await verifySnapshot(record.bytes, record.manifest)

  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(
      'snapshots',
      'readwrite'
    )

    transaction.objectStore('snapshots').put(
      record,
      'pending'
    )

    transaction.oncomplete = () => resolve()
    transaction.onabort = () =>
      reject(transaction.error ?? new Error(
        'Repertoire transaction aborted'
      ))
    transaction.onerror = () => reject(transaction.error)
  })
}
