import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readManifest, validateManifest, validateSnapshot, verifySnapshot } from './repertoire.ts'
import { validateManifestV2, validateSnapshotV2, readSupportedManifest, readSupportedSnapshot,
  verifySupportedSnapshot, encodeRepertoireV2 } from './repertoire-v2.ts'
import { LEGACY_PACKAGES } from './repertoire-legacy.ts'
import { normalizeRepertoire } from './repertoire-model.ts'
import { createPackageRepertoireLoader } from './repertoire-loader-v2.ts'
import { readPlaylists, serializePlaylists, playlistRows } from './playlists.ts'
import { readPreferences, serializePreferences, resolvePreferences } from './preferences.ts'
import { fixtures as f, ids, fixtureMapping, reference, encoded, identity, version2 } from './repertoire-p02-fixtures.mjs'

const loader = (s=f.F02()) => createPackageRepertoireLoader(s,identity(s),fixtureMapping)
const stage = (l,s) => l.stage(s,identity(s))
const adopt = (l,s) => l.adoptPersisted(s,identity(s))
const activate = (l,s) => {assert.equal(stage(l,s),true);assert.equal(l.activatePending(),true)}

test('P02-T01 F01/F02 · schema 1 unchanged, old client and supported reader agree',async()=>{
  for(const s of [f.F01(),f.F02()]){
    const {manifest,bytes}=encoded(s)
    validateManifest(manifest);validateSnapshot(s)
    assert.deepEqual(readSupportedManifest(JSON.stringify(manifest)),readManifest(JSON.stringify(manifest)))
    assert.deepEqual(await verifySupportedSnapshot(bytes,manifest),await verifySnapshot(bytes,manifest))
    assert.deepEqual(readSupportedSnapshot(JSON.stringify(s)),s)
  }
})
test('P02-T02 F03/F15 · schema 2 producer exact scope, verified roundtrip, deterministic, monotone',async()=>{
  const s=f.F03(),scope=s.collections.map(c=>c.collectionId)
  const a=await encodeRepertoireV2(s,6,scope), b=await encodeRepertoireV2(s,6,scope)
  assert.deepEqual(a,b);validateManifestV2(a.manifest);validateSnapshotV2(s)
  assert.deepEqual(readSupportedManifest(JSON.stringify(a.manifest)),a.manifest)
  assert.deepEqual(await verifySupportedSnapshot(a.bytes,a.manifest),s)
  assert.equal(a.manifest.snapshot.path,'snapshots/7/repertoire.json')
  assert.equal(a.manifest.snapshot.sha256,createHash('sha256').update(a.bytes).digest('hex'))
  for(const previous of [0,5,7,NaN])await assert.rejects(encodeRepertoireV2(s,previous,scope),/non-monotone/)
  const unauthorized=f.F15()
  await assert.rejects(encodeRepertoireV2(unauthorized.snapshot,6,unauthorized.allowed),/scope/)
  await assert.rejects(encodeRepertoireV2(s,6,[...scope,scope[0]]),/scope/)
})
test('P02-T03 F01/F02/F03 · explicit deterministic adaptation and immutable official mapping',()=>{
  const one=normalizeRepertoire(f.F01())
  assert.equal(one.packages[0].packageId,LEGACY_PACKAGES[0].packageId);assert.equal(one.collections[0].packageId,LEGACY_PACKAGES[0].packageId)
  assert.equal(one.packages[0].label,'Coro Palazzaccio')
  assert.ok(Object.isFrozen(LEGACY_PACKAGES)&&Object.isFrozen(LEGACY_PACKAGES[0].collectionIds))
  const a=normalizeRepertoire(f.F02(),fixtureMapping), b=normalizeRepertoire(f.F03())
  assert.deepEqual(a.packages,b.packages);assert.deepEqual(a.collections,b.collections)
  assert.deepEqual(a,normalizeRepertoire(f.F02(),fixtureMapping))
  assert.equal(a.collections.length,4);assert.equal(a.collections.reduce((n,c)=>n+c.catalog.length,0),6)
})
test('P02-T04 F10 · unknown v1 mapping rejects, valid active and pending remain intact',()=>{
  assert.throws(()=>normalizeRepertoire(f.F02()),/unmapped/)
  assert.throws(()=>normalizeRepertoire(f.F10(),fixtureMapping),/unmapped/)
  const l=loader(),previous=l.collections(),p=f.F03();stage(l,p)
  assert.throws(()=>stage(l,f.F10()),/unmapped/)
  assert.throws(()=>adopt(l,f.F10()),/unmapped/)
  assert.equal(l.collections(),previous);assert.equal(l.hasPending(),true)
  assert.equal(l.activatePending(),true);assert.equal(l.identity().revision,7)
  const bad=[...fixtureMapping,{...fixtureMapping[1],packageId:ids.unknown}]
  assert.throws(()=>normalizeRepertoire(f.F02(),bad),/mapping/)
})
test('P02-T05 F11/F12 · SHA, size, bytes, UTF-8, schema and revision coherence',async()=>{
  for(const s of [f.F01(),f.F03()]){
    const {bytes,manifest}=encoded(s)
    for(const delta of [{repertoireRevision:0},{repertoireRevision:7.5},{schemaVersion:3},{sourceRevision:'g'.repeat(40)}])
      assert.throws(()=>readSupportedManifest(JSON.stringify({...manifest,...delta})))
    for(const delta of [{bytes:bytes.length+1},{sha256:'f'.repeat(64)},{path:'../private'}])
      await assert.rejects(verifySupportedSnapshot(bytes,{...manifest,snapshot:{...manifest.snapshot,...delta}}))
    await assert.rejects(verifySupportedSnapshot(bytes.slice(0,-1),manifest))
    const wrong={...manifest,repertoireRevision:s.repertoireRevision+1,snapshot:{...manifest.snapshot,path:'snapshots/'+(s.repertoireRevision+1)+'/repertoire.json'}}
    await assert.rejects(verifySupportedSnapshot(bytes,wrong),/revision mismatch/)
    await assert.rejects(verifySupportedSnapshot(bytes,{...manifest,schemaVersion:manifest.schemaVersion===1?2:1}))
  }
  for(const x of [f.F11(),f.F12()])await assert.rejects(verifySupportedSnapshot(x.bytes,x.manifest))
  const bytes=new Uint8Array([0xff]),m=encoded(f.F03()).manifest
  await assert.rejects(verifySupportedSnapshot(bytes,{...m,snapshot:{...m.snapshot,bytes:1,sha256:createHash('sha256').update(bytes).digest('hex')}}))
})
test('P02-T06 F08/F09/F13/F14 · IDs, membership, empty collection, retired/private extras rejected',()=>{
  for(const s of [f.F08(),f.F09(),f.F13(),f.F14()])assert.throws(()=>validateSnapshotV2(s))
  for(const mutate of [
    s=>s.packages.push(structuredClone(s.packages[0])),
    s=>s.packages[0].packageId='bad',
    s=>s.collections[0].catalog.push({...s.collections[0].catalog[0]}),
    s=>s.collections[0].root='private/physical',
    s=>s.packages[0].status='retired',
    s=>s.collections[0].catalog[0].registry='private',
    s=>s.credentials={token:'secret'},
    s=>s.playlists=[],
    s=>s.preferences={},
    s=>delete s.collections[0].sources['songs/Esercizio.crd'],
    s=>s.collections[0].sources['songs/extra.crd']='fixture',
    s=>s.collections[0].catalog[0].path='../private.crd'
  ]){const s=f.F03();mutate(s);assert.throws(()=>validateSnapshotV2(s))}
  const s=f.F03();validateSnapshotV2(s);assert.equal(s.collections[3].catalog.length,0)
})
test('P02-T07 F02/F03 · ordered read-only APIs and no mutation through aliases',()=>{
  const s=f.F03();s.packages.reverse();s.collections.reverse();s.collections[1].catalog.reverse()
  const l=loader(s)
  assert.deepEqual(l.packages().map(p=>p.packageId),[ids.b,ids.a])
  assert.deepEqual(l.collections().map(c=>c.collectionId),[ids.b3,ids.b2,ids.b1,ids.a1])
  assert.deepEqual(l.collectionsForPackage(ids.b).map(c=>c.collectionId),[ids.b3,ids.b2,ids.b1])
  assert.deepEqual(l.collectionsForPackage(ids.unknown),[])
  assert.equal(l.packageForCollection(ids.b1).packageId,ids.b)
  assert.equal(l.packageForCollection(ids.unknown),undefined)
  assert.deepEqual(l.collections()[1].catalog.map(x=>x.id),[ids.song1,version2().collections[2].catalog[0].id])
  assert.throws(()=>l.packages().reverse(),TypeError)
  assert.throws(()=>{l.collections()[1].catalog[0].title='mutated'},TypeError)
  assert.throws(()=>{l.collections()[1].sources['songs/Esercizio.crd']='mutated'},TypeError)
  assert.throws(()=>{l.identity().revision=999},TypeError)
  const before=l.collections()[1].label;s.collections[1].label='mutated';assert.equal(l.collections()[1].label,before)
})
test('P02-T08 F03/F04/F05 · composite SongRef collision, rename and package move',()=>{
  const l=loader(f.F03()),old=l.resolve(reference).raw
  assert.notEqual(l.resolve({...reference,collectionId:ids.a1}).raw,old)
  assert.notEqual(l.resolve({...reference,collectionId:ids.b2}).raw,old)
  activate(l,f.F04());assert.equal(l.resolve(reference).raw,old)
  assert.equal(l.resolve(reference).song.path,'songs/renamed.crd')
  assert.equal(l.packageForCollection(ids.b1).label,'B rinominato')
  activate(l,f.F05());assert.equal(l.packageForCollection(ids.b1).packageId,ids.a)
  assert.equal(l.resolve(reference).raw,old)
  assert.equal(l.resolve({...reference,songId:ids.unknown}),undefined)
})
test('P02-T09 F06/F07 · unavailable reference remains in playlist/preferences and resolves again',()=>{
  const l=loader(f.F03()),raw=l.resolve(reference).raw
  const playlist=readPlaylists(JSON.stringify({version:1,playlists:[{id:ids.unknown,title:'Fixture',songs:[reference,reference]}]}))
  const preferences=readPreferences(JSON.stringify({version:1,preferences:[{...reference,transpose:3,scrollPxPerSecond:40}]}))
  const p=serializePlaylists(playlist),q=serializePreferences(preferences)
  const rows=()=>playlistRows(playlist.playlists[0],l.resolve)
  assert.deepEqual(resolvePreferences(preferences,reference,l.resolve),{transpose:3,scrollPxPerSecond:40})
  activate(l,f.F06());assert.equal(l.resolve(reference),undefined)
  assert.deepEqual(rows().map(x=>[x.index,x.ref,x.resolved]),[[0,reference,undefined],[1,reference,undefined]])
  assert.equal(resolvePreferences(preferences,reference,l.resolve),undefined)
  assert.equal(serializePlaylists(playlist),p);assert.equal(serializePreferences(preferences),q)
  activate(l,f.F07());assert.equal(l.resolve(reference).raw,raw)
  assert.deepEqual(rows().map(x=>x.resolved.raw),[raw,raw])
  assert.deepEqual(resolvePreferences(preferences,reference,l.resolve),{transpose:3,scrollPxPerSecond:40})
  assert.equal(serializePlaylists(playlist),p);assert.equal(serializePreferences(preferences),q)
})
test('P02-T10 F03/F05 · staging, coherent atomic activation, obsolete/conflict, explicit selected rollback',()=>{
  const initial=f.F02(),l=loader(initial),packages=l.packages(),collections=l.collections(),id=l.identity()
  const target=f.F03();assert.equal(stage(l,target),true);target.packages[0].label='mutated'
  assert.equal(l.packages(),packages);assert.equal(l.collections(),collections);assert.equal(l.identity(),id)
  assert.equal(l.hasPending(),true)
  assert.throws(()=>stage(l,initial),/Obsolete/)
  const conflict=f.F03();conflict.packages[0].label='conflict'
  assert.throws(()=>stage(l,conflict),/conflict/)
  assert.equal(l.activatePending(),true);assert.equal(l.hasPending(),false);assert.equal(l.identity().revision,7)
  assert.equal(l.packages()[0].label,'A');assert.equal(l.activatePending(),false)
  assert.equal(stage(l,f.F03()),false)
  assert.equal(adopt(l,initial),true);assert.equal(l.identity().revision,6)
  assert.equal(adopt(l,initial),false)
  assert.throws(()=>l.adoptPersisted(f.F03(),id),/identity/)
})
test('P02-T11 F01/F03/F10 · fallback remains v1, legacy validators reject schema 2 before activation',async()=>{
  const {bytes,manifest}=encoded(f.F03())
  assert.throws(()=>validateManifest(manifest),/unsupported schema/)
  assert.throws(()=>validateSnapshot(f.F03()))
  await assert.rejects(verifySnapshot(bytes,manifest))
  assert.throws(()=>readSupportedSnapshot(JSON.stringify({...f.F03(),schemaVersion:3})))
  const initial=f.F01(),l=createPackageRepertoireLoader(initial,identity(initial)),old=l.identity()
  assert.throws(()=>stage(l,f.F10()),/unmapped/)
  assert.equal(l.identity(),old);assert.equal(l.packages().length,1);assert.equal(l.hasPending(),false)
})
test('P02-T12 F01/F02 · original bytes, CRD strings and hash identity untouched during adaptation',async()=>{
  const s=f.F02();s.collections[1].sources['songs/Esercizio.crd']='{title: Esercizio}\r\n[C]Sintetico è\n'
  const {bytes,manifest}=encoded(s),before=bytes.slice(),original=JSON.stringify(s)
  const decoded=await verifySupportedSnapshot(bytes,manifest)
  const l=createPackageRepertoireLoader(decoded,identity(s),fixtureMapping)
  assert.deepEqual(bytes,before);assert.equal(JSON.stringify(decoded),original);assert.equal(JSON.stringify(s),original)
  assert.deepEqual(l.identity(),{revision:6,sha256:manifest.snapshot.sha256})
  assert.equal(l.resolve(reference).raw,s.collections[1].sources['songs/Esercizio.crd'])
  assert.ok(l.resolve(reference).raw.includes('\r\n'))
})
