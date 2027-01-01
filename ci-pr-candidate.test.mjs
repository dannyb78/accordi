import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {git,scope,mergeCheck,current,remoteCandidate,prepare} from './ci-pr-candidate.mjs'
import {steps,protectedPaths,runRegression} from './ci-regression.mjs'
function setup(t){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'accordi-ci-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  const root=path.join(dir,'app'),bare=path.join(dir,'remote')
  fs.mkdirSync(root);fs.mkdirSync(bare)
  git(root,'init','-b','main');git(bare,'init','--bare')
  git(root,'config','user.name','CI');git(root,'config','user.email','ci@example.invalid')
  git(root,'remote','add','origin',bare)
  const write=(p,s)=>{fs.mkdirSync(path.dirname(path.join(root,p)),{recursive:true});fs.writeFileSync(path.join(root,p),s)}
  const commit=()=>{git(root,'add','-A');git(root,'commit','-m','fixture');return git(root,'rev-parse','HEAD')}
  write('main.ts','base');write('docs/a.md','base');const base=commit()
  git(root,'branch','feature');git(root,'push','origin','main')
  git(root,'checkout','feature')
  return {root,base,write,commit}
}
test('D32 docs root e annidati esclusi, PR mista inclusa',t=>{
  const {root,base,write,commit}=setup(t);write('docs/a.md','change');write('docs/a/b.md','new')
  assert.equal(scope(root,base,commit()),false)
  write('main.ts','change');assert.equal(scope(root,base,commit()),true)
})
test('D32 rinomina dal codice verso docs e cambio non Markdown',t=>{
  const {root,base,write,commit}=setup(t);git(root,'mv','main.ts','docs/main.md')
  assert.equal(scope(root,base,commit()),true)
})
test('D32 confronto vuoto o non disponibile prudenziale',t=>{
  const {root,base}=setup(t);assert.equal(scope(root,base,base),true);assert.equal(scope(root,base,'0'.repeat(40)),true)
})
test('D32 nomi anomali e file docs non Markdown inclusi',t=>{
  const {root,base,write,commit}=setup(t);write('docs/a.txt','change');assert.equal(scope(root,base,commit()),true)
})
test('merge candidato verificato e cambi main/head/merge respinti',t=>{
  const {root,base,write,commit}=setup(t);write('main.ts','feature');const head=commit()
  git(root,'checkout','main');git(root,'merge','--no-ff','feature','-m','merge');const merge=git(root,'rev-parse','HEAD')
  git(root,'push','origin',head+':refs/pull/42/head',merge+':refs/pull/42/merge')
  const c={pr:'42',base,head,merge}
  assert.deepEqual(remoteCandidate(root,'42'),c);current(root,c)
  assert.throws(()=>mergeCheck(root,{...c,head:base}))
  git(root,'push','--force','origin',base+':refs/pull/42/head');assert.throws(()=>current(root,c),/cambiato/)
  git(root,'push','origin',head+':refs/pull/42/head');current(root,c)
  git(root,'push','--force','origin',head+':refs/pull/42/merge');assert.throws(()=>current(root,c),/cambiato/)
  git(root,'push','origin',merge+':refs/pull/42/merge');current(root,c)
  git(root,'push','origin',merge+':refs/heads/main');assert.throws(()=>current(root,c),/cambiato/)
  assert.throws(()=>remoteCandidate(root,'42;echo x'))
})
test('dispatch senza PR prova solo checkout scelto',t=>{
  const {root,base,write,commit}=setup(t);current(root,{pr:null,merge:base})
  write('main.ts','next');commit();assert.throws(()=>current(root,{pr:null,merge:base}))
})
test('sequenza condivisa conserva gruppi I04/I05 e dati protetti',()=>{
  const text=steps.map(s=>s.join(' ')).join('\n')
  for(const s of ['npm test','npm run test:web','npm run test:repertoire-sync','repertoire-store.test.mjs','repertoire-recovery.test.mjs','multi-web.test.mjs','playlist-ui.test.mjs','playlist-pwa.test.mjs','shared-data-pwa.test.mjs','npm run test:release','repertoire-publish.test.mjs','repertoire-pipeline.test.mjs','repertoire-p05.test.mjs','archive-registry.test.mjs','release-pages-input.test.mjs','release-update-cleanup.test.mjs','release_pages_site_test','release-package.integration.mjs @archive --browser'])assert.ok(text.includes(s),s)
  assert.deepEqual(protectedPaths,['songs/','song-ids.json','collections.json','packages.json','repertoire-scope.json','playlists.json','preferences.json'])
})

test('regressione rifiuta archivio non autorizzato prima di eseguire comandi',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'accordi-ci-archive-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  const file=path.join(dir,'archive.tar.gz');fs.writeFileSync(file,'fixture falsa')
  assert.throws(()=>runRegression(file),/Archivio upstream/)
})

test('D45 evento con base storica accetta solo il merge remoto corrente',t=>{
  const {root,base,write,commit}=setup(t)
  write('main.ts','feature');const head=commit()
  git(root,'checkout','main');write('docs/a.md','main avanzato');const next=commit()
  git(root,'push','origin','main')
  git(root,'merge','--no-ff','feature','-m','merge');const merge=git(root,'rev-parse','HEAD')
  git(root,'push','origin',head+':refs/pull/42/head',merge+':refs/pull/42/merge')
  const event={number:42,pull_request:{base:{ref:'main',sha:base},head:{sha:head}}}
  const expected={pr:'42',base:next,head,merge,run:true}
  assert.deepEqual(prepare(root,event,'',merge),expected)
  assert.deepEqual(prepare(root,{...event,pull_request:{...event.pull_request,base:{ref:'main',sha:next}}},'',merge),expected)
  assert.throws(()=>prepare(root,{...event,pull_request:{...event.pull_request,head:{sha:base}}},'',merge),/Head o merge/)
  assert.throws(()=>prepare(root,event,'',head),/Head o merge/)
  git(root,'checkout','--detach',head)
  assert.throws(()=>prepare(root,event,'',merge),/Checkout/)
  git(root,'checkout','--detach',merge)
  git(root,'push','origin',merge+':refs/heads/main')
  assert.throws(()=>prepare(root,event,'',merge),/Genitori/)
  assert.throws(()=>current(root,expected),/cambiato/)
})
