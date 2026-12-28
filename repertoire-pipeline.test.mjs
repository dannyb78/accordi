import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { runPipeline } from './repertoire-pipeline.mjs'
import { readManifest, verifySnapshot } from './repertoire.ts'

const id='e30de93f-54af-498e-9038-b7e550426937'
const song='67d37709-9cf9-4c7b-8a48-27890ac3da36'
const MAIN='refs/heads/main', DATA='refs/heads/repertoire-data'
const exec=(cwd,...args)=>execFileSync('git',args,{cwd,stdio:['ignore','pipe','pipe']})
const git=(cwd,...args)=>exec(cwd,...args).toString().trim()
const put=(dir,name,bytes)=>fs.writeFileSync(path.join(dir,name),bytes)
// Fixture clones must disable conversion before their first checkout; production checks exact bytes.
function identity(dir) {
  git(dir,'config','user.name','Local fixture')
  git(dir,'config','user.email','fixture@example.invalid')
}
function commit(dir,message) {
  git(dir,'add','-A');git(dir,'commit','-qm',message);return git(dir,'rev-parse','HEAD')
}
function fixture(t) {
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'accordi-pipeline-test-'))
  t.after(()=>fs.rmSync(temp,{recursive:true,force:true}))
  const remote=path.join(temp,'remote'), author=path.join(temp,'author'), runner=path.join(temp,'runner')
  git(temp,'init','--bare','-q','-b','main',remote)
  git(temp,'clone','-q','--config','core.autocrlf=false',remote,author);identity(author)
  fs.mkdirSync(path.join(author,'songs'))
  put(author,'collections.json',JSON.stringify([{collectionId:id,label:'Fixture',root:'.'}]))
  put(author,'song-ids.json',JSON.stringify([[song,'songs/one.crd']]))
  put(author,'songs/one.crd','{title: One}\n[C]Synthetic\n')
  const s1=commit(author,'First');git(author,'push','origin',MAIN)
  git(temp,'clone','-q','--config','core.autocrlf=false',remote,runner);identity(runner)
  const ref=name=>{try{return git(remote,'rev-parse','--verify',name)}catch{return null}}
  const syncAuthor=()=>git(author,'pull','--ff-only','origin','main')
  const edit=(name,bytes)=>{syncAuthor();put(author,name,bytes);const sha=commit(author,'Edit '+name);git(author,'push','origin',MAIN);return sha}
  const run=options=>runPipeline({root:runner,...options})
  async function snapshot(){
    const m=readManifest(git(remote,'show',DATA+':manifest.json'))
    return {m,s:await verifySnapshot(exec(remote,'show',DATA+':'+m.snapshot.path),m)}
  }
  return {temp,remote,author,runner,s1,ref,edit,run,snapshot}
}
test('PIPE01 dry-run bootstrap never writes remote; explicit bootstrap required',async t=>{
  const f=fixture(t)
  await assert.rejects(f.run({operation:'sync',write:true}),/bootstrap esplicito/)
  const r=await f.run({operation:'bootstrap'})
  assert.equal(r.status,'validated');assert.equal(r.revision,1)
  assert.equal(f.ref(MAIN),f.s1);assert.equal(f.ref(DATA),null)
  assert.equal(git(f.runner,'status','--porcelain'),'')
  assert.equal(git(f.runner,'worktree','list','--porcelain').split('worktree ').length,2)
})
test('PIPE02 actual local bootstrap and no-op after docs commit; no new revision',async t=>{
  const f=fixture(t)
  const r=await f.run({operation:'bootstrap',write:true})
  assert.equal(r.status,'published');assert.equal(f.ref(DATA),r.commit)
  assert.equal(f.ref(MAIN),f.s1)
  const {m,s}=await f.snapshot();assert.equal(m.repertoireRevision,1);assert.equal(s.collections[0].catalog[0].id,song)
  f.edit('README.md','Fixture docs')
  const same=await f.run({write:true})
  assert.equal(same.status,'unchanged');assert.equal(f.ref(DATA),r.commit)
  await assert.rejects(f.run({operation:'bootstrap',write:true}),/già presente/)
})
test('PIPE03 register missing UUID and publish both refs in one atomic push',async t=>{
  const f=fixture(t);await f.run({operation:'bootstrap',write:true})
  const original=exec(f.remote,'show',DATA+':snapshots/1/repertoire.json')
  const added=f.edit('songs/two.crd','{title: Two}\n[G]Synthetic')
  const r=await f.run({write:true})
  assert.equal(r.registered,1);assert.equal(r.revision,2)
  assert.notEqual(f.ref(MAIN),added);assert.equal(git(f.remote,'rev-parse',MAIN+'^'),added)
  assert.equal(git(f.remote,'diff-tree','--no-commit-id','--name-only','-r',MAIN),'song-ids.json')
  const {m,s}=await f.snapshot();assert.equal(m.sourceRevision,f.ref(MAIN))
  assert.equal(s.collections[0].catalog.length,2)
  assert.deepEqual(exec(f.remote,'show',DATA+':snapshots/1/repertoire.json'),original)
})
test('PIPE04 receiving hook rejects data: neither registry nor data ref changes',async t=>{
  if(process.platform==='win32') { t.skip('Hook POSIX: collaudo su runner Linux');return }
  const f=fixture(t);await f.run({operation:'bootstrap',write:true})
  const before=f.ref(DATA),main=f.edit('songs/two.crd','Synthetic')
  const hook=path.join(f.remote,'hooks','pre-receive')
  fs.writeFileSync(hook,'#!/bin/sh\nwhile read old new ref; do\n  [ "$ref" != refs/heads/repertoire-data ] || exit 1\ndone\nexit 0\n',{mode:0o755})
  await assert.rejects(f.run({write:true}))
  assert.equal(f.ref(MAIN),main);assert.equal(f.ref(DATA),before)
})
test('PIPE05 concurrent main advance before push triggers full retry, latest source wins',async t=>{
  const f=fixture(t);await f.run({operation:'bootstrap',write:true})
  f.edit('songs/one.crd','{title: Changed}\n[C]Synthetic')
  let calls=0
  const r=await f.run({write:true,beforePush:()=>{if(++calls===1) f.edit('songs/one.crd','{title: Newest}\n[F]Synthetic')}})
  assert.equal(calls,2);assert.equal(r.revision,2)
  assert.equal((await f.snapshot()).s.collections[0].catalog[0].title,'Newest')
})
test('PIPE06 concurrent data advance: retry does not restage identical content',async t=>{
  const f=fixture(t);await f.run({operation:'bootstrap',write:true})
  f.edit('songs/one.crd','{title: Changed}\n[C]Synthetic')
  const peer=path.join(f.temp,'peer');git(f.temp,'clone','-q','--config','core.autocrlf=false',f.remote,peer);identity(peer)
  let calls=0
  const r=await f.run({write:true,beforePush:async()=>{if(++calls===1) await runPipeline({root:peer,write:true})}})
  assert.equal(r.status,'unchanged');assert.equal(calls,1)
  assert.equal((await f.snapshot()).m.repertoireRevision,2)
})
test('PIPE07 historical rollback new revision preserves main and archive; no implicit bootstrap',async t=>{
  const f=fixture(t);await f.run({operation:'bootstrap',write:true})
  const main=f.edit('songs/one.crd','{title: Two}\n[G]Synthetic')
  await f.run({write:true})
  const r=await f.run({operation:'rollback',historicalSha:f.s1,write:true})
  assert.equal(r.revision,3);assert.equal(f.ref(MAIN),main)
  const {m,s}=await f.snapshot();assert.equal(m.sourceRevision,f.s1)
  assert.equal(s.collections[0].catalog[0].title,'One')
  await assert.rejects(f.run({operation:'rollback',historicalSha:'a'.repeat(40),write:true}))
  assert.equal(f.ref(DATA),r.commit)
})
test('PIPE08 refusal of outdated generator code and malformed dispatch',async t=>{
  const f=fixture(t);await f.run({operation:'bootstrap',write:true})
  f.edit('repertoire-publish.mjs','different app code')
  const before=f.ref(DATA)
  await assert.rejects(f.run({appSha:f.s1,write:true}))
  await assert.rejects(f.run({operation:'sync',historicalSha:f.s1,write:true}),/storico/)
  assert.equal(f.ref(DATA),before)
})
test('PIPE09 retry exhaustion leaves data unchanged; failure not mistaken for success',async t=>{
  const f=fixture(t);await f.run({operation:'bootstrap',write:true})
  const before=f.ref(DATA)
  f.edit('songs/one.crd','{title: Two}\n[C]Synthetic')
  let calls=0
  await assert.rejects(f.run({write:true,beforePush:()=>f.edit('README.md','change '+ ++calls)}),/avanzati/)
  assert.equal(calls,3);assert.equal(f.ref(DATA),before)
})
test('PIPE10 rollback is not undone by a queued automatic event; next archive push resumes sync',async t=>{
  const f=fixture(t);await f.run({operation:'bootstrap',write:true})
  const oldEvent=f.edit('songs/one.crd','{title: Two}\n[G]Synthetic')
  await f.run({write:true,automatic:true,appSha:oldEvent})
  const rollback=await f.run({operation:'rollback',historicalSha:f.s1,write:true})
  const stale=await f.run({write:true,automatic:true,appSha:oldEvent})
  assert.equal(stale.status,'covered-by-rollback');assert.equal(f.ref(DATA),rollback.commit)
  const next=f.edit('songs/one.crd','{title: Three}\n[D]Synthetic')
  const r=await f.run({write:true,automatic:true,appSha:next})
  assert.equal(r.revision,4);assert.equal((await f.snapshot()).s.collections[0].catalog[0].title,'Three')
})
