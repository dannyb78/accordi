// I02.5d.1/d.2: real Chromium IndexedDB, synthetic data and no external API.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { stripTypeScriptTypes } from 'node:module'
import { readFileSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const validator = stripTypeScriptTypes(readFileSync('repertoire.ts', 'utf8'))
const validatorUrl = 'data:text/javascript;base64,' + Buffer.from(validator).toString('base64')
const code = stripTypeScriptTypes(readFileSync('repertoire-store.ts', 'utf8')).replace(
  /(['"])\.\/repertoire\.ts\1/, JSON.stringify(validatorUrl))
assert.ok(code.includes(validatorUrl))
const profile = mkdtempSync(join(tmpdir(), 'chords-recovery-'))
const origin = 'http://localhost:8765/'
const executablePath = process.env.CHROMIUM || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const watchdog = setTimeout(() => { console.error('FAIL - Timeout recovery IndexedDB'); process.exit(1) }, 30000)
let context

async function openContext() {
  const ctx = await chromium.launchPersistentContext(profile, { executablePath, headless: true })
  await ctx.route(origin + '**', route => route.fulfill({ contentType: 'text/html', body: '<html></html>' }))
  return ctx
}
async function openPage(ctx) {
  const page = await ctx.newPage()
  await page.goto(origin)
  await page.evaluate(async code => {
    const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }))
    const store = await import(url)
    URL.revokeObjectURL(url)
    let db = await store.openRepertoireDB()
    const fixture = async ({ revision, label = 'Test ' + revision }) => {
      const snapshot = {
        schemaVersion: 1, repertoireRevision: revision, sourceRevision: 'a'.repeat(40),
        collections: [{ collectionId: '11111111-1111-4111-8111-111111111111',
          label, catalog: [], sources: {} }]
      }
      const bytes = new TextEncoder().encode(JSON.stringify(snapshot))
      const sha256 = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)),
        byte => byte.toString(16).padStart(2, '0')).join('')
      return { manifest: { schemaVersion: 1, repertoireRevision: revision,
        sourceRevision: snapshot.sourceRevision, snapshot: { path: `snapshots/${revision}/repertoire.json`,
          sha256, bytes: bytes.length } }, bytes, expected: { revision, sha256 } }
    }
    const stage = async spec => { const r = await fixture(spec); return store.stageRepertoireSnapshot(db, r.manifest, r.bytes) }
    const activate = async spec => store.activateRepertoireSnapshot(db, (await fixture(spec)).expected)
    const rollback = async spec => store.rollbackRepertoireSnapshot(db, (await fixture(spec)).expected)
    const startup = () => store.readRepertoireStartup(db)
    const abortRollback = async spec => {
      const original = IDBObjectStore.prototype.put
      let injected = false
      IDBObjectStore.prototype.put = function (...args) {
        const req = original.apply(this, args)
        if (this.name === 'snapshots' && args[1] === 'active') {
          req.addEventListener('success', () => {
            injected = true
            this.transaction.abort()
          }, { once: true })
        }
        return req
      }
      try {
        await rollback(spec)
        throw Error('Rollback unexpectedly succeeded')
      } catch (error) {
        if (!injected) throw error
        return error.name + ': ' + error.message
      } finally { IDBObjectStore.prototype.put = original }
    }
    const read = key => store.readRepertoireRecord(db, key === 'highWater' ? 'state' : 'snapshots', key)
    const write = (key, value) => new Promise((resolve, reject) => {
      const tx = db.transaction(key === 'highWater' ? 'state' : 'snapshots', 'readwrite')
      const records = tx.objectStore(key === 'highWater' ? 'state' : 'snapshots')
      if (value === undefined) records.delete(key); else records.put(value, key)
      tx.oncomplete = resolve; tx.onabort = () => reject(tx.error)
    })
    const corrupt = async key => {
      const value = await read(key)
      if (!value?.bytes?.length) throw Error('Missing corruption target: ' + key)
      value.bytes[0] ^= 1
      await write(key, value)
    }
    const inspect = async expected => {
      for (const [key, spec] of Object.entries(expected)) {
        const found = await read(key)
        if (spec === null) { if (found !== undefined) throw Error(key + ': expected absent'); continue }
        const r = await fixture(spec)
        if (key === 'highWater') {
          if (found?.revision !== r.expected.revision || found?.sha256 !== r.expected.sha256) throw Error(key + ': mismatch')
        } else if (!found || JSON.stringify(found.manifest) !== JSON.stringify(r.manifest) ||
            !(found.bytes instanceof Uint8Array) || found.bytes.length !== r.bytes.length ||
            !found.bytes.every((v, i) => v === r.bytes[i])) throw Error(key + ': manifest/bytes mismatch')
      }
      return true
    }
    // Arm after computing the target identity to pause the actual validation
    // of bytes reread by activate, not the hash used to construct the fixture.
    let release, reached = false
    const gatedActivation = async spec => {
      const target = (await fixture(spec)).expected
      reached = false
      const original = SubtleCrypto.prototype.digest
      SubtleCrypto.prototype.digest = async function (...args) {
        SubtleCrypto.prototype.digest = original
        const hash = await original.apply(this, args)
        await new Promise(resolve => { release = resolve; reached = true })
        return hash
      }
      try { return await store.activateRepertoireSnapshot(db, target) }
      finally { SubtleCrypto.prototype.digest = original; reached = false }
    }
    window.recovery = { stage, activate, rollback, abortRollback, startup, inspect, corrupt, write,
      gatedActivation, reached: () => reached, release: () => release(),
      close: () => db.close(),
      evict: async () => {
        db.close()
        await new Promise((resolve, reject) => {
          const req = indexedDB.deleteDatabase(store.REPERTOIRE_DB)
          req.onsuccess = resolve; req.onerror = () => reject(req.error)
          req.onblocked = () => reject(Error('Unexpected deletion block'))
        })
        db = await store.openRepertoireDB()
      }
    }
  }, code)
  return page
}
const call = (page, method, arg) => page.evaluate(({ method, arg }) =>
  method === 'write' ? window.recovery.write(...arg) : window.recovery[method](arg), { method, arg })
