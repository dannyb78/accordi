
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { stripTypeScriptTypes } from 'node:module'
import { readFileSync } from 'node:fs'

const watchdog = setTimeout(() => {
  console.error('FAIL - Timeout test database')
  process.exit(1)
}, 30000)


const validator = stripTypeScriptTypes(
  readFileSync('repertoire.ts', 'utf8')
)

const validatorUrl = 'data:text/javascript;base64,' +
  Buffer.from(validator).toString('base64')

const source = readFileSync('repertoire-store.ts', 'utf8')

const code = stripTypeScriptTypes(source).replace(
  /(['"])\.\/repertoire\.ts\1/,
  JSON.stringify(validatorUrl)
)

assert.ok(code.includes(validatorUrl))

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

  const storagePage = await browser.newPage()

  await storagePage.route('http://localhost:8765/**', route =>
    route.fulfill({
      contentType: 'text/html',
      body: '<html></html>'
    })
  )

  await storagePage.goto('http://localhost:8765/')

  const checks = await storagePage.evaluate(async code => {
    const url = URL.createObjectURL(
      new Blob([code], { type: 'text/javascript' })
    )
    const store = await import(url)
    URL.revokeObjectURL(url)

    const snapshot = {
      schemaVersion: 1,
      repertoireRevision: 3,
      sourceRevision: 'a'.repeat(40),
      collections: [{
        collectionId: '11111111-1111-4111-8111-111111111111',
        label: 'Raccolta di prova',
        catalog: [],
        sources: {}
      }]
    }

    const bytes = new TextEncoder().encode(
      JSON.stringify(snapshot)
    )

    const digest = await crypto.subtle.digest(
      'SHA-256', bytes
    )

    const manifest = {
      schemaVersion: 1,
      repertoireRevision: 3,
      sourceRevision: snapshot.sourceRevision,
      snapshot: {
        path: 'snapshots/3/repertoire.json',
        bytes: bytes.length,
        sha256: Array.from(
          new Uint8Array(digest),
          b => b.toString(16).padStart(2, '0')
        ).join('')
      }
    }

    let db = await store.openRepertoireDB()

    await new Promise((resolve, reject) => {
      const tx = db.transaction('snapshots', 'readwrite')
      const records = tx.objectStore('snapshots')
      records.put('active-probe', 'active')
      records.put('previous-probe', 'previous')
      tx.oncomplete = resolve
      tx.onabort = () => reject(tx.error)
    })

    await store.stageRepertoireSnapshot(
      db, manifest, bytes
    )

    const readPending = () =>
      store.readRepertoireRecord(
        db, 'snapshots', 'pending'
      )

    const matches = record =>
      record !== undefined &&
      JSON.stringify(record.manifest) ===
        JSON.stringify(manifest) &&
      record.bytes instanceof Uint8Array &&
      record.bytes.length === bytes.length &&
      record.bytes.every((b, i) => b === bytes[i])

    const saved = await readPending()

    const db08 = saved !== undefined
    const db09 = matches(saved)

    async function rejects(m, b, message) {
      try {
        await store.stageRepertoireSnapshot(db, m, b)
        return false
      } catch (error) {
        return error.message.includes(message)
      }
    }

    const db10 = await rejects(
      manifest, bytes.slice(0, -1), 'size mismatch'
    )

    const altered = bytes.slice()
    altered[0] ^= 1

    const db11 = await rejects(
      manifest, altered, 'SHA-256 mismatch'
    )

    const incoherent = structuredClone(manifest)
    incoherent.sourceRevision = 'b'.repeat(40)

    const db12 = await rejects(
      incoherent, bytes, 'source revision mismatch'
    )

    const db14 = matches(await readPending())

    db.close()
    db = await store.openRepertoireDB()

    const db13 = matches(await readPending())

    const active = await store.readRepertoireRecord(
      db, 'snapshots', 'active'
    )

    const previous = await store.readRepertoireRecord(
      db, 'snapshots', 'previous'
    )

    const db15 =
      active === 'active-probe' &&
      previous === 'previous-probe'

    db.close()

    return {
      DB08: db08,
      DB09: db09,
      DB10: db10,
      DB11: db11,
      DB12: db12,
      DB13: db13,
      DB14: db14,
      DB15: db15
    }
  }, code)

  for (const [id, passed] of Object.entries(checks)) {
    assert.equal(passed, true, id)
    console.log(id + ' OK')
  }

  const revisions = await storagePage.evaluate(async code => {
    const url = URL.createObjectURL(
      new Blob([code], { type: 'text/javascript' })
    )
    const store = await import(url)
    URL.revokeObjectURL(url)

    async function fixture(revision, label = 'Test') {
      const snapshot = {
        schemaVersion: 1,
        repertoireRevision: revision,
        sourceRevision: 'a'.repeat(40),
        collections: [{
          collectionId: '11111111-1111-4111-8111-111111111111',
          label,
          catalog: [],
          sources: {}
        }]
      }

      const bytes = new TextEncoder().encode(
        JSON.stringify(snapshot)
      )

      const digest = await crypto.subtle.digest(
        'SHA-256', bytes
      )

      const manifest = {
        schemaVersion: 1,
        repertoireRevision: revision,
        sourceRevision: snapshot.sourceRevision,
        snapshot: {
          path: `snapshots/${revision}/repertoire.json`,
          bytes: bytes.length,
          sha256: Array.from(
            new Uint8Array(digest),
            b => b.toString(16).padStart(2, '0')
          ).join('')
        }
      }

      return { manifest, bytes }
    }

    let db = await store.openRepertoireDB()

    const stage = (record, connection = db) =>
      store.stageRepertoireSnapshot(
        connection, record.manifest, record.bytes
      )

    const highWater = () =>
      store.readRepertoireRecord(
        db, 'state', 'highWater'
      )

    const pending = () =>
      store.readRepertoireRecord(
        db, 'snapshots', 'pending'
      )

    async function matches(record) {
      const high = await highWater()
      const saved = await pending()

      return high.revision ===
          record.manifest.repertoireRevision &&
        high.sha256 ===
          record.manifest.snapshot.sha256 &&
        JSON.stringify(saved.manifest) ===
          JSON.stringify(record.manifest) &&
        saved.bytes.length === record.bytes.length &&
        saved.bytes.every((b, i) => b === record.bytes[i])
    }

    const r10 = await fixture(10)
    const r9 = await fixture(9)
    const conflict = await fixture(10, 'Diverso')
    const r11 = await fixture(11)
    const r12 = await fixture(12)
    const r13 = await fixture(13)

    const db16 =
      await stage(r10) === 'staged' &&
      await matches(r10)

    const db17 =
      await stage(r9) === 'obsolete' &&
      await matches(r10)

    const db18 =
      await stage(r10) === 'unchanged' &&
      await matches(r10)

    let rejected = false

    try {
      await stage(conflict)
    } catch (error) {
      rejected =
        error.message === 'Repertoire revision conflict'
    }

    const db19 = rejected && await matches(r10)

    const db20 =
      await stage(r11) === 'staged' &&
      await matches(r11)

    // Due connessioni indipendenti allo stesso database.
    const second = await store.openRepertoireDB()

    let db21

    try {
      const results = await Promise.all([
        stage(r12, db),
        stage(r13, second)
      ])

      db21 =
        ['staged', 'obsolete'].includes(results[0]) &&
        results[1] === 'staged' &&
        await matches(r13)
    } finally {
      second.close()
    }

    db.close()
    db = await store.openRepertoireDB()

    const db22 =
      await matches(r13) &&
      await stage(r12) === 'obsolete' &&
      await matches(r13)

    db.close()

    return {
      DB16: db16,
      DB17: db17,
      DB18: db18,
      DB19: db19,
      DB20: db20,
      DB21: db21,
      DB22: db22
    }
  }, code)

  for (const [id, passed] of Object.entries(revisions)) {
    assert.equal(passed, true, id)
    console.log(id + ' OK')
  }

  const activationPage = await browser.newPage()

  await activationPage.route('http://localhost:8765/**', route =>
    route.fulfill({
      contentType: 'text/html',
      body: '<html></html>'
    })
  )

  await activationPage.goto('http://localhost:8765/')

  const activation = await activationPage.evaluate(async code => {
    const url = URL.createObjectURL(
      new Blob([code], { type: 'text/javascript' })
    )
    const store = await import(url)
    URL.revokeObjectURL(url)

    async function fixture(revision) {
      const snapshot = {
        schemaVersion: 1,
        repertoireRevision: revision,
        sourceRevision: 'a'.repeat(40),
        collections: [{
          collectionId: '11111111-1111-4111-8111-111111111111',
          label: 'Test ' + revision,
          catalog: [],
          sources: {}
        }]
      }

      const bytes = new TextEncoder().encode(
        JSON.stringify(snapshot)
      )

      const digest = await crypto.subtle.digest(
        'SHA-256', bytes
      )

      const sha256 = Array.from(
        new Uint8Array(digest),
        b => b.toString(16).padStart(2, '0')
      ).join('')

      const manifest = {
        schemaVersion: 1,
        repertoireRevision: revision,
        sourceRevision: snapshot.sourceRevision,
        snapshot: {
          path: `snapshots/${revision}/repertoire.json`,
          bytes: bytes.length,
          sha256
        }
      }

      return {
        manifest,
        bytes,
        expected: { revision, sha256 }
      }
    }

    const db = await store.openRepertoireDB()

    const stage = record =>
      store.stageRepertoireSnapshot(
        db, record.manifest, record.bytes
      )

    const activate = record =>
      store.activateRepertoireSnapshot(
        db, record.expected
      )

    const read = key =>
      store.readRepertoireRecord(db, 'snapshots', key)

    const high = () =>
      store.readRepertoireRecord(db, 'state', 'highWater')

    async function matches(key, record) {
      const saved = await read(key)

      return saved !== undefined &&
        JSON.stringify(saved.manifest) ===
          JSON.stringify(record.manifest) &&
        saved.bytes instanceof Uint8Array &&
        saved.bytes.length === record.bytes.length &&
        saved.bytes.every((b, i) => b === record.bytes[i])
    }

    const r10 = await fixture(10)
    const r11 = await fixture(11)
    const r12 = await fixture(12)
    const r13 = await fixture(13)

    await stage(r10)

    const db23 =
      await activate(r10) === 'activated' &&
      await matches('active', r10) &&
      await read('previous') === undefined

    await stage(r11)

    const db24 =
      await activate(r11) === 'activated' &&
      await matches('active', r11) &&
      await matches('previous', r10)

    const db25 = await read('pending') === undefined

    const db26 =
      await activate(r11) === 'missing' &&
      await matches('active', r11) &&
      await matches('previous', r10)

    await stage(r12)
    await stage(r13)

    const db27 =
      await activate(r12) === 'superseded' &&
      await matches('pending', r13) &&
      await matches('active', r11) &&
      await matches('previous', r10)

    const db28 =
      await activate(r13) === 'activated' &&
      JSON.stringify(await high()) ===
        JSON.stringify(r13.expected) &&
      await matches('active', r13) &&
      await matches('previous', r11) &&
      await read('pending') === undefined


    const r14 = await fixture(14)
    await stage(r14)

    const originalPut = IDBObjectStore.prototype.put
    let injected = false
    let aborted = false

    IDBObjectStore.prototype.put = function (...args) {
      const request = originalPut.apply(this, args)

      if (this.name === 'snapshots' &&
          args[1] === 'active') {
        request.addEventListener('success', () => {
          injected = true
          this.transaction.abort()
        }, { once: true })
      }

      return request
    }

    try {
      await activate(r14)
    } catch (error) {
      aborted = error.name === 'AbortError' ||
        error.message === 'Repertoire activation aborted'
    } finally {
      IDBObjectStore.prototype.put = originalPut
    }

    const db29 =
      injected &&
      aborted &&
      await matches('active', r13) &&
      await matches('previous', r11) &&
      await matches('pending', r14) &&
      JSON.stringify(await high()) ===
        JSON.stringify(r14.expected)

    const db30 =
      await activate(r14) === 'activated' &&
      await matches('active', r14) &&
      await matches('previous', r13) &&
      await read('pending') === undefined

    db.close()

    return {
      DB29: db29,
      DB30: db30,
      DB23: db23,
      DB24: db24,
      DB25: db25,
      DB26: db26,
      DB27: db27,
      DB28: db28
    }
  }, code)

  for (const [id, passed] of Object.entries(activation)) {
    assert.equal(passed, true, id)
    console.log(id + ' OK')
  }

  await activationPage.close()

  await storagePage.close()

  // I02.5c.1c: finestre realmente distinte nello stesso context/origine.
  const shared = await browser.newContext()
  try {
    await shared.route('http://localhost:8765/**', route =>
      route.fulfill({ contentType: 'text/html', body: '<html></html>' }))
    const [a, b] = await Promise.all([shared.newPage(), shared.newPage()])
    assert.notEqual(a, b)
    await Promise.all([a, b].map(async p => {
      await p.goto('http://localhost:8765/')
      await p.evaluate(async code => {
        const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }))
        const store = await import(url)
        URL.revokeObjectURL(url)
        let db = await store.openRepertoireDB()
        const fixture = async ({ revision, label = 'Test ' + revision }) => {
          const snapshot = {
            schemaVersion: 1, repertoireRevision: revision,
            sourceRevision: 'a'.repeat(40),
            collections: [{ collectionId: '11111111-1111-4111-8111-111111111111',
              label, catalog: [], sources: {} }]
          }
          const bytes = new TextEncoder().encode(JSON.stringify(snapshot))
          const digest = await crypto.subtle.digest('SHA-256', bytes)
          const sha256 = Array.from(new Uint8Array(digest),
            n => n.toString(16).padStart(2, '0')).join('')
          return { manifest: { schemaVersion: 1, repertoireRevision: revision,
            sourceRevision: snapshot.sourceRevision,
            snapshot: { path: `snapshots/${revision}/repertoire.json`, bytes: bytes.length, sha256 }
          }, bytes, expected: { revision, sha256 } }
        }
        const stage = async spec => {
          const r = await fixture(spec)
          return store.stageRepertoireSnapshot(db, r.manifest, r.bytes)
        }
        const activate = async spec =>
          store.activateRepertoireSnapshot(db, (await fixture(spec)).expected)
        const inspect = async expected => {
          // Verifica un'unica vista transazionale, inclusi manifest e byte.
          const observed = await new Promise((resolve, reject) => {
            const tx = db.transaction(['snapshots', 'state'], 'readonly')
            const snapshots = tx.objectStore('snapshots')
            const state = tx.objectStore('state')
            const requests = {
              active: snapshots.get('active'), previous: snapshots.get('previous'),
              pending: snapshots.get('pending'), highWater: state.get('highWater')
            }
            tx.oncomplete = () => resolve(Object.fromEntries(
              Object.entries(requests).map(([k, req]) => [k, req.result])))
            tx.onabort = () => reject(tx.error)
          })
          for (const key of ['active', 'previous', 'pending', 'highWater']) {
            const spec = expected[key]
            const found = observed[key]
            if (spec === undefined) {
              if (found !== undefined) throw Error(key + ': expected absent')
              continue
            }
            const r = await fixture(spec)
            if (key === 'highWater') {
              if (found?.revision !== r.expected.revision || found?.sha256 !== r.expected.sha256)
                throw Error(key + ': mismatch')
            } else if (!found || JSON.stringify(found.manifest) !== JSON.stringify(r.manifest) ||
                !(found.bytes instanceof Uint8Array) || found.bytes.length !== r.bytes.length ||
                !found.bytes.every((v, i) => v === r.bytes[i])) {
              throw Error(key + ': manifest/bytes mismatch')
            }
          }
          return true
        }
        const failStage = async ({ spec, mode }) => {
          const original = IDBObjectStore.prototype.put
          let injected = false
          IDBObjectStore.prototype.put = function (...args) {
            if (mode === 'quota' && this.name === 'state' && args[1] === 'highWater') {
              injected = true
              throw new DOMException('Injected quota failure', 'QuotaExceededError')
            }
            const req = original.apply(this, args)
            if ((mode === 'pending' && this.name === 'snapshots' && args[1] === 'pending') ||
                (mode === 'highWater' && this.name === 'state' && args[1] === 'highWater')) {
              req.addEventListener('success', () => {
                injected = true
                this.transaction.abort()
              }, { once: true })
            }
            return req
          }
          try {
            await stage(spec)
            throw Error('Staging unexpectedly succeeded')
          } catch (error) {
            if (!injected) throw error
            return error.name + ': ' + error.message
          } finally {
            IDBObjectStore.prototype.put = original
          }
        }
        window.repertoireTest = { stage, activate, inspect, failStage,
          close: () => db.close(), reopen: async () => { db = await store.openRepertoireDB() } }
      }, code)
    }))
    const call = (p, method, arg) => p.evaluate(({ method, arg }) =>
      window.repertoireTest[method](arg), { method, arg })
    const stage = (p, spec) => call(p, 'stage', spec)
    const activate = (p, spec) => call(p, 'activate', spec)
    const inspect = async expected => {
      assert.deepEqual(await Promise.all([a, b].map(p => call(p, 'inspect', expected))), [true, true])
    }
    const r = revision => ({ revision })
    const [r40, r41, r42, r44, r45, r46, r47, r48, r49] =
      [40, 41, 42, 44, 45, 46, 47, 48, 49].map(r)
    assert.equal(await stage(a, r40), 'staged')
    assert.equal(await activate(b, r40), 'activated')
    await inspect({ active: r40, highWater: r40 })
    console.log('DB31 OK - staging e attivazione da finestre distinte')

    const different = await Promise.all([stage(a, r41), stage(b, r42)])
    assert.ok(['staged', 'obsolete'].includes(different[0]))
    assert.equal(different[1], 'staged')
    await inspect({ active: r40, pending: r42, highWater: r42 })
    console.log('DB32 OK - revisioni concorrenti: prevale la maggiore')

    const contenders = [{ revision: 43, label: 'A' }, { revision: 43, label: 'B' }]
    const conflict = await Promise.allSettled([stage(a, contenders[0]), stage(b, contenders[1])])
    const winner = conflict.findIndex(x => x.status === 'fulfilled')
    assert.notEqual(winner, -1)
    assert.equal(conflict[winner].value, 'staged')
    assert.equal(conflict[1 - winner].status, 'rejected')
    assert.match(conflict[1 - winner].reason.message, /Repertoire revision conflict/)
    const r43 = contenders[winner]
    await inspect({ active: r40, pending: r43, highWater: r43 })
    console.log('DB33 OK - stessa revisione, hash distinti: un solo vincitore')

    assert.equal(await activate(a, r42), 'superseded')
    await inspect({ active: r40, pending: r43, highWater: r43 })
    console.log('DB34 OK - attivazione obsoleta non modifica lo stato')

    assert.deepEqual((await Promise.all([activate(a, r43), activate(b, r43)])).sort(),
      ['activated', 'missing'])
    await inspect({ active: r43, previous: r40, highWater: r43 })
    console.log('DB35 OK - doppia attivazione: un solo commit')

    assert.equal(await stage(a, r44), 'staged')
    const competing = await Promise.all([activate(a, r44), stage(b, r45)])
    assert.equal(competing[1], 'staged')
    assert.ok(['activated', 'superseded'].includes(competing[0]))
    const current = competing[0] === 'activated' ? r44 : r43
    const previous = competing[0] === 'activated' ? r43 : r40
    await inspect({ active: current, previous, pending: r45, highWater: r45 })
    console.log('DB36 OK - staging e attivazione concorrenti: stato coerente')

    assert.equal(await activate(b, r45), 'activated')
    await inspect({ active: r45, previous: current, highWater: r45 })
    console.log('DB37 OK - attivazione successiva e previous coerente')

    assert.deepEqual((await Promise.all([stage(a, r46), stage(b, r46)])).sort(),
      ['staged', 'unchanged'])
    await inspect({ active: r45, previous: current, pending: r46, highWater: r46 })
    console.log('DB38 OK - staging identico e concorrente idempotente')

    // I02.5c.2: fault injection, non esaurimento fisico della quota.
    const before = { active: r45, previous: current, pending: r46, highWater: r46 }
    const abortPattern = /AbortError|Repertoire transaction aborted/
    assert.match(await call(a, 'failStage', { spec: r47, mode: 'pending' }), abortPattern)
    await inspect(before)
    console.log('DB39 OK - abort dopo put pending: rollback integrale')
    assert.match(await call(b, 'failStage', { spec: r47, mode: 'highWater' }), abortPattern)
    await inspect(before)
    console.log('DB40 OK - abort dopo put highWater: rollback integrale')
    assert.match(await call(a, 'failStage', { spec: r47, mode: 'quota' }), /QuotaExceededError/)
    await inspect(before)
    console.log('DB41 OK - errore quota simulato: rollback integrale')
    assert.equal(await stage(b, r47), 'staged')
    await inspect({ ...before, pending: r47, highWater: r47 })
    console.log('DB42 OK - nuova prova esplicita dopo fault')

    await call(a, 'close')
    await assert.rejects(stage(a, r48), /InvalidStateError|database connection is closing/i)
    assert.equal(await stage(b, r48), 'staged')
    await call(a, 'reopen')
    await inspect({ ...before, pending: r48, highWater: r48 })
    console.log('DB43 OK - connessione chiusa, altra finestra operativa e riapertura')
    assert.equal(await activate(a, r48), 'activated')
    await inspect({ active: r48, previous: r45, highWater: r48 })
    assert.equal(await stage(b, r49), 'staged')
    await inspect({ active: r48, previous: r45, pending: r49, highWater: r49 })
    console.log('DB44 OK - continuita staging/attivazione dopo errori')
  } finally {
    await shared.close()
  }


} finally {
  await browser.close()
  clearTimeout(watchdog)
}
