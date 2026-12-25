import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { validateManifest, readManifest, snapshotPath, validateSnapshot, readSnapshot, verifySnapshot } from './repertoire.ts'

const cid = '11111111-1111-4111-8111-111111111111'
const sid = '22222222-2222-4222-8222-222222222222'
const path = 'songs/test.crd'
const raw = '{title: Test}\n[C]Test'
const manifest = () => ({schemaVersion:1,repertoireRevision:42,sourceRevision:'a'.repeat(40),snapshot:{path:'snapshots/42/repertoire.json',sha256:'b'.repeat(64),bytes:249994}})
const snapshot = () => ({schemaVersion:1,repertoireRevision:42,sourceRevision:'a'.repeat(40),collections:[{collectionId:cid,label:'Test',catalog:[{id:sid,path,title:'Test',artist:'Artist',key:'C'}],sources:{[path]:raw}}]})
const invalidManifest = (name, mutate) => test('manifest: '+name,()=>{const m=manifest();mutate(m);assert.throws(()=>validateManifest(m))})
const invalidSnapshot = (name, mutate) => test('snapshot: '+name,()=>{const s=snapshot();mutate(s,s.collections[0],s.collections[0].catalog[0]);assert.throws(()=>validateSnapshot(s))})
test('manifest: valid',()=>assert.deepEqual(readManifest(JSON.stringify(manifest())),manifest()))
test('manifest: malformed JSON',()=>assert.throws(()=>readManifest('{')))
test('manifest: invalid containers',()=>{for(const v of [null,[],1,'x'])assert.throws(()=>validateManifest(v))})
invalidManifest('unsupported schema',m=>m.schemaVersion=2)
test('manifest: invalid revisions',()=>{for(const v of [0,-1,1.5,NaN,Infinity,'42',Number.MAX_SAFE_INTEGER+1]){const m=manifest();m.repertoireRevision=v;assert.throws(()=>validateManifest(m))}})
test('manifest: maximum revision',()=>{const m=manifest();m.repertoireRevision=Number.MAX_SAFE_INTEGER;m.snapshot.path=snapshotPath(m.repertoireRevision);validateManifest(m)})
invalidManifest('source SHA',m=>m.sourceRevision='a'.repeat(39))
test('manifest: invalid paths',()=>{for(const p of ['snapshots/41/repertoire.json','../repertoire.json','https://example.com/a','snapshots/42/repertoire.json?x','snapshots/42/repertoire.json#x','snapshots\\42\\repertoire.json']){const m=manifest();m.snapshot.path=p;assert.throws(()=>validateManifest(m))}})
invalidManifest('snapshot hash',m=>m.snapshot.sha256='g'.repeat(64))
test('manifest: invalid sizes',()=>{for(const v of [0,-1,1.5,'1',Number.MAX_SAFE_INTEGER+1]){const m=manifest();m.snapshot.bytes=v;assert.throws(()=>validateManifest(m))}})
invalidManifest('missing field',m=>delete m.sourceRevision)
invalidManifest('extra field',m=>m.extra=true)
invalidManifest('invalid descriptor',m=>m.snapshot=[])
test('manifest: snapshotPath',()=>{assert.equal(snapshotPath(42),'snapshots/42/repertoire.json');assert.throws(()=>snapshotPath(0))})

