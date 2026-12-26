// I02.6 preflight: native IndexedDB in a synthetic Chromium origin.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { stripTypeScriptTypes } from 'node:module'
import { readFileSync } from 'node:fs'

const validator = stripTypeScriptTypes(readFileSync('repertoire.ts', 'utf8'))
const validatorUrl = 'data:text/javascript;base64,' + Buffer.from(validator).toString('base64')
const code = stripTypeScriptTypes(readFileSync('repertoire-store.ts', 'utf8')).replace(
  /(['"])\.\/repertoire\.ts\1/, JSON.stringify(validatorUrl))
assert.ok(code.includes(validatorUrl))
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', headless: true })
try {
  const page = await browser.newPage()
  await page.route('http://localhost:8765/**', route => route.fulfill({ contentType: 'text/html', body: '<html></html>' }))
  await page.goto('http://localhost:8765/')
  const results = await page.evaluate(async code => {
    const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }))
    const store = await import(url)
    URL.revokeObjectURL(url)
    const db = await store.openRepertoireDB()
    const result = []
    const fixture = async (revision, label = 'Synthetic') => {
      const snapshot = { schemaVersion: 1, repertoireRevision: revision, sourceRevision: 'a'.repeat(40),
        collections: [{ collectionId: '00000000-0000-0000-0000-000000000001', label, catalog: [], sources: {} }] }
      const bytes = new TextEncoder().encode(JSON.stringify(snapshot))
      const sha256 = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)),
        b => b.toString(16).padStart(2, '0')).join('')
      return { manifest: { schemaVersion: 1, repertoireRevision: revision, sourceRevision: snapshot.sourceRevision,
        snapshot: { path: 'snapshots/' + revision + '/repertoire.json', bytes: bytes.length, sha256 } },
        bytes, identity: { revision, sha256 } }
    }
    const a = await fixture(1), b = await fixture(2), competitor = await fixture(2, 'Other')
    const inspect = f => store.inspectRepertoireManifest(db, f.manifest)
    const stage = f => store.stageRepertoireSnapshot(db, f.manifest, f.bytes)
    const read = key => store.readRepertoireRecord(db, key === 'highWater' ? 'state' : 'snapshots', key)
    const rejected = async fn => { try { await fn(); return false } catch { return true } }
    try {
      result.push(await inspect(a), (await read('highWater')) === undefined)
      result.push(await stage(a), await inspect(a))
      result.push(await store.activateRepertoireSnapshot(db, a.identity), await inspect(a))
      result.push(await inspect(b), await stage(b), await inspect(a), await rejected(() => inspect(competitor)))
      result.push(await store.activateRepertoireSnapshot(db, b.identity), await store.rollbackRepertoireSnapshot(db, a.identity))
      result.push(await inspect(b), (await read('pending')) === undefined, (await read('highWater')).revision)
      result.push(await rejected(() => inspect({ manifest: { ...b.manifest, sourceRevision: 'b'.repeat(40) } })))
      const damaged = await read('previous')
      damaged.bytes[0] ^= 1
      await new Promise((resolve, reject) => {
        const tx = db.transaction('snapshots', 'readwrite')
        tx.objectStore('snapshots').put(damaged, 'previous')
        tx.oncomplete = resolve; tx.onabort = () => reject(tx.error)
      })
      result.push(await inspect(b), await stage(b), await inspect(b))
      // Final transaction guard: a valid pending record cannot become active
      // when the application left the library during asynchronous validation.
      const identity = x => x?.manifest.repertoireRevision
      result.push(await store.activateRepertoireSnapshot(db,b.identity,()=>false),
        identity(await read('active')),identity(await read('pending')), (await read('highWater')).revision)
      result.push(await store.activateRepertoireSnapshot(db,b.identity,()=>true),
        identity(await read('active')),identity(await read('previous')), (await read('pending'))===undefined)
      const before = await store.readRepertoireStartup(db)
      result.push(before.selectedIdentity.revision,before.previousIdentity.revision,before.pendingPresent)
      result.push(await store.rollbackRepertoireSnapshot(db,a.identity,()=>false),
        identity(await read('active')),identity(await read('previous')))
      result.push(await store.rollbackRepertoireSnapshot(db,a.identity,()=>true),
        identity(await read('active')),identity(await read('previous')), (await read('highWater')).revision)
      return result
    } finally { db.close() }
  }, code)
  assert.deepEqual(results, [
    'download', true, 'staged', 'unchanged', 'activated', 'unchanged',
    'download', 'staged', 'obsolete', true, 'activated', 'rolled-back',
    'unchanged', true, 2, true, 'download', 'staged', 'unchanged',
    'deferred', 1, 2, 2, 'activated', 2, 1, true,
    2, 1, false, 'deferred', 2, 1, 'rolled-back', 1, 2, 2
  ])
  console.log('SY-IDB OK - preflight, pending/active/previous, conflitto, rollback, recupero, highWater, guardia transazionale')
} finally { await browser.close() }
