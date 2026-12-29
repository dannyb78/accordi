// D61 P05: repository Git esclusivamente temporanei e CRD sintetici.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {runPipeline} from './repertoire-pipeline.mjs'
import {readSupportedManifest,verifySupportedSnapshot,encodeRepertoireV2} from './repertoire-v2.ts'
import {readManifest} from './repertoire.ts'
import {officialCollection,readScope} from './repertoire-scope.mjs'
import {LEGACY_PACKAGES} from './repertoire-legacy.ts'
import {scoutFixture,writeArchiveFixture} from './archive-fixture.mjs'
import {fixture} from './release-fixture.mjs'
import {readReleaseInput} from './release-input.mjs'
import {applicationFiles} from './build-release.mjs'

const MAIN='refs/heads/main',DATA='refs/heads/repertoire-data'
const git=(cwd,...args)=>execFileSync('git',args,{cwd,stdio:['ignore','pipe','pipe']})
const txt=(cwd,...args)=>git(cwd,...args).toString().trim()
const pal=LEGACY_PACKAGES[0]
const track='12345678-0000-0000-0000-000000000001'
const rootName='songs/coro palazzaccio/coro palazzaccio'
const raw='{title: Prova}\n[C]Test sintetico\n'
const extraId='00000000-0000-4000-8000-000000000099'
const put=(dir,name,bytes)=>{const file=path.join(dir,name);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,bytes)}
const json=(dir,name,v)=>put(dir,name,JSON.stringify(v))
const get=(dir,name)=>JSON.parse(fs.readFileSync(path.join(dir,name),'utf8'))

async function local(t) {
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'accordi-p05-'))
  t.after(()=>fs.rmSync(temp,{recursive:true,force:true}))
  const remote=path.join(temp,'remote'),author=path.join(temp,'author'),runner=path.join(temp,'runner')
  git(temp,'init','--bare','-q','-b','main',remote)
  git(temp,'clone','-q','-c','core.autocrlf=false',remote,author)
  git(author,'config','user.name','Local fixture');git(author,'config','user.email','fixture@example.invalid')
  const commit=message=>{git(author,'add','-A');git(author,'commit','-qm',message);git(author,'push','origin',MAIN);return txt(author,'rev-parse','HEAD')}
  const ref=name=>txt(remote,'rev-parse',name)
  json(author,'collections.json',[{collectionId:officialCollection,label:'Coro Palazzaccio',root:'.'}])
  json(author,'song-ids.json',[[track,'songs/one.crd']]);put(author,'songs/one.crd',raw)
  const historical=commit('legacy source')
  git(temp,'clone','-q','-c','core.autocrlf=false',remote,runner)
  const run=options=>runPipeline({root:runner,...options})
  await run({operation:'bootstrap',write:true})
  const base=ref(DATA)
  const snapshot=async()=>{const m=readSupportedManifest(txt(remote,'show',DATA+':manifest.json'));return {m,s:await verifySupportedSnapshot(git(remote,'show',DATA+':'+m.snapshot.path),m)}}
  const hierarchy=(includeScout=false)=>{
    fs.rmSync(path.join(author,'songs'),{recursive:true});fs.rmSync(path.join(author,'song-ids.json'))
    const scout=scoutFixture()
    const p={packageId:pal.packageId,label:pal.label,status:'active'}
    const c={collectionId:officialCollection,packageId:p.packageId,label:'Coro Palazzaccio',status:'active',root:rootName}
    const extra={collectionId:extraId,packageId:p.packageId,label:'Non autorizzata',status:'active',root:'songs/private'}
    writeArchiveFixture(author,{packages:{version:1,packages:[p,...scout.packages.packages]},
      collections:[c,...scout.collections,extra],songs:[{collectionId:c.collectionId,entries:[{songId:track,name:'one.crd',raw}]},
        ...scout.songs,{collectionId:extraId,entries:[]}]})
    // File non musicale volutamente fuori scope: non deve neppure essere letto.
    put(author,'songs/private/secret.txt','SENTINEL_PRIVATE')
    const ids=[officialCollection,...(includeScout?scout.collections.map(c=>c.collectionId):[])]
    json(author,'repertoire-scope.json',{version:1,collections:ids})
    return {sha:commit('layout P01, scope esplicito'),ids,scout}
  }
  const initialManifest=readSupportedManifest(txt(remote,'show',DATA+':manifest.json'))
  const client=sha=>({schemaVersion:1,clientSchemaVersion:2,config:{mode:'official',version:'v0.8.0',appRevision:sha,sourceRevision:initialManifest.sourceRevision,snapshotSha256:initialManifest.snapshot.sha256},manifest:initialManifest})
  const activation=(sha,more={})=>({operation:'activate-schema2',clientSha:sha,readClient:async()=>client(sha),...more})
  return {temp,remote,author,runner,run,commit,ref,base,historical,snapshot,hierarchy,client,activation}
}

