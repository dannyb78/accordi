import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {checkRecovery} from './release-recovery-check.mjs'
function fixture(t){
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'accordi-recovery-'))
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
  const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim()
  git('init','-b','main');git('config','user.name','Recovery');git('config','user.email','recovery@example.invalid')
  const write=(name,value)=>{const file=path.join(root,name);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,value)}
  const commit=()=>{git('add','-A');git('commit','-m','synthetic');return git('rev-parse','HEAD')}
  write('main.ts','old');write('music.ts','first');write('songs/a.crd','synthetic');write('song-ids.json','[]');write('collections.json','[]');write('playlists.json','{}');write('preferences.json','{}')
  write('.github/workflows/preview.yml','old workflow');write('.github/workflows/official.yml','official')
  const good=commit()
  write('main.ts','broken');write('music.ts','second');write('songs/b.crd','new synthetic');write('song-ids.json','["new"]');write('playlists.json','{"changed":true}');write('preferences.json','{"changed":true}')
  const baseline=commit()
  const check=(candidate,approved=['main.ts'],mode='R2',from=good)=>checkRecovery({root,mode,baseline,good:from,candidate,approved})
  return {root,git,write,commit,check,good,baseline}
}
test('R2 recupera codice esatto con nuovi dati conservati e senza scritture Git',t=>{
  const {root,git,write,commit,check,baseline}=fixture(t);write('main.ts','old');const candidate=commit()
  assert.equal(check(candidate).restoreExactRuntime,true)
  for(const p of ['songs/b.crd','song-ids.json','collections.json','playlists.json','preferences.json'])assert.equal(git('show',candidate+':'+p),git('show',baseline+':'+p))
  assert.equal(git('rev-parse','HEAD'),candidate);assert.equal(git('status','--porcelain'),'')
  assert.equal(fs.readFileSync(path.join(root,'main.ts'),'utf8'),'old')
})
test('R2 rifiuta rollback dati anche se dichiarato e autorizzazione incompleta',t=>{
  const {write,commit,check}=fixture(t);write('main.ts','old');write('song-ids.json','[]');const candidate=commit()
  assert.throws(()=>check(candidate),/Differenze/);assert.throws(()=>check(candidate,['main.ts','song-ids.json']),/Percorsi/)
})
test('R2 rifiuta file non identico, lista spuria, workflow e ref incompleti',t=>{
  const {write,commit,check}=fixture(t);write('main.ts','another');const candidate=commit()
  assert.throws(()=>check(candidate),/non identico/);assert.throws(()=>check(candidate,['main.ts','music.ts']),/Differenze/)
  assert.throws(()=>check(candidate,['.github/workflows/official.yml']),/Percorsi/)
  assert.throws(()=>check(candidate,['main.ts'],'R2','abcd'),/SHA/)
})
test('R2 rifiuta candidato o sorgente storico divergente da main',t=>{
  const {git,write,commit,check,good,baseline}=fixture(t)
  git('checkout','--detach',good);write('main.ts','diverged');const other=commit()
  assert.throws(()=>check(other));git('checkout','--detach',baseline);write('main.ts','old');const candidate=commit()
  assert.throws(()=>check(candidate,['main.ts'],'R2',other))
})
test('R3 solo workflow Preview esplicito, non prova del suo contenuto',t=>{
  const {write,commit,check}=fixture(t);write('.github/workflows/preview.yml','manual temporary recovery');const candidate=commit()
  const result=check(candidate,['.github/workflows/preview.yml'],'R3')
  assert.equal(result.workflowReviewRequired,true);assert.equal(result.restoreExactRuntime,false)
  write('preferences.json','{}');const dirty=commit();assert.throws(()=>check(dirty,['.github/workflows/preview.yml'],'R3'),/Differenze/)
})
test('R2 respinge link e cambi tipo/modalità',t=>{
  const {root,commit,check}=fixture(t)
  if(process.platform==='win32'){t.skip('symlink POSIX');return}
  fs.unlinkSync(path.join(root,'main.ts'));fs.symlinkSync('music.ts',path.join(root,'main.ts'))
  assert.throws(()=>check(commit()),/File regolare/)
})

test('R3 ripristino dopo dismissione del solo workflow, con dati intatti',t=>{
  const {root,git,write,commit,good}=fixture(t)
  git('rm','.github/workflows/preview.yml')
  const baseline=commit()
  write('.github/workflows/preview.yml','manual recovery')
  const candidate=commit()
  assert.equal(checkRecovery({root,mode:'R3',baseline,good,candidate,approved:['.github/workflows/preview.yml']}).workflowReviewRequired,true)
})
