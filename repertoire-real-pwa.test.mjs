import { packageRuntimeFiles } from './repertoire-p04-files.mjs'
// I02.7b: private real-repertoire test. Run only on a local prepared archive.
// No application source changes, live GitHub API, LAN exposure or real profile.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {createServer} from 'node:http'
import {execFileSync} from 'node:child_process'
import {gzipSync} from 'node:zlib'
import {stripTypeScriptTypes} from 'node:module'
import {performance} from 'node:perf_hooks'
import {chromium} from 'playwright-core'
import {verifySnapshot,readManifest} from './repertoire.ts'

const repo=import.meta.dirname
assert.ok(process.argv.length===3||(process.argv.length===4&&process.argv[3]==='--pwa-only'),
  'Usage: node repertoire-real-pwa.test.mjs <PRIVATE_LOCAL_ROOT> [--pwa-only]')
const pwaOnly=process.argv[3]==='--pwa-only'
const prepared=fs.realpathSync(process.argv[2])
const rel=path.relative(repo,prepared)
assert.ok(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel),'Private archive must be outside repo')
const report=JSON.parse(fs.readFileSync(path.join(prepared,'report.json'),'utf8'))
const revisions=new Map()
for(let revision=1;revision<=5;revision++){
  const directory=path.join(prepared,'revision-'+revision)
  const manifest=readManifest(fs.readFileSync(path.join(directory,'manifest.json'),'utf8'))
  assert.equal(manifest.repertoireRevision,revision)
  const bytes=fs.readFileSync(path.join(directory,manifest.snapshot.path))
  const snapshot=await verifySnapshot(bytes,manifest)
  const gzip=gzipSync(bytes)
  revisions.set(revision,{manifest,bytes,snapshot,gzip})
}
const r=n=>revisions.get(n)
const base=r(1).snapshot.collections
assert.equal(base.length,4)
assert.equal(base.reduce((n,c)=>n+c.catalog.length,0),report.realSongs)
const stableCollection=base[0]
const stableSong=[...stableCollection.catalog].sort((a,b)=>stableCollection.sources[b.path].length-stableCollection.sources[a.path].length)[0]
const stable={collectionId:stableCollection.collectionId,songId:stableSong.id}
const control={collectionId:report.controlCollectionId,songId:report.controlId}
const getControl=n=>r(n).snapshot.collections.find(c=>c.collectionId===control.collectionId).catalog.find(s=>s.id===control.songId)
assert.ok(!getControl(1)&&getControl(2)&&getControl(3)&&getControl(4)&&!getControl(5))
const root=fs.mkdtempSync(path.join(prepared,'pwa-test-'))
const profile=path.join(root,'profile')
const build=path.join(root,'build')
fs.mkdirSync(build)
const mime={js:'text/javascript',html:'text/html',css:'text/css',png:'image/png',webmanifest:'application/manifest+json'}
const validator=stripTypeScriptTypes(fs.readFileSync(path.join(repo,'repertoire.ts'),'utf8'))
const store=stripTypeScriptTypes(fs.readFileSync(path.join(repo,'repertoire-store.ts'),'utf8')).replace(/(['"])\.\/repertoire\.ts\1/,'"./repertoire.js"')
assert.ok(store.includes('"./repertoire.js"'))
let server,ctx,browser,held,remote=1,mode='normal',snapshotHits=0,shellHits=0,denyShell=false
const errors=[]
const startup=[]
const http=[]
const type='application/json'
function sendSnapshot(req,res,fixture,fault='normal'){
  if(fault==='interrupt'){
    res.writeHead(200,{'Content-Type':type,'Content-Encoding':'gzip','Content-Length':fixture.gzip.length})
    res.write(fixture.gzip.subarray(0,Math.floor(fixture.gzip.length/2)),()=>setTimeout(()=>res.destroy(),10))
    return
  }
  let body=fixture.gzip
  if(fault==='corrupt'){
    const bad=Buffer.from(fixture.bytes);bad[0]^=1;body=gzipSync(bad)
  }
  res.writeHead(200,{'Content-Type':type,'Content-Encoding':'gzip','Content-Length':body.length,'Cache-Control':'no-store'})
  res.end(body)
}
const launch={executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true}
const options={viewport:{width:360,height:600},serviceWorkers:'allow'}
const round=x=>+x.toFixed(2)
try{
  server=createServer((req,res)=>{
    const pathname=new URL(req.url,'http://127.0.0.1').pathname
    res.setHeader('Cache-Control','no-store')
    if(pathname==='/benchmark/')return res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>Local benchmark</title>')
    if(pathname==='/benchmark/repertoire.js')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(validator)
    if(pathname==='/benchmark/store.js')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(store)
    const bench=/^\/benchmark\/data\/([1-5])$/.exec(pathname)
    if(bench)return sendSnapshot(req,res,r(Number(bench[1])))
    if(pathname==='/data/manifest.json')return res.writeHead(200,{'Content-Type':type}).end(JSON.stringify(r(remote).manifest))
    if(pathname==='/data/'+r(remote).manifest.snapshot.path){
      const fixture=r(remote),fault=mode
      snapshotHits++
      if(fault==='hold'){held=()=>sendSnapshot(req,res,fixture);return}
      return sendSnapshot(req,res,fixture,fault)
    }
    const name=pathname==='/'?'index.html':pathname.slice(1)
    if(name==='index.html'){shellHits++;if(denyShell)return res.writeHead(503,{'Content-Type':'text/plain'}).end('Local test shell intentionally unavailable')}
    if(!/^(assets\/)?[\w.-]+$/.test(name))return res.writeHead(404).end()
    const file=path.join(build,'dist-web',name)
    if(!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end()
    res.writeHead(200,{'Content-Type':mime[name.split('.').pop()]||'application/octet-stream'}).end(fs.readFileSync(file))
  })
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)})
  const url='http://127.0.0.1:'+server.address().port+'/'
  const preflight=await fetch(url+'benchmark/data/1',{cache:'no-store'})
  assert.equal(preflight.headers.get('content-encoding'),'gzip')
  assert.equal(Number(preflight.headers.get('content-length')),r(1).gzip.length)
  assert.ok(Buffer.from(await preflight.arrayBuffer()).equals(r(1).bytes),'HTTP decompression mismatch')
  console.log('HTTP preflight: decoded bytes identical, gzip payload',r(1).gzip.length)
  for(const name of ['web','metadata.ts','collections.ts','repertoire-loader.ts','repertoire.ts','repertoire-store.ts',
    'repertoire-sync.ts','repertoire-session.ts',...packageRuntimeFiles,'music.ts','main.ts','playlist-ui.ts','playlists.ts','preferences.ts',
    'playlist-store.ts','wake.ts','style.css','index.html','package.json','build-web.mjs'])
    fs.cpSync(path.join(repo,name),path.join(build,name),{recursive:true})
  fs.symlinkSync(path.join(repo,'node_modules'),path.join(build,'node_modules'),process.platform==='win32'?'junction':'dir')
  const playlist={version:1,playlists:[{id:'33333333-3333-4333-8333-333333333333',title:'Sequenza I02.7',songs:[stable,control]}]}
  const preferences={version:1,preferences:[{...stable,transpose:-2,scrollPxPerSecond:35},{...control,transpose:3,scrollPxPerSecond:40}]}
  fs.writeFileSync(path.join(build,'build-input.json'),JSON.stringify({collections:base,persistentRepertoire:true,
    repertoireBaseUrl:url+'data/',playlistSnapshot:JSON.stringify(playlist),preferenceSnapshot:JSON.stringify(preferences)}))
  execFileSync(process.execPath,[path.join(build,'build-web.mjs')],{cwd:build,env:{...process.env,
    REPERTOIRE_BUILD_INPUT:path.join(build,'build-input.json')},stdio:'inherit'})

  // Real browser, real bytes, native transactions, no application hook.
  // Separate ephemeral context: benchmark results cannot seed app storage.
  if(!pwaOnly){
  browser=await chromium.launch(launch)
  const bench=await browser.newPage()
  await bench.goto(url+'benchmark/')
  const manifests=[...revisions.values()].map(f=>f.manifest)
  const measured=await bench.evaluate(async manifests=>{
    const validator=await import('./repertoire.js'), store=await import('./store.js')
    const db=await store.openRepertoireDB()
    const results=[]
    const before=await navigator.storage.estimate()
    try{
      for(const m of manifests){
        const address=new URL('data/'+m.repertoireRevision,location.href).href
        const start=performance.now()
        const res=await fetch(address,{cache:'no-store'})
        const bytes=new Uint8Array(await res.arrayBuffer())
        const download=performance.now()-start
        let entry=performance.getEntriesByName(address).at(-1)
        for(let retry=0;!entry&&retry<20;retry++){await new Promise(r=>setTimeout(r,10));entry=performance.getEntriesByName(address).at(-1)}
        if(!res.ok||res.headers.get('content-encoding')!=='gzip'||!entry)throw Error('Missing compressed HTTP evidence')
        const v=performance.now();await validator.verifySnapshot(bytes,m);const validation=performance.now()-v
        const t=performance.now();const staged=await store.stageRepertoireSnapshot(db,m,bytes);const stage=performance.now()-t
        const a=performance.now();const activated=await store.activateRepertoireSnapshot(db,{revision:m.repertoireRevision,sha256:m.snapshot.sha256});const activation=performance.now()-a
        const s=performance.now();const selected=await store.readRepertoireStartup(db);const read=performance.now()-s
        results.push({revision:m.repertoireRevision,decoded:entry.decodedBodySize,encoded:entry.encodedBodySize,transfer:entry.transferSize,
          download,validation,stage,activation,read,staged,activated,selected:selected.selectedIdentity?.revision})
      }
      return {results,before,after:await navigator.storage.estimate(),persisted:await navigator.storage.persisted()}
    }finally{db.close()}
  },manifests)
  for(const x of measured.results){
    assert.equal(x.decoded,r(x.revision).bytes.length)
    assert.equal(x.encoded,r(x.revision).gzip.length)
    assert.equal(x.staged,'staged');assert.equal(x.activated,'activated');assert.equal(x.selected,x.revision)
    http.push(Object.fromEntries(Object.entries(x).map(([k,v])=>[k,typeof v==='number'?round(v):v])))
  }
  console.log('REAL01 HTTP/IDB',JSON.stringify(http))
  console.log('REAL02 quota osservata, nessuna richiesta persistenza',JSON.stringify({before:measured.before,after:measured.after,persisted:measured.persisted}))
  // Two independent connections in a fresh context compete using full-sized
  // revisions. No reset or mutation of the measured app profile.
  const racePage=await browser.newPage()
  await racePage.goto(url+'benchmark/')
  const race=await racePage.evaluate(async manifests=>{
    const store=await import('./store.js')
    const data=await Promise.all(manifests.map(async m=>({m,b:new Uint8Array(await (await fetch('data/'+m.repertoireRevision)).arrayBuffer())})))
    const a=await store.openRepertoireDB(),b=await store.openRepertoireDB()
    try{
      const identity=m=>({revision:m.repertoireRevision,sha256:m.snapshot.sha256})
      await store.stageRepertoireSnapshot(a,data[0].m,data[0].b)
      await store.activateRepertoireSnapshot(a,identity(data[0].m))
      const start=performance.now()
      const staged=await Promise.all([store.stageRepertoireSnapshot(a,data[1].m,data[1].b),store.stageRepertoireSnapshot(b,data[2].m,data[2].b)])
      const raceMs=performance.now()-start
      const old=await store.activateRepertoireSnapshot(a,identity(data[1].m))
      const latest=await store.activateRepertoireSnapshot(b,identity(data[2].m))
      const selected=await store.readRepertoireStartup(a)
      return {staged,raceMs,old,latest,active:selected.selectedIdentity?.revision,highWater:selected.highWater?.revision}
    }finally{a.close();b.close()}
  },manifests.slice(0,3))
  assert.ok(['staged','obsolete'].includes(race.staged[0]))
  assert.equal(race.staged[1],'staged');assert.equal(race.old,'superseded');assert.equal(race.latest,'activated')
  assert.equal(race.active,3);assert.equal(race.highWater,3)
  console.log('REAL02b full-size concurrent IDB transactions',JSON.stringify(race))
  await browser.close();browser=undefined
  }else console.log('REAL01–REAL02b not repeated (--pwa-only); previous candidate logs retained')

  // Dedicated persistent browser profile; no real user profile.
  ctx=await chromium.launchPersistentContext(profile,{...launch,...options})
  function observePage(page){
    page.setDefaultTimeout(12000)
    page.on('pageerror',()=>errors.push('pageerror'))
    return page
  }
  async function ready(page,response,label){
    await page.waitForFunction(()=>document.querySelector('#collection')?.options.length===4&&!document.querySelector('#catalog').hasAttribute('aria-busy'))
    startup.push({label,ms:round(await page.evaluate(()=>performance.now())),worker:!!response?.fromServiceWorker()})
  }
  async function newPage(label,existing){
    const page=observePage(existing??await ctx.newPage())
    const response=await page.goto(url)
    assert.ok(response?.ok(),'Application navigation failed: HTTP '+response?.status())
    await ready(page,response,label)
    return {page,response}
  }
  async function workerEvidence(page,response,requests){
    const diagnostic=await page.evaluate(async()=>{
      const reg=await navigator.serviceWorker.getRegistration()
      return {scope:reg?.scope??null,active:reg?.active?.state??null,
        controller:navigator.serviceWorker.controller?.scriptURL??null,
        cachedIndex:!!(await caches.match(new URL('index.html',location.href)))}
    })
    return {...diagnostic,status:response?.status()??null,playwrightSW:!!response?.fromServiceWorker(),shellRequests:requests}
  }
  async function openControlled(initial){
    // No HTTP cache fallback: the server deliberately refuses the application
    // shell. A successful response with a controlling worker and no shell GET
    // is independent evidence, even if the CDP/Playwright flag is false.
    await initial.waitForFunction(async()=>{
      const r=await navigator.serviceWorker.getRegistration()
      return r?.active?.state==='activated'&&!r.installing&&!r.waiting&&
        document.querySelector('#offline')?.textContent==='Disponibile offline'
    })
    let last
    denyShell=true
    try{
      let candidate=observePage(await ctx.newPage())
      await initial.close()
      for(let attempt=1;attempt<=3;attempt++){
        const count=shellHits
        const response=await candidate.goto(url)
        if(response?.ok()){
          await ready(candidate,response,'controlled-'+attempt)
          await candidate.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:2000}).catch(()=>{})
        }
        last=await workerEvidence(candidate,response,shellHits-count)
        console.log('REAL03 worker evidence',JSON.stringify({attempt,...last}))
        if(response?.ok()&&last.controller&&last.active==='activated'&&last.scope===url&&last.cachedIndex&&last.shellRequests===0)return candidate
        // Explicitly report unsuccessful probes; never accept an HTTP shell
        // fallback or an unverified controller.
        if(attempt<3){
          const next=observePage(await ctx.newPage())
          await candidate.close()
          candidate=next
          await new Promise(r=>setTimeout(r,250))
        }
      }
      throw Error('REAL03 cached navigation not verified: '+JSON.stringify(last))
    }finally{denyShell=false}
  }
  async function state(page,expected){
    const identities=expected.map(x=>x===null?null:r(x).manifest)
    await page.waitForFunction(({expected,identities})=>new Promise((resolve,reject)=>{
      const req=indexedDB.open('chords-repertoire',1)
      req.onerror=()=>reject(req.error)
      req.onsuccess=()=>{
        const db=req.result,tx=db.transaction(['snapshots','state'],'readonly'),s=tx.objectStore('snapshots')
        const a=s.get('active'),b=s.get('previous'),p=s.get('pending'),h=tx.objectStore('state').get('highWater')
        tx.oncomplete=()=>{
          db.close()
          const records=[a.result,b.result,p.result]
          const valid=records.every((record,i)=>identities[i]===null?record===undefined:
            record?.manifest?.snapshot?.sha256===identities[i].snapshot.sha256&&
            record.manifest.sourceRevision===identities[i].sourceRevision&&record.bytes?.byteLength===identities[i].snapshot.bytes)
          resolve(valid&&(identities[3]===null?h.result===undefined:h.result?.sha256===identities[3].snapshot.sha256)&&
            JSON.stringify([a.result?.manifest.repertoireRevision??null,b.result?.manifest.repertoireRevision??null,p.result?.manifest.repertoireRevision??null,h.result?.revision??null])===JSON.stringify(expected))
        }
        tx.onabort=()=>{db.close();reject(tx.error)}
      }
    }),{expected,identities})
  }
  const settings=async page=>{await page.click('#settings');await page.waitForSelector('#refreshRepertoire')}
  const library=async page=>{await page.click('#library');await page.waitForSelector('#catalog:visible')}
  const activateInLibrary=async(page,expected)=>{
    await page.evaluate(()=>{
      window.__i027Rebuilt=false
      const observer=new MutationObserver(()=>{window.__i027Rebuilt=true;observer.disconnect()})
      observer.observe(document.querySelector('#results'),{childList:true})
    })
    await library(page)
    await state(page,expected)
    await page.waitForFunction(()=>window.__i027Rebuilt===true)
  }
  const status=async(page,pattern)=>page.waitForFunction(p=>new RegExp(p).test(document.querySelector('#repertoireRemoteStatus')?.textContent??''),pattern)
  const settled=async page=>page.waitForFunction(()=>!document.querySelector('#refreshRepertoire')?.disabled)
  const pick=async(page,ref)=>{
    await page.selectOption('#collection',ref.collectionId)
    await page.fill('#query','')
    await page.locator('#results button[value="'+ref.songId+'"]').click()
    await page.waitForSelector('main:visible')
  }
  const list=async page=>{
    await page.click('#playlists')
    await page.getByRole('button',{name:'Sequenza I02.7 · 2',exact:true}).click()
  }
  let {page}=await newPage('fresh',ctx.pages()[0])
  await state(page,[1,null,null,1])
  for(const c of base){
    await page.selectOption('#collection',c.collectionId)
    assert.equal(await page.locator('#results button').count(),c.catalog.length)
  }
  page=await openControlled(page)
  await state(page,[1,null,null,1])
  await settings(page);await status(page,'già acquisito');await settled(page)
  assert.equal(snapshotHits,1)
  console.log('REAL03 four collections, first sync, worker and unchanged revision OK')

  remote=2;mode='hold';await page.click('#refreshRepertoire')
  const deadline=Date.now()+12000
  while(!held&&Date.now()<deadline)await new Promise(r=>setTimeout(r,20))
  assert.ok(held,'Snapshot request not held')
  await library(page);await pick(page,stable)
  assert.equal(await page.textContent('#reset'),'-2')
  await page.click('#up');assert.equal(await page.textContent('#reset'),'-1')
  const musical=await page.locator('article').innerHTML()
  assert.ok(await page.evaluate(()=>document.documentElement.scrollHeight>innerHeight),'Selected real song not scrollable')
  await page.click('#play')
  held();held=undefined;mode='normal'
  await state(page,[1,null,2,2])
  assert.ok(await page.locator('article').innerHTML()===musical,'Reader content changed')
  assert.equal(await page.textContent('#reset'),'-1')
  assert.equal(await page.getAttribute('#play','data-active'),'true')
  await activateInLibrary(page,[2,1,null,2])
  await page.selectOption('#collection',control.collectionId)
  await page.fill('#query','Controllo I02.7')
  await page.waitForSelector('#results button[value="'+control.songId+'"]:visible')
  console.log('REAL04 real reader, transpose, autoscroll and deferred promotion OK')

  await pick(page,control)
  assert.equal(await page.textContent('#reset'),'+3')
  const before=await page.locator('article').innerHTML()
  const peer=(await newPage('peer')).page
  await peer.bringToFront();await settings(peer);await status(peer,'già acquisito');await settled(peer)
  remote=3;await peer.click('#refreshRepertoire');await status(peer,'scaricato');await state(peer,[2,1,3,3])
  await peer.waitForFunction(()=>document.querySelector('#repertoireLocalStatus')?.textContent.includes('in attesa'))
  await peer.locator('#rollbackRepertoire').click()
  await peer.waitForFunction(()=>document.querySelector('#repertoireRollbackStatus')?.textContent.includes('non eseguito'))
  await state(peer,[2,1,3,3])
  await activateInLibrary(peer,[3,2,null,3])
  assert.ok(await page.locator('article').innerHTML()===before,'Peer replaced pinned reader')
  await page.bringToFront();await activateInLibrary(page,[3,2,null,3])
  await pick(page,control)
  assert.ok(await page.locator('article').innerHTML()!==before,'Modified control not adopted')
  assert.equal(await page.textContent('#reset'),'+3')
  await page.close();page=peer
  console.log('REAL05 two windows, control identity, pending rollback refusal and pinned reader OK')

  await settings(page)
  remote=4
  for(const fault of ['corrupt','interrupt']){
    mode=fault;await page.click('#refreshRepertoire');await status(page,'non riuscito');await settled(page);await state(page,[3,2,null,3])
  }
  mode='normal';await page.click('#refreshRepertoire');await status(page,'scaricato');await state(page,[3,2,4,4])
  await activateInLibrary(page,[4,3,null,4])
  await list(page)
  const controlButton=page.getByRole('button',{name:/^2\. /})
  assert.ok((await controlButton.textContent()).includes(getControl(4).path),'Moved song not resolved')
  await controlButton.click();await page.waitForSelector('main:visible')
  assert.equal(await page.textContent('#reset'),'+3')
  console.log('REAL06 full-size corrupt/interrupted transfer rejected, retry and move OK')

  await settings(page);remote=5
  await page.click('#refreshRepertoire');await status(page,'scaricato');await state(page,[4,3,5,5])
  await activateInLibrary(page,[5,4,null,5])
  await list(page)
  const missing=page.getByRole('button',{name:/^2\. Non disponibile/})
  assert.ok(await missing.isDisabled())
  assert.ok((await missing.textContent()).includes(control.songId))
  await settings(page)
  await page.locator('#rollbackRepertoire').click()
  await page.getByRole('dialog').getByRole('button',{name:'Ripristina',exact:true}).click()
  await activateInLibrary(page,[4,5,null,5])
  await settings(page);const hits=snapshotHits
  await page.click('#refreshRepertoire');await status(page,'già acquisito');await settled(page)
  assert.equal(snapshotHits,hits)
  await library(page);await state(page,[4,5,null,5])
  await list(page);await page.getByRole('button',{name:/^2\. /}).click();await page.waitForSelector('main:visible')
  assert.equal(await page.textContent('#reset'),'+3')
  assert.equal(await page.getAttribute('#updateState','data-available'),'false')
  console.log('REAL07 retirement retains orphan reference, explicit rollback, highWater and no restaging OK; no app worker update')

  // Browser close and real restart, with HTTP server stopped. Cached app and IDB
  // are persisted in the private profile, not in a live page.
  await ctx.close();ctx=undefined
  server.closeAllConnections();await new Promise(resolve=>server.close(resolve));server=undefined
  ctx=await chromium.launchPersistentContext(profile,{...launch,...options,offline:true})
  const offline=await newPage('browser-restart-offline',ctx.pages()[0]);page=offline.page
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  const offlineEvidence=await workerEvidence(page,offline.response,0)
  assert.ok(offlineEvidence.controller&&offlineEvidence.cachedIndex&&offlineEvidence.scope===url)
  assert.equal(await page.evaluate(()=>navigator.onLine),false)
  console.log('REAL08 worker evidence (server stopped)',JSON.stringify(offlineEvidence))
  await state(page,[4,5,null,5])
  await list(page);await page.getByRole('button',{name:/^2\. /}).click();await page.waitForSelector('main:visible')
  assert.equal(await page.textContent('#reset'),'+3')
  assert.equal(await page.locator('input[type=range]').inputValue(),'40')
  await page.reload();await page.waitForSelector('main:visible')
  assert.equal(await page.textContent('#reset'),'+3')
  assert.deepEqual(await page.evaluate(()=>history.state.chordsViewerSong),control)
  console.log('REAL08 actual profile restart, server stopped, offline playlist, preferences and history OK')

  // Inject a stalled open only for the repertoire DB; this is a simulation,
  // not native contention or eviction. Initial embedded snapshot must win.
  const stalled=await ctx.newPage()
  await stalled.addInitScript(()=>{
    const real=indexedDB.open.bind(indexedDB)
    indexedDB.open=(name,...args)=>{
      if(name!=='chords-repertoire')return real(name,...args)
      if(window.__i027Open===undefined)window.__i027Open=performance.now()
      return {}
    }
  })
  await stalled.goto(url)
  await stalled.waitForFunction(()=>document.querySelector('#collection')?.options.length===4&&!document.querySelector('#catalog').hasAttribute('aria-busy'))
  const fallbackMs=await stalled.evaluate(()=>performance.now()-window.__i027Open)
  assert.ok(fallbackMs>=2800&&fallbackMs<6000,'Startup fallback timing outside tolerance')
  await stalled.selectOption('#collection',control.collectionId)
  assert.equal(await stalled.locator('#results button[value="'+control.songId+'"]').count(),0)
  await stalled.close()
  await state(page,[4,5,null,5])
  assert.deepEqual(errors,[])
  console.log('REAL09 simulated stalled IDB, initial fallback after ms',round(fallbackMs))
  console.log('REAL10 startup measurements (navigation to catalog ready)',JSON.stringify(startup))
  console.log('I02.7b OK - private real snapshot PWA, native IndexedDB and HTTP; no deployment')
}finally{
  if(held)held()
  await ctx?.close()
  await browser?.close()
  if(server){server.closeAllConnections();await new Promise(resolve=>server.close(resolve))}
  // Do not recursively traverse the node_modules junction.
  const modules=path.join(build,'node_modules')
  if(fs.existsSync(modules)){
    assert.ok(fs.lstatSync(modules).isSymbolicLink(),'Unexpected node_modules directory; refusing cleanup')
    try{fs.unlinkSync(modules)}catch(error){if(process.platform!=='win32')throw error;fs.rmdirSync(modules)}
  }
  fs.rmSync(root,{recursive:true,force:true,maxRetries:5,retryDelay:200})
}