test('P05-T01 scope esplicito, schema1 invariato dopo layout P01, Scout escluso',async t=>{
  const f=await local(t);const h=f.hierarchy(true)
  const before=git(f.remote,'show',DATA+':snapshots/1/repertoire.json')
  assert.equal((await f.run({write:true})).status,'unchanged')
  assert.equal(f.ref(DATA),f.base);assert.equal(f.ref(MAIN),h.sha)
  assert.deepEqual(git(f.remote,'show',DATA+':snapshots/1/repertoire.json'),before)
  assert.equal((await f.snapshot()).m.schemaVersion,1)
  for(const scope of [{version:1,collections:[]},{version:1,collections:[officialCollection,officialCollection]},{version:1,collections:[extraId]}])
    assert.throws(()=>readScope(JSON.stringify(scope)),/Scope/)
})
test('P05-T02 gate manuale, release verificata e dry-run non scrive',async t=>{
  const f=await local(t),h=f.hierarchy(true)
  await assert.rejects(f.run({operation:'activate-schema2'}),/SHA client/)
  await assert.rejects(f.run(f.activation(h.sha,{automatic:true})),/Evento automatico/)
  for(const x of [{...f.client(h.sha),clientSchemaVersion:1},{...f.client(h.sha),config:{...f.client(h.sha).config,version:'v0.7.2'}}])
    await assert.rejects(f.run(f.activation(h.sha,{readClient:async()=>x,write:true})),/Client schema 2/)
  const dry=await f.run(f.activation(h.sha));assert.equal(dry.revision,2);assert.equal(dry.write,false)
  assert.equal(f.ref(MAIN),h.sha);assert.equal(f.ref(DATA),f.base)
  let n=0
  await assert.rejects(f.run(f.activation(h.sha,{write:true,readClient:async()=>++n===1?f.client(h.sha):{}})),/Client schema 2/)
  assert.equal(f.ref(DATA),f.base)
})
test('P05-T03 schema2, scope esatto, due registri in un commit atomico, no-op e rollback storico',async t=>{
  const f=await local(t),h=f.hierarchy(true)
  put(f.author,rootName+'/added.crd','{title: Nuovo sintetico}')
  put(f.author,h.scout.collections[0].root+'/added.crd','{title: Nuovo sintetico}')
  const source=f.commit('Due nuovi CRD sintetici')
  const r=await f.run(f.activation(h.sha,{write:true}))
  assert.equal(r.revision,2);assert.equal(r.registered,2)
  assert.equal(txt(f.remote,'rev-parse',MAIN+'^'),source)
  assert.deepEqual(txt(f.remote,'diff-tree','--no-commit-id','--name-only','-r','-z',MAIN).split('\0').filter(Boolean).sort(),
    [rootName+'/song-ids.json',h.scout.collections[0].root+'/song-ids.json'].sort())
  const {m,s}=await f.snapshot()
  assert.equal(m.schemaVersion,2);assert.deepEqual(s.collections.map(c=>c.collectionId),h.ids)
  assert.equal(s.packages.length,2);assert.ok(!JSON.stringify(s).includes('SENTINEL_PRIVATE'))
  assert.ok(!JSON.stringify(s).includes(rootName));assert.ok(s.collections[0].catalog.some(c=>c.id===track))
  assert.throws(()=>readManifest(JSON.stringify(m)),/schema/i)
  assert.equal((await f.run({write:true})).status,'unchanged')
  const old=git(f.remote,'show',DATA+':snapshots/2/repertoire.json')
  const rb=await f.run({operation:'rollback',historicalSha:f.historical,write:true})
  assert.equal(rb.revision,3);const back=await f.snapshot()
  assert.equal(back.m.schemaVersion,2);assert.equal(back.s.collections.length,1)
  assert.equal(back.s.collections[0].packageId,pal.packageId)
  assert.equal(back.s.collections[0].sources['songs/one.crd'],raw)
  assert.deepEqual(git(f.remote,'show',DATA+':snapshots/2/repertoire.json'),old)
  const restored=await f.run({write:true});assert.equal(restored.revision,4)
  assert.deepEqual((await f.snapshot()).s.collections,s.collections)
  await assert.rejects(f.run(f.activation(h.sha,{write:true})),/già attivo/)
})
test('P05-T04 rigetto scope mancante, registri fuori scope e radici sovrapposte',async t=>{
  const f=await local(t),h=f.hierarchy(false)
  const r=await f.run(f.activation(h.sha,{write:true}));assert.equal(r.revision,2)
  assert.deepEqual((await f.snapshot()).s.collections.map(c=>c.collectionId),[officialCollection])
  fs.rmSync(path.join(f.author,'repertoire-scope.json'));f.commit('scope removed')
  await assert.rejects(f.run({write:true}),/Scope gerarchico esplicito/)
  json(f.author,'repertoire-scope.json',{version:1,collections:[officialCollection,extraId]})
  // Scope explicitly includes a collection containing a non-CRD: fail closed.
  f.commit('forbidden input');await assert.rejects(f.run({write:true}),/File sorgente non ammesso/)
  json(f.author,'repertoire-scope.json',{version:1,collections:[officialCollection]})
  const config=get(f.author,'collections.json')
  config[1].root=rootName+'/child';json(f.author,'collections.json',config)
  f.commit('overlap');await assert.rejects(f.run({write:true}),/Radici sovrapposte/)
  assert.equal(f.ref(DATA),r.commit)
})
test('P05-T05 rifiuto atomico hook su schema2 e registrazione multipla',async t=>{
  if(process.platform==='win32'){t.skip('Hook POSIX');return}
  const f=await local(t),h=f.hierarchy(true)
  put(f.author,rootName+'/added.crd','Nuovo sintetico')
  put(f.author,h.scout.collections[1].root+'/added.crd','Nuovo sintetico')
  const source=f.commit('Due nuovi CRD')
  fs.writeFileSync(path.join(f.remote,'hooks','pre-receive'),'#!/bin/sh\nwhile read old new ref; do [ "$ref" != refs/heads/repertoire-data ] || exit 1; done\n',{mode:0o755})
  await assert.rejects(f.run(f.activation(h.sha,{write:true})))
  assert.equal(f.ref(MAIN),source);assert.equal(f.ref(DATA),f.base)
})
test('P05-T06 fallback schema1 compatibile; schema2 rifiutato dal packaging v0.7 e scope ufficiale',async t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'accordi-p05-package-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  const config=fixture(dir,'official');config.version='v0.8.0';json(dir,'release-config.json',config)
  const first=await readReleaseInput(dir)
  assert.equal(first.input.packageRepertoire,true)
  const old=get(dir,'snapshots/1/repertoire.json')
  assert.equal(first.input.repertoireInitialText,fs.readFileSync(path.join(dir,'snapshots/1/repertoire.json'),'utf8'))
  const update=async(snapshot)=>{
    const {manifest,bytes}=await encodeRepertoireV2(snapshot,1,snapshot.collections.map(c=>c.collectionId))
    put(dir,manifest.snapshot.path,bytes);json(dir,'manifest.json',manifest);config.snapshotSha256=manifest.snapshot.sha256
    json(dir,'release-config.json',config);return {manifest,bytes}
  }
  const v2={...old,schemaVersion:2,repertoireRevision:2,packages:[{packageId:pal.packageId,label:pal.label}],collections:old.collections.map(c=>({packageId:pal.packageId,...c}))}
  const encoded=await update(v2)
  const next=await readReleaseInput(dir)
  assert.equal(next.input.repertoireInitialText,Buffer.from(encoded.bytes).toString())
  assert.deepEqual(next.input.repertoireInitialManifest,encoded.manifest)
  assert.deepEqual(next.input.collections,old.collections)
  config.version='v0.7.2';json(dir,'release-config.json',config)
  await assert.rejects(readReleaseInput(dir),/Client non compatibile/)
  config.version='v0.8.0'
  await update({...v2,collections:[...v2.collections,{...v2.collections[0],collectionId:extraId}]})
  await assert.rejects(readReleaseInput(dir),/Raccolta non ammessa/)
  assert.ok(applicationFiles.includes('repertoire-scope.json')&&applicationFiles.includes('repertoire-session-v2.ts'))
  assert.ok(applicationFiles.every(n=>!n.startsWith('songs/')&&!n.endsWith('.crd')&&!['packages.json','collections.json','song-ids.json'].includes(n)))
})
