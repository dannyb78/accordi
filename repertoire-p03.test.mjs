// Protocol tests without browser: same P02 fixtures and production session
// orchestration. Persistence is tested separately in native Chromium.
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {legacy,version2,encoded,identity,fixtureMapping,reference,ids} from './repertoire-p02-fixtures.mjs'
import {createPackageRepertoireLoader} from './repertoire-loader-v2.ts'
import {createRepertoireSession} from './repertoire-session.ts'
import {createRepertoireSync,createVersionedRepertoireTransport} from './repertoire-sync.ts'
import {readSupportedManifest,verifySupportedSnapshot} from './repertoire-v2.ts'
import {normalizeRepertoire} from './repertoire-model.ts'

test('P03-T01 network: both wire schemas and exact bytes; old revision preflight is authoritative',async()=>{
  for(const snapshot of [legacy(),version2()]){
    const f=encoded(snapshot),calls=[]
    const transfer=createVersionedRepertoireTransport('https://fixture.invalid/',{
      inspect:async m=>{assert.deepEqual(m,f.manifest);return 'download'},
      stage:async(m,b)=>{assert.deepEqual(m,f.manifest);assert.deepEqual(b,f.bytes);return 'staged'}
    },{readManifest:readSupportedManifest,verifySnapshot:verifySupportedSnapshot},
    async url=>{calls.push(url.pathname);return new Response(url.pathname.endsWith('manifest.json')?JSON.stringify(f.manifest):f.bytes)})
    assert.equal(await transfer(),'staged')
    assert.deepEqual(calls,['/manifest.json','/'+f.manifest.snapshot.path])
  }
  const f=encoded(legacy())
  const transfer=createVersionedRepertoireTransport('https://fixture.invalid/',{
    inspect:async()=> 'obsolete',stage:async()=>assert.fail('staged obsolete')
  },{readManifest:readSupportedManifest,verifySnapshot:verifySupportedSnapshot},
  async url=>{assert.equal(url.pathname,'/manifest.json');return new Response(JSON.stringify(f.manifest))})
  assert.equal(await transfer(),'obsolete')
})
test('P03-T02 network: same-size corruption and mismatch cannot reach storage',async()=>{
  const f=encoded(version2());f.bytes[0]^=1
  const transfer=createVersionedRepertoireTransport('https://fixture.invalid/',{
    inspect:async()=> 'download',stage:async()=>assert.fail('staged corrupt data')
  },{readManifest:readSupportedManifest,verifySnapshot:verifySupportedSnapshot},
  async url=>new Response(url.pathname.endsWith('manifest.json')?JSON.stringify(f.manifest):f.bytes))
  await assert.rejects(transfer,/SHA-256/)
})
test('P03-T03 session: complete model pinned during reading, peer adoption at safe boundary',async()=>{
  const a=legacy(),b=version2();b.collections.find(c=>c.collectionId===reference.collectionId).packageId=ids.a
  const loader=createPackageRepertoireLoader(a,identity(a),fixtureMapping)
  let safe=false,adopted=0,commits=0
  let state={source:'active',snapshot:a,selectedIdentity:identity(a),pending:b,pendingPresent:true,highWater:identity(b),issues:[]}
  const session=createRepertoireSession(loader,{
    read:async()=>state,
    activate:async(id,guard)=>{if(!guard())return 'deferred';assert.deepEqual(id,identity(b));commits++;state={source:'active',snapshot:b,selectedIdentity:id,previousIdentity:identity(a),highWater:id,issues:[]};return 'activated'},
    rollback:async()=>assert.fail('unexpected rollback')
  },createRepertoireSync(async()=> 'unchanged',()=>true),{
    safe:()=>safe,adopted:()=>adopted++,changed:()=>{},notifyPeers:()=>{}
  })
  const before=loader.resolve(reference)
  await session.check()
  assert.equal(commits,0);assert.equal(adopted,0);assert.equal(loader.packageForCollection(reference.collectionId).packageId,ids.b)
  assert.deepEqual(loader.resolve(reference),before)
  safe=true;await session.libraryEntered()
  assert.equal(commits,1);assert.equal(adopted,1);assert.equal(loader.identity().revision,7)
  assert.equal(loader.packageForCollection(reference.collectionId).packageId,ids.a);assert.deepEqual(loader.resolve(reference),before)
  // Other window rolls back while the reader is open.
  safe=false;state={source:'active',snapshot:a,selectedIdentity:identity(a),previousIdentity:identity(b),highWater:identity(b),issues:[]}
  await session.check();assert.equal(loader.identity().revision,7)
  safe=true;await session.libraryEntered();assert.equal(loader.identity().revision,6);assert.equal(adopted,2)
})
test('P03-T04 legacy mapping rejection is conservative even with valid cryptographic envelope', async()=>{
  const f=encoded(legacy())
  const snapshot=await verifySupportedSnapshot(f.bytes,f.manifest)
  assert.throws(()=>normalizeRepertoire(snapshot),/unmapped collection/)
})
