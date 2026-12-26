import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { createRepertoireTransport, createRepertoireSync, REPERTOIRE_SYNC_INTERVAL } from './repertoire-sync.ts'

const base = 'https://example.test/data/'
function fixture(revision = 2) {
  const snapshot = { schemaVersion: 1, repertoireRevision: revision, sourceRevision: 'a'.repeat(40),
    collections: [{ collectionId: '00000000-0000-0000-0000-000000000001', label: 'Prova', catalog: [], sources: {} }] }
  const bytes = Buffer.from(JSON.stringify(snapshot))
  const manifest = { schemaVersion: 1, repertoireRevision: revision, sourceRevision: snapshot.sourceRevision,
    snapshot: { path: 'snapshots/' + revision + '/repertoire.json', bytes: bytes.length,
      sha256: createHash('sha256').update(bytes).digest('hex') } }
  return { manifest, bytes }
}
function harness({ f = fixture(), preflight = 'download', stageResult = 'staged', response, inspectError, stageError, timeout } = {}) {
  const calls = [], inspected = [], staged = []
  const storage = {
    async inspect(manifest) { inspected.push(manifest); if (inspectError) throw Error('storage'); return preflight },
    async stage(manifest, bytes) { staged.push({ manifest, bytes }); if (stageError) throw Error('storage'); return stageResult }
  }
  const fetcher = async (url, opts) => {
    calls.push(url.href)
    assert.equal(opts.credentials, 'omit')
    assert.equal(opts.cache, 'no-store')
    assert.equal(opts.redirect, 'error')
    if (response) return response(url, opts, f)
    return new Response(url.pathname.endsWith('manifest.json') ? JSON.stringify(f.manifest) : f.bytes)
  }
  return { calls, inspected, staged, run: createRepertoireTransport(base, storage, fetcher, timeout) }
}

test('complete valid snapshot: exact bytes reach staging', async () => {
  const f = fixture(), h = harness({ f })
  assert.equal(await h.run(), 'staged')
  assert.deepEqual(h.calls, [base + 'manifest.json', base + f.manifest.snapshot.path])
  assert.deepEqual(h.inspected, [f.manifest])
  assert.deepEqual(h.staged[0].manifest, f.manifest)
  assert.deepEqual(Buffer.from(h.staged[0].bytes), f.bytes)
})
for (const result of ['unchanged', 'obsolete']) test('manifest only: ' + result, async () => {
  const h = harness({ preflight: result })
  assert.equal(await h.run(), result)
  assert.equal(h.calls.length, 1)
  assert.equal(h.staged.length, 0)
})
test('concurrent newer revision: stage result is authoritative', async () => {
  const h = harness({ stageResult: 'obsolete' })
  assert.equal(await h.run(), 'obsolete')
  assert.equal(h.staged.length, 1)
})
for (const mutation of [
  m => { m.schemaVersion = 2 },
  m => { m.snapshot.path = '../foreign.json' },
  m => { m.sourceRevision = 'invalid' },
]) test('invalid manifest rejected before storage or download', async () => {
  const f = fixture(); mutation(f.manifest)
  const h = harness({ f })
  await assert.rejects(h.run())
  assert.equal(h.calls.length, 1)
  assert.equal(h.inspected.length, 0)
  assert.equal(h.staged.length, 0)
})
for (const [label, change] of [
  ['truncated', b => b.subarray(0, -1)],
  ['oversized', b => Buffer.concat([b, Buffer.from(' ')] )],
  ['same size corrupted', b => { const c = Buffer.from(b); c[0] ^= 1; return c }],
]) test(label + ': never staged', async () => {
  const h = harness({ response: (url, opts, f) => new Response(url.pathname.endsWith('manifest.json') ? JSON.stringify(f.manifest) : change(f.bytes)) })
  await assert.rejects(h.run())
  assert.equal(h.staged.length, 0)
})
test('valid hash but conflicting source SHA: never staged', async () => {
  const f = fixture(); f.manifest.sourceRevision = 'b'.repeat(40)
  const h = harness({ f })
  await assert.rejects(h.run(), /source revision mismatch/)
  assert.equal(h.staged.length, 0)
})
for (const code of [404, 503]) test('HTTP ' + code + ' during download', async () => {
  const h = harness({ response: (url, opts, f) => url.pathname.endsWith('manifest.json') ?
    new Response(JSON.stringify(f.manifest)) : new Response('', { status: code }) })
  await assert.rejects(h.run())
  assert.equal(h.staged.length, 0)
})
test('interrupted response stream', async () => {
  const h = harness({ response: (url, opts, f) => url.pathname.endsWith('manifest.json') ?
    new Response(JSON.stringify(f.manifest)) : new Response(new ReadableStream({
      start(c) { c.enqueue(f.bytes.subarray(0, 5)); c.error(Error('connection interrupted')) }
    })) })
  await assert.rejects(h.run())
  assert.equal(h.staged.length, 0)
})
test('timeout aborts stalled network body', async () => {
  const h = harness({ timeout: 20, response: (url, opts, f) => url.pathname.endsWith('manifest.json') ?
    new Response(JSON.stringify(f.manifest)) : new Response(new ReadableStream({
      start(c) { opts.signal.addEventListener('abort', () => c.error(opts.signal.reason), { once: true }) }
    })) })
  await assert.rejects(h.run())
  assert.equal(h.staged.length, 0)
})
test('manifest bounded and strict UTF-8', async () => {
  for (const body of [new Uint8Array(16385), new Uint8Array([0xff])]) {
    const h = harness({ response: () => new Response(body) })
    await assert.rejects(h.run())
    assert.equal(h.inspected.length, 0)
  }
})
test('storage inspection failure: no download', async () => {
  const h = harness({ inspectError: true })
  await assert.rejects(h.run())
  assert.equal(h.calls.length, 1)
})
test('failed staging is not retried automatically', async () => {
  const h = harness({ stageError: true })
  await assert.rejects(h.run())
  assert.equal(h.staged.length, 1)
})
test('automatic interval, offline and manual override', async () => {
  let clock = 0, online = false, transfers = 0
  const sync = createRepertoireSync(async () => { transfers++; return 'unchanged' }, () => online, () => clock)
  assert.equal(await sync.refresh(), 'offline')
  assert.equal(transfers, 0)
  online = true
  assert.equal(await sync.refresh(), 'unchanged')
  clock = REPERTOIRE_SYNC_INTERVAL - 1
  assert.equal(await sync.refresh(), 'throttled')
  assert.equal(await sync.refresh(true), 'unchanged')
  clock += REPERTOIRE_SYNC_INTERVAL - 1
  assert.equal(await sync.refresh(), 'throttled')
  clock++
  assert.equal(await sync.refresh(), 'unchanged')
  assert.equal(transfers, 3)
})
test('one in-flight attempt for manual and automatic events; failure throttled', async () => {
  let reject, count = 0, clock = 0
  const sync = createRepertoireSync(() => { count++; return new Promise((_, no) => { reject = no }) }, () => true, () => clock)
  const first = sync.refresh()
  assert.equal(first, sync.refresh(true))
  assert.equal(first, sync.refresh())
  assert.equal(sync.busy(), true)
  await Promise.resolve()
  assert.equal(count, 1)
  reject(Error('network'))
  assert.equal(await first, 'error')
  assert.equal(sync.busy(), false)
  assert.equal(await sync.refresh(), 'throttled')
  clock = REPERTOIRE_SYNC_INTERVAL
  const retry = sync.refresh()
  await Promise.resolve()
  assert.equal(count, 2)
  reject(Error('network'))
  assert.equal(await retry, 'error')
})