const rev = revision => ({ revision })
const [r1, r2, r3, r4, r5, r6, r7, r8, r9, r10] = Array.from({ length: 10 }, (_, i) => rev(i + 1))
const startup = (p) => call(p, 'startup')
const stage = (p, spec) => call(p, 'stage', spec)
const activate = (p, spec) => call(p, 'activate', spec)
const rollback = (p, spec) => call(p, 'rollback', spec)
const corrupt = (p, key) => call(p, 'corrupt', key)
const inspect = async (p, expected) => assert.equal(await call(p, 'inspect', expected), true)
const install = async (p, spec) => { assert.equal(await stage(p, spec), 'staged'); assert.equal(await activate(p, spec), 'activated') }
const source = async (p, name, revision) => {
  const result = await startup(p)
  assert.equal(result.source, name)
  assert.equal(result.snapshot?.repertoireRevision, revision)
  return result
}

try {
  context = await openContext()
  let a = await openPage(context)
  let b = await openPage(context)
  const empty = await source(a, 'initial', undefined)
  assert.equal(empty.highWater, undefined); assert.deepEqual(empty.issues, [])
  console.log('DB45 OK - fallback iniziale con DB vuoto')

  await install(a, r1); await install(b, r2)
  assert.equal(await stage(a, r3), 'staged')
  const pending = await source(b, 'active', 2)
  assert.equal(pending.pending?.repertoireRevision, 3)
  assert.equal(pending.highWater.revision, 3)
  await inspect(b, { active: r2, previous: r1, pending: r3, highWater: r3 })
  console.log('DB46 OK - startup non attiva pending implicitamente')

  await corrupt(b, 'pending')
  await assert.rejects(activate(a, r3), /SHA-256 mismatch/)
  await inspect(b, { active: r2, previous: r1, highWater: r3 })
  assert.ok((await startup(a)).issues.includes('invalid-pending'))
  console.log('DB47 OK - hash riletto invalido: nessuna promozione')

  assert.equal(await stage(b, r3), 'staged')
  assert.equal(await activate(a, r3), 'activated')
  await inspect(a, { active: r3, previous: r2, pending: null, highWater: r3 })
  console.log('DB48 OK - riparazione stessa revisione e stesso hash')

  assert.equal(await stage(b, r2), 'obsolete')
  await assert.rejects(stage(b, { revision: 3, label: 'Altro hash' }), /revision conflict/)
  await inspect(b, { active: r3, previous: r2, pending: null, highWater: r3 })
  console.log('DB49 OK - riparazione non riduce highWater né ammette conflitti')

  await corrupt(a, 'active')
  assert.ok((await source(b, 'previous', 2)).issues.includes('invalid-active'))
  console.log('DB50 OK - fallback previous valida con active corrotta')
  await install(b, r4)
  await inspect(a, { active: r4, previous: r2, pending: null, highWater: r4 })
  console.log('DB51 OK - previous protetta durante nuova promozione')

  await corrupt(b, 'active'); await corrupt(b, 'previous')
  const fallback = await source(a, 'initial', undefined)
  assert.equal(fallback.highWater.revision, 4)
  assert.ok(fallback.issues.includes('invalid-active') && fallback.issues.includes('invalid-previous'))
  await install(a, r4)
  await inspect(b, { active: r4, highWater: r4, pending: null })
  console.log('DB52 OK - fallback incorporato e recupero highWater senza copie valide')

  await install(b, r5); await install(a, r6)
  assert.equal(await rollback(b, r5), 'rolled-back')
  await inspect(a, { active: r5, previous: r6, pending: null, highWater: r6 })
  assert.equal(await stage(a, r6), 'unchanged')
  assert.equal(await stage(a, r5), 'obsolete')
  console.log('DB53 OK - rollback conserva highWater e non riattiva revisione identica')

  assert.equal(await rollback(a, r4), 'superseded')
  assert.equal(await stage(b, r7), 'staged')
  assert.equal(await rollback(a, r6), 'pending')
  await inspect(b, { active: r5, previous: r6, pending: r7, highWater: r7 })
  assert.equal(await activate(a, r7), 'activated')
  console.log('DB54 OK - rollback obsoleto o con pending non modifica lo stato')

  await corrupt(b, 'previous')
  await assert.rejects(rollback(a, r5), /SHA-256 mismatch/)
  await inspect(a, { active: r7, pending: null, highWater: r7 })
  console.log('DB55 OK - rollback verso previous corrotta rifiutato')

  assert.equal(await stage(a, r8), 'staged')
  // Start gated verification and attach rejection handler immediately.
  const inFlight = call(a, 'gatedActivation', r8).then(value => ({ value }), error => ({ error }))
  await a.waitForFunction(() => window.recovery.reached())
  await corrupt(b, 'pending')
  await call(a, 'release')
  const changed = await inFlight
  assert.match(changed.error?.message ?? '', /SHA-256 mismatch/)
  await inspect(b, { active: r7, highWater: r8 })
  await install(b, r8)
  console.log('DB56 OK - modifica dei byte durante hash impedisce il commit')

  assert.equal(await stage(a, r9), 'staged')
  const competing = call(a, 'gatedActivation', r9).then(value => ({ value }), error => ({ error }))
  await a.waitForFunction(() => window.recovery.reached())
  assert.equal(await stage(b, r10), 'staged')
  await call(a, 'release')
  assert.deepEqual(await competing, { value: 'superseded' })
  await inspect(a, { active: r8, previous: r7, pending: r10, highWater: r10 })
  assert.equal(await activate(b, r10), 'activated')
  console.log('DB57 OK - staging concorrente durante hash prevale senza perdita')

  assert.match(await call(b, 'abortRollback', r8), /AbortError|Repertoire transaction aborted/)
  await inspect(a, { active: r10, previous: r8, pending: null, highWater: r10 })
  console.log('DB58 OK - abort rollback dopo put active, nessuna modifica persistente')

  await corrupt(b, 'active')
  assert.equal(await rollback(a, r8), 'rolled-back')
  await inspect(b, { active: r8, previous: r8, pending: null, highWater: r10 })
  await install(a, r10)
  await inspect(b, { active: r10, previous: r8, pending: null, highWater: r10 })
  console.log('DB59 OK - rollback con active corrotta preserva previous e consente recupero')

  // A full browser restart using the same profile, with a synthesized shell;
  // real PWA offline bootstrap is verified separately during loader integration.
  await context.close(); context = await openContext()
  a = await openPage(context)
  await context.setOffline(true)
  const restarted = await source(a, 'active', 10)
  assert.equal(restarted.highWater.revision, 10)
  await inspect(a, { active: r10, previous: r8, pending: null, highWater: r10 })
  assert.equal(await stage(a, r9), 'obsolete')
  console.log('DB60 OK - riavvio browser con profilo persistente, lettura IDB offline')

  await call(a, 'write', ['highWater', { revision: 1, sha256: 'invalid' }])
  const badHigh = await source(a, 'active', 10)
  assert.ok(badHigh.issues.includes('invalid-high-water'))
  await assert.rejects(stage(a, r9), /Invalid repertoire high-water/)
  await inspect(a, { active: r10, previous: r8, pending: null })
  console.log('DB61 OK - highWater malformata: lettura valida ma scritture bloccate')

  await call(a, 'write', ['highWater', undefined])
  assert.ok((await source(a, 'active', 10)).issues.includes('inconsistent-high-water-active'))
  await assert.rejects(stage(a, r9), /Missing repertoire high-water/)
  await inspect(a, { active: r10, previous: r8, pending: null, highWater: null })
  console.log('DB62 OK - highWater mancante: nessuna regressione scritta')

  await call(a, 'evict')
  assert.equal((await source(a, 'initial', undefined)).highWater, undefined)
  console.log('DB63 OK - cancellazione DB simulata: fallback iniziale senza falsa garanzia')
  await call(a, 'close')
  const failed = await source(a, 'initial', undefined)
  assert.ok(failed.issues.includes('storage-unavailable'))
  console.log('DB64 OK - errore storage non impedisce fallback iniziale')
} finally {
  await context?.close()
  clearTimeout(watchdog)
  rmSync(profile, { recursive: true, force: true })
}
