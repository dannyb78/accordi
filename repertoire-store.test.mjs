
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { stripTypeScriptTypes } from 'node:module'
import { readFileSync } from 'node:fs'

const watchdog = setTimeout(() => {
  console.error('FAIL - Timeout test database')
  process.exit(1)
}, 30000)

const source = readFileSync('repertoire-store.ts', 'utf8')
const code = stripTypeScriptTypes(source)

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ||
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true
})

try {
  const page = await browser.newPage()
  await page.route('http://localhost:8765/**', route =>
    route.fulfill({
      contentType: 'text/html',
      body: '<html></html>'
    })
  )
  await page.goto('http://localhost:8765/')

  const result = await page.evaluate(async code => {
    async function loadModule(source) {
      const url = URL.createObjectURL(
        new Blob([source], { type: 'text/javascript' })
      )
      try {
        return await import(url)
      } finally {
        URL.revokeObjectURL(url)
      }
    }

    function open(name, version) {
      return new Promise((resolve, reject) => {
        const req = indexedDB.open(name, version)
        req.onupgradeneeded = () => {
          if (name === 'other-test-db')
            req.result.createObjectStore('data')
        }
        req.onsuccess = () => resolve(req.result)
        req.onerror = () => reject(req.error)
        req.onblocked = () => reject(new Error('Unexpected block'))
      })
    }

    function write(db, name, key, value) {
      return new Promise((resolve, reject) => {
        const tx = db.transaction(name, 'readwrite')
        tx.objectStore(name).put(value, key)
        tx.oncomplete = resolve
        tx.onabort = () => reject(tx.error)
      })
    }

    const store = await loadModule(code)
    const db = await store.openRepertoireDB()
    const name = db.name
    const version = db.version
    const stores = [...db.objectStoreNames]
    const empty = await store.readRepertoireRecord(
      db, 'snapshots', 'active'
    ) === undefined

    await write(db, 'state', 'probe', 'test-value')
    db.close()

    const reopened = await store.openRepertoireDB()
    const value = await store.readRepertoireRecord(
      reopened, 'state', 'probe'
    )
    reopened.close()

    const other = await open('other-test-db', 1)
    await write(other, 'data', 'probe', 'unchanged')

    // Simula una futura versione del modulo.
    const nextCode = code.replace(
      /REPERTOIRE_DB_VERSION\s*=\s*1\b/,
      'REPERTOIRE_DB_VERSION = 2'
    )

    if (nextCode === code)
      throw new Error('Version substitution failed')

    const nextStore = await loadModule(nextCode)

    if (nextStore.REPERTOIRE_DB_VERSION !== 2)
      throw new Error('Invalid test version')

    const holder = await open(store.REPERTOIRE_DB, 1)

    let blocked = false
    try {
      const unexpected = await nextStore.openRepertoireDB()
      unexpected.close()
    } catch (error) {
      blocked = error.message === 'Repertoire database blocked'
    } finally {
      holder.close()
    }

    // Verifica che la richiesta bloccata non lasci
    // una connessione inutilizzata aperta.
    const newer = await open(store.REPERTOIRE_DB, 3)
    newer.close()

    let incompatible = false
    try {
      const unexpected = await store.openRepertoireDB()
      unexpected.close()
    } catch (error) {
      incompatible = error.name === 'VersionError'
    }

    const preserved = await new Promise((resolve, reject) => {
      const tx = other.transaction('data', 'readonly')
      const req = tx.objectStore('data').get('probe')
      tx.oncomplete = () => resolve(req.result)
      tx.onabort = () => reject(tx.error)
    })

    other.close()

    return {
      name, version, stores, empty, value,
      blocked, incompatible, preserved
    }
  }, code)

  assert.equal(result.name, 'chords-repertoire')
  assert.equal(result.version, 1)
  console.log('DB01 OK - Database creato')

  assert.deepEqual(result.stores, ['snapshots', 'state'])
  console.log('DB02 OK - Archivi interni')

  assert.equal(result.empty, true)
  console.log('DB03 OK - Database inizialmente vuoto')

  assert.equal(result.value, 'test-value')
  console.log('DB04 OK - Chiusura e riapertura')
  console.log('DB05 OK - Dato conservato')

  assert.equal(result.blocked, true)
  assert.equal(result.incompatible, true)
  console.log('DB06 OK - Gestione errori di apertura')

  assert.equal(result.preserved, 'unchanged')
  console.log('DB07 OK - Isolamento database')
} finally {
  await browser.close()
  clearTimeout(watchdog)
}