test('snapshot: valid',()=>assert.deepEqual(readSnapshot(JSON.stringify(snapshot())),snapshot()))
test('snapshot: malformed JSON and containers',()=>{assert.throws(()=>readSnapshot('{'));for(const v of [null,[],1,'x'])assert.throws(()=>validateSnapshot(v))})
invalidSnapshot('unsupported schema',s=>s.schemaVersion=2)
invalidSnapshot('invalid revision',s=>s.repertoireRevision=0)
invalidSnapshot('invalid source SHA',s=>s.sourceRevision='bad')
invalidSnapshot('missing collections',s=>s.collections=[])
test('snapshot: empty collection',()=>{const s=snapshot();s.collections[0].catalog=[];s.collections[0].sources={};validateSnapshot(s)})
invalidSnapshot('invalid collection ID',(s,c)=>c.collectionId='bad')
invalidSnapshot('duplicate collection ID',s=>s.collections.push(structuredClone(s.collections[0])))
invalidSnapshot('invalid label',(s,c)=>c.label='  ')
invalidSnapshot('invalid song ID',(s,c,t)=>t.id='bad')
invalidSnapshot('duplicate song ID',(s,c,t)=>{c.catalog.push({...t,path:'songs/other.crd'});c.sources['songs/other.crd']=raw})
test('snapshot: same song ID in different collections',()=>{const s=snapshot();s.collections.push({...structuredClone(s.collections[0]),collectionId:'33333333-3333-4333-8333-333333333333'});validateSnapshot(s)})
test('snapshot: invalid paths',()=>{for(const p of ['../test.crd','songs/../test.crd','songs/./test.crd','songs//test.crd','songs\\test.crd','songs/test.txt','songs/a\n.crd']){const s=snapshot();const c=s.collections[0];c.catalog[0].path=p;c.sources={[p]:raw};assert.throws(()=>validateSnapshot(s))}})
test('snapshot: nested Unicode path',()=>{const s=snapshot();const c=s.collections[0];const p='songs/caffè/Gloria.CRD';c.catalog[0].path=p;c.sources={[p]:raw};validateSnapshot(s)})
invalidSnapshot('duplicate path',(s,c,t)=>c.catalog.push({...t,id:'33333333-3333-4333-8333-333333333333'}))
invalidSnapshot('missing source',(s,c)=>delete c.sources[path])
invalidSnapshot('extra source',(s,c)=>c.sources['songs/other.crd']=raw)
invalidSnapshot('invalid title',(s,c,t)=>t.title=42)
invalidSnapshot('invalid artist',(s,c,t)=>t.artist=' ')
invalidSnapshot('invalid key',(s,c,t)=>t.key=null)
invalidSnapshot('invalid source type',(s,c)=>c.sources[path]=42)
test('snapshot: CRD preservation',()=>{const s=snapshot();s.collections[0].sources[path]='[C]È\r\n[D]à\n';assert.deepEqual(readSnapshot(JSON.stringify(s)),s)})
invalidSnapshot('invalid catalog',(s,c)=>c.catalog={})
invalidSnapshot('invalid sources container',(s,c)=>c.sources=[])
invalidSnapshot('extra fields',(s,c,t)=>t.extra=true)

