// I05.6: end-to-end candidate exercise on an isolated local bare Git remote.
// Synthetic songs only; no real remote, no deploy, no external browser network.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {applicationFiles} from './build-release.mjs'
import {sha256,readReleaseInput} from './release-input.mjs'
import {runPipeline} from './repertoire-pipeline.mjs'
import {describeSelection,preparePagesInput,verifyPagesInput} from './release-pages-input.mjs'

const source=path.dirname(fileURLToPath(import.meta.url))
const arg=process.argv[2],preflight=arg==='--prepare-only'
assert.equal(process.argv.length,3,'Uso: node release-candidate.integration.mjs ARCHIVIO_UPSTREAM | --prepare-only')
const archive=preflight?null:path.resolve(arg)
if(archive)assert.equal(sha256(fs.readFileSync(archive)),'560ecde4ed65dc922123055f5d5a9919df3ee3fdb38b0ba40b87c51ba70da157')
const python=process.env.PYTHON || (process.platform==='win32'?'python':'python3')
const git=(cwd,...args)=>execFileSync('git',args,{cwd,stdio:['ignore','pipe','pipe'],maxBuffer:32*1024*1024})
const txt=(cwd,...args)=>git(cwd,...args).toString().trim()
const head=txt(source,'rev-parse','HEAD')
assert.equal(txt(source,'status','--porcelain','--untracked-files=no'),'','Checkout sorgente modificato')
const names=[...new Set([...applicationFiles,'repertoire-pipeline.mjs','repertoire-publish.mjs','build-repertoire.mjs','catalog.mjs','collections.mjs','archive-registry.mjs','release-pages-input.mjs','release-pages-browser.mjs','verify-pages-site.py'])]
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'accordi-i056-'))
const remote=path.join(temp,'remote'),app=path.join(temp,'app'),output=path.join(temp,'input')
const MAIN='refs/heads/main',DATA='refs/heads/repertoire-data'
const put=(name,data)=>{const target=path.join(app,name);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,data)}
const commit=msg=>{git(app,'add','-A');git(app,'commit','-qm',msg);return txt(app,'rev-parse','HEAD')}
const localRef=ref=>txt(remote,'rev-parse',ref)
try {
  git(temp,'init','--bare','-q','-b','main',remote)
  git(temp,'clone','-q',remote,app)
  git(app,'config','user.name','Local I056');git(app,'config','user.email','fixture@example.invalid');git(app,'config','core.autocrlf','false')
  for(const name of names)put(name,git(source,'show',head+':'+name))
  put('.gitignore','node_modules/\ndist/\ndist-web/\n__pycache__/\n')
  put('collections.json',JSON.stringify([{collectionId:'e30de93f-54af-498e-9038-b7e550426937',root:'.',label:'Fixture I05.6'}]))
  put('songs/probe.crd','{title: Controllo I05.6}\n[C]Synthetic\n')
  put('song-ids.json',JSON.stringify([['12345678-0000-0000-0000-000000000001','songs/probe.crd']]))
  put('playlists.json','{"version":1,"playlists":[]}\n')
  put('preferences.json','{"version":1,"preferences":[]}\n')
  const first=commit('Synthetic candidate from '+head);git(app,'push','origin',MAIN)
  assert.equal(fs.realpathSync(txt(app,'remote','get-url','origin')),fs.realpathSync(remote))
  const run=options=>runPipeline({root:app,appSha:txt(app,'rev-parse','HEAD'),...options})
  const dry=await run({operation:'bootstrap'});assert.equal(dry.status,'validated')
  assert.throws(()=>localRef(DATA))
  const initial=await run({operation:'bootstrap',write:true});assert.equal(initial.revision,1)
  const data1=localRef(DATA)
  const old=git(remote,'show',DATA+':snapshots/1/repertoire.json')
  put('preferences.json','{"version":1,"preferences":[]}\n\n')
  commit('Only shared data');git(app,'push','origin',MAIN)
  assert.equal((await run({write:true})).status,'unchanged');assert.equal(localRef(DATA),data1)
  const stale=describeSelection(app,'0.7.0-i056')
  put('songs/new.crd','{title: New synthetic}\n[G]Synthetic\n')
  commit('New synthetic song');git(app,'push','origin',MAIN)
  const update=await run({write:true});assert.equal(update.registered,1);assert.equal(update.revision,2)
  git(app,'pull','--ff-only','origin','main')
  const currentMain=localRef(MAIN)
  assert.equal(JSON.parse(fs.readFileSync(path.join(app,'song-ids.json'))).length,2)
  await assert.rejects(preparePagesInput({root:app,selection:stale,buildId:'i056-stale',output}),/diverso/)
  const recovery=await run({operation:'rollback',historicalSha:first,write:true})
  assert.equal(recovery.revision,3);assert.equal(localRef(MAIN),currentMain)
  assert.deepEqual(git(remote,'show',DATA+':snapshots/1/repertoire.json'),old)
  const selection=describeSelection(app,'0.7.0-i056')
  const buildId='i056-'+head.slice(0,12)
  await preparePagesInput({root:app,selection,buildId,output})
  const {manifest,input}=await readReleaseInput(output)
  assert.equal(manifest.repertoireRevision,3);assert.equal(input.collections[0].catalog.length,1)
  assert.equal(selection.sharedCommit,currentMain)
  await verifyPagesInput({root:app,selection,buildId,output})
  console.log('I056 PREFLIGHT OK: repository locale, dry-run, bootstrap, JSON no-op, UUID atomico, rollback 3, input verificato; source '+head)
  if(!preflight){
    fs.symlinkSync(path.join(source,'node_modules'),path.join(app,'node_modules'),'junction')
    const exec=(cmd,args)=>execFileSync(cmd,args,{cwd:app,stdio:'inherit',env:{...process.env,PYTHONDONTWRITEBYTECODE:'1'}})
    exec(python,['prepare-official.py',output,archive])
    exec(process.execPath,['release-pages-browser.mjs',output])
    exec(python,['verify-pages-site.py','dist/site',output,archive])
    await verifyPagesInput({root:app,selection,buildId,output})
    console.log('I056 PACKAGE OK: esatto artefatto dist/site, browser e verifica finale; nessun upload')
  }
  assert.equal(txt(app,'status','--porcelain','--untracked-files=no'),'')
  assert.equal(txt(source,'rev-parse','HEAD'),head)
  assert.equal(txt(source,'status','--porcelain','--untracked-files=no'),'')
}finally{
  fs.rmSync(temp,{recursive:true,force:true,maxRetries:5,retryDelay:200})
}
