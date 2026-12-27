import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { preparePagesInput, verifyPagesInput, checkCurrent, readSelection, describeSelection } from './release-pages-input.mjs'
import { readReleaseInput, sha256 } from './release-input.mjs'

const id='e30de93f-54af-498e-9038-b7e550426937'
const git=(cwd,...args)=>execFileSync('git',args,{cwd,stdio:['ignore','pipe','pipe']}).toString().trim()
function ident(dir){git(dir,'config','user.name','Local fixture');git(dir,'config','user.email','fixture@example.invalid');git(dir,'config','core.autocrlf','false')}
function put(dir,name,bytes){const p=path.join(dir,name);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,bytes)}
function commit(dir,message){git(dir,'add','-A');git(dir,'commit','-qm',message);return git(dir,'rev-parse','HEAD')}
function fixture(t,collectionId=id){
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'accordi-pages-selection-'))
  t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}))
  const remote=path.join(tmp,'remote'),root=path.join(tmp,'root'),data=path.join(tmp,'data')
  git(tmp,'init','--bare','-q','-b','main',remote)
  git(tmp,'clone','-q',remote,root);ident(root)
  const p='{"version":1,"playlists":[]}\n',q='{"version":1,"preferences":[]}\n'
  put(root,'playlists.json',p);put(root,'preferences.json',q);put(root,'app.txt','fixture')
  const sharedCommit=commit(root,'First'),sourceRevision=sharedCommit
  put(root,'app.txt','new code fixture');const appRevision=commit(root,'App')
  git(root,'push','origin','main')
  fs.mkdirSync(data);git(data,'init','-q','-b','repertoire-data');ident(data)
  const song={id:'12345678-0000-0000-0000-000000000001',path:'songs/probe.crd',title:'Fixture'}
  const bytes=Buffer.from(JSON.stringify({schemaVersion:1,repertoireRevision:1,sourceRevision,
    collections:[{collectionId,label:'Fixture',catalog:[song],sources:{[song.path]:'{title: Fixture}\n[C]Synthetic'}}]}))
  const manifest={schemaVersion:1,repertoireRevision:1,sourceRevision,snapshot:{path:'snapshots/1/repertoire.json',sha256:sha256(bytes),bytes:bytes.length}}
  put(data,'manifest.json',JSON.stringify(manifest));put(data,manifest.snapshot.path,bytes)
  const dataCommit=commit(data,'Data');git(data,'push',remote,'HEAD:refs/heads/repertoire-data')
  const selection={version:'0.7.0',appRevision,dataCommit,sharedCommit,sourceRevision,snapshotSha256:manifest.snapshot.sha256,playlistsSha256:sha256(p),preferencesSha256:sha256(q)}
  const output=path.join(tmp,'input'),buildId='official-1-1'
  return {tmp,remote,root,data,selection,buildId,output,manifest,
    prepare:(over={})=>preparePagesInput({root,selection,buildId,output,...over}),
    verify:(over={})=>verifyPagesInput({root,selection,buildId,output,...over})}
}
test('PSEL01 exact approved Git input, fixed provenance, shared historical commit with identical bytes',async t=>{
  const f=fixture(t),r=await f.prepare()
  assert.equal(r.revision,1);const {config}=await readReleaseInput(f.output)
  assert.equal(config.mode,'official');assert.equal(config.repertoireBaseUrl,'https://raw.githubusercontent.com/dannyb78/accordi/repertoire-data/')
  assert.equal(config.appRevision,f.selection.appRevision);assert.equal(config.sourceRevision,f.selection.sourceRevision)
  assert.equal(config.buildId,f.buildId)
  assert.deepEqual(await f.verify(),config)
  assert.equal(git(f.root,'status','--porcelain'),'')
  assert.equal(git(f.remote,'rev-parse','main'),f.selection.appRevision)
})
test('PSEL02 unknown selection properties, invalid SHA or version refused',t=>{
  const f=fixture(t)
  for(const s of [{...f.selection,token:'not-allowed'},{...f.selection,appRevision:'wrong'},{...f.selection,version:'../invalid'}])assert.throws(()=>readSelection(s))
})
test('PSEL03 current main and data heads must equal explicit selection',async t=>{
  const f=fixture(t)
  await assert.rejects(f.prepare({selection:{...f.selection,dataCommit:'a'.repeat(40)}}),/diverso dalla selezione/)
  put(f.root,'app.txt','changed');commit(f.root,'Advance');git(f.root,'push','origin','main')
  await assert.rejects(f.prepare(),/Candidato/)
})
test('PSEL04 wrong snapshot digest or source SHA refused; no output',async t=>{
  const f=fixture(t)
  await assert.rejects(f.prepare({selection:{...f.selection,snapshotSha256:'a'.repeat(64)}}),/Manifest diverso/)
  await assert.rejects(f.prepare({selection:{...f.selection,sourceRevision:f.selection.appRevision}}),/Manifest diverso/)
  assert.ok(!fs.existsSync(f.output))
})
test('PSEL05 unauthorized collection, wrong shared digest refused',async t=>{
  const f=fixture(t,'12345678-0000-0000-0000-000000000002')
  await assert.rejects(f.prepare(),/Raccolta non ammessa/)
  await assert.rejects(f.prepare({selection:{...f.selection,playlistsSha256:'a'.repeat(64)}}),/Dati condivisi diversi/)
})
test('PSEL06 stale shared fallback rejected even if approved old hash matches',async t=>{
  const f=fixture(t)
  put(f.root,'preferences.json','{"version":1,"preferences":[]}\n\n')
  const appRevision=commit(f.root,'New shared bytes');git(f.root,'push','origin','main')
  await assert.rejects(f.prepare({selection:{...f.selection,appRevision}}),/obsoleto/)
})
test('PSEL07 modified local checkout, output inside repo and existing output refused',async t=>{
  const f=fixture(t)
  put(f.root,'app.txt','dirty');await assert.rejects(f.prepare(),/modificato/)
  git(f.root,'checkout','--','app.txt')
  await assert.rejects(f.prepare({output:path.join(f.root,'output')}),/interna/)
  fs.mkdirSync(f.output);await assert.rejects(f.prepare(),/esistente/)
})
test('PSEL08 verify rejects input tampering and changed identity after successful selection',async t=>{
  const f=fixture(t);await f.prepare()
  const file=path.join(f.output,'release-config.json')
  const config=JSON.parse(fs.readFileSync(file,'utf8'));put(f.output,'release-config.json',JSON.stringify({...config,version:'0.8.0'}))
  await assert.rejects(f.verify(),/Configurazione non corrispondente/)
  put(f.output,'release-config.json',JSON.stringify(config))
  await assert.rejects(f.verify({buildId:'official-1-2'}),/Configurazione non corrispondente/)
  put(f.output,'manifest.json',JSON.stringify(f.manifest)+'\n')
  await assert.rejects(f.verify(),/Byte input/)
})
test('PSEL09 remote data advances after build, recheck blocks upload',async t=>{
  const f=fixture(t);await f.prepare()
  put(f.data,'note.txt','new commit');commit(f.data,'Advance');git(f.data,'push',f.remote,'HEAD:refs/heads/repertoire-data')
  assert.throws(()=>checkCurrent(f.root,f.selection),/diverso dalla selezione/)
  await assert.rejects(f.verify(),/diverso dalla selezione/)
})

test('PSEL10 read-only proposed selection uses current shared data, explicit subsequent approval',async t=>{
  const f=fixture(t),s=describeSelection(f.root,f.selection.version)
  assert.deepEqual(s,{...f.selection,sharedCommit:f.selection.appRevision})
  await f.prepare({selection:s})
})