const encode = s => new TextEncoder().encode(JSON.stringify(s))
const descriptor = bytes => {const m=manifest();m.snapshot.bytes=bytes.length;m.snapshot.sha256=createHash('sha256').update(bytes).digest('hex');return m}
const reject = (name, fn) => test('integrity: '+name,fn)
test('integrity: valid',async()=>{const s=snapshot(),b=encode(s);assert.deepEqual(await verifySnapshot(b,descriptor(b)),s)})
reject('wrong size',async()=>{const b=encode(snapshot()),m=descriptor(b);m.snapshot.bytes++;await assert.rejects(verifySnapshot(b,m),/size mismatch/)})
reject('truncated',async()=>{const b=encode(snapshot());await assert.rejects(verifySnapshot(b.slice(0,-1),descriptor(b)),/size mismatch/)})
reject('wrong hash',async()=>{const b=encode(snapshot()),m=descriptor(b);m.snapshot.sha256='0'.repeat(64);await assert.rejects(verifySnapshot(b,m),/SHA-256 mismatch/)})
reject('corrupted same size',async()=>{const b=encode(snapshot()),m=descriptor(b);b[0]^=1;await assert.rejects(verifySnapshot(b,m),/SHA-256 mismatch/)})
reject('invalid UTF-8',async()=>{const b=new Uint8Array([0xff]);await assert.rejects(verifySnapshot(b,descriptor(b)))})
reject('malformed JSON',async()=>{const b=new TextEncoder().encode('{');await assert.rejects(verifySnapshot(b,descriptor(b)))})
reject('unsupported schema',async()=>{const s=snapshot();s.schemaVersion=2;const b=encode(s);await assert.rejects(verifySnapshot(b,descriptor(b)),/unsupported schema/)})
reject('revision mismatch',async()=>{const s=snapshot();s.repertoireRevision=41;const b=encode(s);await assert.rejects(verifySnapshot(b,descriptor(b)),/repertoire revision mismatch/)})
reject('source mismatch',async()=>{const s=snapshot();s.sourceRevision='c'.repeat(40);const b=encode(s);await assert.rejects(verifySnapshot(b,descriptor(b)),/source revision mismatch/)})
reject('incomplete snapshot',async()=>{const s=snapshot();delete s.collections[0].sources[path];const b=encode(s);await assert.rejects(verifySnapshot(b,descriptor(b)),/missing source/)})
reject('invalid manifest',async()=>{const b=encode(snapshot()),m=descriptor(b);m.schemaVersion=2;await assert.rejects(verifySnapshot(b,m),/unsupported schema/)})
test('integrity: Unicode exact',async()=>{const s=snapshot();s.collections[0].sources[path]='[C]È\r\n[D]à\n';const b=encode(s);assert.deepEqual(await verifySnapshot(b,descriptor(b)),s)})

import { test as readOnlyTest } from 'node:test'
import roAssert from 'node:assert/strict'
import roFs from 'node:fs'
import { tmpdir as roTmp } from 'node:os'
import { join as roJoin } from 'node:path'
import { loadCollections as roLoad } from './collections.mjs'

for (const mode of ['complete', 'unregistered', 'missing']) {
  readOnlyTest('readOnly: ' + mode, () => {
    const root = roFs.mkdtempSync(roJoin(roTmp(), 'accordi-ro-'))
    try {
      const id = '11111111-1111-4111-8111-111111111111'
      const registry = roJoin(root, 'song-ids.json')
      roFs.mkdirSync(roJoin(root, 'songs'))
      roFs.writeFileSync(roJoin(root, 'collections.json'), JSON.stringify([{collectionId:id,label:'Test',root:'.'}]))
      const rows = mode === 'unregistered' ? [] : [[id, 'songs/test.crd']]
      roFs.writeFileSync(registry, JSON.stringify(rows))
      const before = roFs.readFileSync(registry)
      if (mode !== 'missing') roFs.writeFileSync(roJoin(root, 'songs/test.crd'), '[C]Test')
      if (mode === 'complete') roAssert.equal(roLoad(root,{readOnly:true})[0].catalog[0].id,id)
      else roAssert.throws(() => roLoad(root,{readOnly:true}), mode === 'unregistered' ? /UUID mancante/ : /Percorsi mancanti/)
      roAssert.deepEqual(roFs.readFileSync(registry),before)
      roAssert.equal(roFs.existsSync(registry + '.tmp'),false)
    } finally { roFs.rmSync(root,{recursive:true,force:true}) }
  })
}

import { spawnSync as repSpawn } from 'node:child_process'

for (const mode of ['valid','repeatable','existing','unregistered','invalid-revision']) {
  readOnlyTest('generator: ' + mode, async () => {
    const root = roFs.mkdtempSync(roJoin(roTmp(), 'accordi-gen-'))
    try {
      const id = '11111111-1111-4111-8111-111111111111'
      const registry = roJoin(root, 'song-ids.json')
      roFs.mkdirSync(roJoin(root, 'songs'))
      roFs.writeFileSync(roJoin(root, 'collections.json'), JSON.stringify([{collectionId:id,label:'Test',root:'.'}]))
      roFs.writeFileSync(registry, JSON.stringify(mode === 'unregistered' ? [] : [[id,'songs/test.crd']]))
      roFs.writeFileSync(roJoin(root, 'songs/test.crd'), '[C]Test')
      const before = roFs.readFileSync(registry)
      const out = roJoin(root, 'output')
      const run = (dest,rev='1') => repSpawn(process.execPath,['build-repertoire.mjs',root,rev,'a'.repeat(40),dest],{encoding:'utf8'})
      if (mode === 'unregistered' || mode === 'invalid-revision') {
        const result = run(out,mode === 'invalid-revision' ? '0' : '1')
        roAssert.equal(result.status,1,result.stderr)
        roAssert.equal(roFs.existsSync(out),false)
      } else {
        const result = run(out)
        roAssert.equal(result.status,0,result.stderr)
        const manifest = JSON.parse(roFs.readFileSync(roJoin(out,'manifest.json'),'utf8'))
        const bytes = roFs.readFileSync(roJoin(out,manifest.snapshot.path))
        const validator = await import('./repertoire.ts')
        await validator.verifySnapshot(bytes,manifest)
        if (mode === 'repeatable') {
          const other = roJoin(root,'other')
          roAssert.equal(run(other).status,0)
          for (const file of ['manifest.json',manifest.snapshot.path]) roAssert.deepEqual(roFs.readFileSync(roJoin(out,file)),roFs.readFileSync(roJoin(other,file)))
        }
        if (mode === 'existing') {
          const previous = roFs.readFileSync(roJoin(out,'manifest.json'))
          roAssert.equal(run(out).status,1)
          roAssert.deepEqual(roFs.readFileSync(roJoin(out,'manifest.json')),previous)
          roAssert.deepEqual(roFs.readFileSync(roJoin(out,manifest.snapshot.path)),bytes)
        }
      }
      roAssert.deepEqual(roFs.readFileSync(registry),before)
    } finally { roFs.rmSync(root,{recursive:true,force:true}) }
  })
}

import { createRepertoireLoader } from './repertoire-loader.ts'

for (const mode of ['initial','resolve','stage','activate','invalid','empty-initial']) {
  readOnlyTest('loader: ' + mode, () => {
    const id = '11111111-1111-4111-8111-111111111111'
    const path = 'songs/test.crd'
    const ref = {collectionId:id,songId:id}
    const initial = [{collectionId:id,label:'Initial',catalog:[{id,path,title:'Test'}],sources:{[path]:'[C]Test'}}]
    const snapshot = {schemaVersion:1,repertoireRevision:2,sourceRevision:'a'.repeat(40),collections:[{...initial[0],label:'Updated',sources:{[path]:'[D]Test'}}]}
    if (mode === 'empty-initial') {
      roAssert.throws(() => createRepertoireLoader([]))
      return
    }
    const loader = createRepertoireLoader(initial)
    if (mode === 'initial') {
      roAssert.equal(loader.collections(),initial)
      roAssert.equal(loader.hasPending(),false)
      roAssert.equal(loader.activatePending(),false)
    }
    if (mode === 'resolve') {
      roAssert.equal(loader.resolve(ref).raw,'[C]Test')
      roAssert.equal(loader.resolve({...ref,songId:'missing'}),undefined)
    }
    if (mode === 'stage' || mode === 'activate') {
      loader.stage(snapshot)
      roAssert.equal(loader.hasPending(),true)
      roAssert.equal(loader.resolve(ref).raw,'[C]Test')
      if (mode === 'activate') {
        roAssert.equal(loader.activatePending(),true)
        roAssert.equal(loader.resolve(ref).raw,'[D]Test')
        roAssert.equal(loader.collections()[0].label,'Updated')
        roAssert.equal(loader.hasPending(),false)
        roAssert.equal(loader.activatePending(),false)
      }
    }
    if (mode === 'invalid') {
      roAssert.throws(() => loader.stage({...snapshot,schemaVersion:99}))
      roAssert.equal(loader.hasPending(),false)
      roAssert.equal(loader.resolve(ref).raw,'[C]Test')
    }
  })
}
