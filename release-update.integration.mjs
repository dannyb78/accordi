// I04 / PK13: veri pacchetti official A, B, A-rollback (input sintetici).
// Nessun hook applicativo, nessun accesso al repertorio o API reali, nessun deploy.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {isDeepStrictEqual} from 'node:util'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {createServer} from 'node:https'
import {chromium} from 'playwright-core'
import {applicationFiles} from './build-release.mjs'
import {readReleaseInput,sha256} from './release-input.mjs'
import {cleanupWorktrees} from './release-update-cleanup.mjs'

const root=path.dirname(fileURLToPath(import.meta.url))
const A='7cfaf6ccaba74148072d97f7964a5ba70037483b'
const B='87dc5f4017092edfee498afe12a19a0add5d6669'
const archive=process.argv[2] && path.resolve(process.argv[2])
assert.equal(process.argv.length,3,'Uso: node release-update.integration.mjs ARCHIVIO_UPSTREAM')
assert.equal(sha256(fs.readFileSync(archive)),'560ecde4ed65dc922123055f5d5a9919df3ee3fdb38b0ba40b87c51ba70da157')
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim()
assert.equal(git('status','--porcelain','--untracked-files=no'),'','Checkout di lavoro modificato')
for(const sha of [A,B]) assert.equal(git('rev-parse',sha),sha)
git('merge-base','--is-ancestor',B,'HEAD')
const python=process.env.PYTHON || (process.platform==='win32'?'python':'python3')
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'accordi-pk13-'))
const cid='e30de93f-54af-498e-9038-b7e550426937'
const sid='12345678-0000-4000-8000-000000000001', missing='12345678-0000-4000-8000-000000000002',pid='12345678-0000-4000-8000-000000000003'
const ref={collectionId:cid,songId:sid}, absent={collectionId:cid,songId:missing}
const base='https://raw.githubusercontent.com/dannyb78/accordi/pk13-synthetic/'
const endpoint='https://api.github.com/repos/dannyb78/accordi/contents/'
const songPath='songs/pk13-synthetic.crd', title='Controllo PK13'
const shared={version:1,playlists:[{id:pid,title:'Sequenza PK13',songs:[ref,absent,ref]}]}
const prefs={version:1,preferences:[{...ref,transpose:3,scrollPxPerSecond:40},{...absent,transpose:-2,scrollPxPerSecond:31}]}
const embeddedLists={version:1,playlists:[]},embeddedPrefs={version:1,preferences:[]}
const json=v=>Buffer.from(JSON.stringify(v))
function fixture(revision){
  const sourceRevision=String(revision).repeat(40)
  const bytes=json({schemaVersion:1,repertoireRevision:revision,sourceRevision,collections:[{
    collectionId:cid,label:'Raccolta PK13',catalog:[{id:sid,path:songPath,title}],sources:{[songPath]:`{title: ${title}}\n[D#]Marcatore R${revision}\n`+Array.from({length:80},(_,i)=>`[C]Riga di prova ${i+1}\n`).join('')}}]})
  return {bytes,manifest:{schemaVersion:1,repertoireRevision:revision,sourceRevision,snapshot:{path:`snapshots/${revision}/repertoire.json`,sha256:sha256(bytes),bytes:bytes.length}}}
}
const [r1,r2,r3]=[1,2,3].map(fixture)
function input(dir,revision,id){
  fs.mkdirSync(path.join(dir,'snapshots/1'),{recursive:true})
  const p=json(embeddedLists),q=json(embeddedPrefs)
  const config={mode:'official',version:'0.0.0-pk13',appRevision:revision,buildId:id,builtAt:'2026-12-27T00:00:00.000Z',
    repertoireBaseUrl:base,sourceRevision:r1.manifest.sourceRevision,snapshotSha256:r1.manifest.snapshot.sha256,playlistsSha256:sha256(p),preferencesSha256:sha256(q)}
  for(const [name,bytes] of Object.entries({'release-config.json':json(config),'manifest.json':json(r1.manifest),[r1.manifest.snapshot.path]:r1.bytes,'playlists.json':p,'preferences.json':q}))fs.writeFileSync(path.join(dir,name),bytes)
  return config
}
const worktrees=[]
let primaryError
let browser,server,ctx,served,remote=r1,allowRemote=true,serveShell=true
let manifestHits=0,snapshotHits=0,sharedHits=0,shellHits=0
const errors=[],unexpected=[]
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webmanifest':'application/manifest+json','.zip':'application/zip','.txt':'text/plain; charset=utf-8'}
async function build(tag,revision){
  const cwd=path.join(tmp,'app-'+tag),data=path.join(tmp,'data-'+tag)
  git('worktree','add','--detach',cwd,revision);worktrees.push(cwd)
  fs.symlinkSync(path.join(root,'node_modules'),path.join(cwd,'node_modules'),'junction')
  const config=input(data,revision,'PK13-'+tag)
  assert.deepEqual((await readReleaseInput(data)).config,config)
  execFileSync(python,['prepare-official.py',data,archive],{cwd,stdio:'inherit'})
  const site=path.join(cwd,'dist/site')
  const files=new Map(fs.readdirSync(site,{recursive:true}).map(n=>n.replaceAll('\\','/')).filter(n=>fs.statSync(path.join(site,n)).isFile()).sort().map(n=>[n,fs.readFileSync(path.join(site,n))]))
  const release=JSON.parse(files.get('release.json'))
  assert.deepEqual(release.config,config);assert.deepEqual(release.manifest,r1.manifest);assert.equal(files.size,11)
  assert.deepEqual(release.files,Object.fromEntries([...files].filter(([n])=>n!=='release.json').map(([n,b])=>[n,sha256(b)])))
  // Pacchetto vero: controlla anche che tutti i sorgenti applicativi nello ZIP
  // corrispondano al worktree esatto; nessuna fixture o CRD nell'archivio.
  execFileSync(python,['-c',`import sys,json,pathlib,zipfile
root=pathlib.Path(sys.argv[1])
with zipfile.ZipFile(root/'dist/site/sorgenti.zip') as z:
 assert z.testzip() is None
 for n in json.loads(sys.argv[2]): assert z.read(n)==(root/n).read_bytes(),n
 assert not any('songs' in pathlib.PurePosixPath(n).parts or n.endswith('.crd') or n in ('release-config.json','playlists.json','preferences.json') for n in z.namelist())
`,cwd,JSON.stringify(applicationFiles)],{stdio:'inherit'})
  const [integrityLine,revisionLine]=files.get('sw.js').toString().split('\n')
  const integrity=JSON.parse(integrityLine.slice('const integrity = '.length))
  const workerId=JSON.parse(revisionLine.slice('const revision = '.length))
  assert.equal(Object.keys(integrity).length,7)
  for(const [n,hash] of Object.entries(integrity))assert.equal(hash,'sha256-'+createHash('sha256').update(files.get(n)).digest('base64'))
  console.log('PK13 PACKAGE',tag,revision,workerId)
  return {tag,revision,files,integrity,workerId}
}
try {
  const a=await build('A',A), b=await build('B',B), rollback=await build('A-rollback',A)
  assert.equal(new Set([a,b,rollback].map(v=>v.workerId)).size,3)
  for(const [name,bytes] of a.files)if(!['sw.js','release.json'].includes(name))assert.deepEqual(rollback.files.get(name),bytes,name)
  assert.notDeepEqual(a.files.get('sw.js'),rollback.files.get('sw.js'))
  const asset=v=>[...v.files.keys()].find(n=>/^assets\/index-.*\.js$/.test(n))
  assert.notDeepEqual(a.files.get(asset(a)),b.files.get(asset(b)),'D56 non presente in B')
  const key=path.join(tmp,'key.pem'),cert=path.join(tmp,'cert.pem')
  execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-keyout',key,'-out',cert,'-days','1','-subj','/CN=127.0.0.1','-addext','subjectAltName=IP:127.0.0.1'],{stdio:'ignore'})
  const pub=execFileSync('openssl',['x509','-in',cert,'-pubkey','-noout'])
  const pin=createHash('sha256').update(execFileSync('openssl',['pkey','-pubin','-outform','DER'],{input:pub})).digest('base64')
  served=a
  server=createServer({key:fs.readFileSync(key),cert:fs.readFileSync(cert)},(req,res)=>{
    if(req.method!=='GET')return res.writeHead(405).end()
    if(req.url==='/observer')return res.writeHead(200,{'Content-Type':'text/html'}).end('Observer PK13')
    if(!req.url.startsWith('/pk13/'))return res.writeHead(404).end()
    shellHits++
    if(!serveShell)return res.writeHead(503).end()
    const name=req.url.slice(6)||'index.html',bytes=served.files.get(name)
    if(!bytes)return res.writeHead(404).end()
    res.writeHead(200,{'Content-Type':mime[path.extname(name)]||'application/octet-stream','Cache-Control':'no-store'}).end(bytes)
  })
  await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok)})
  const origin='https://127.0.0.1:'+server.address().port,url=origin+'/pk13/'
  // Route fulfill simula gli esatti endpoint; anche un'eventuale richiesta
  // non intercettata non può risolvere nomi esterni. Mai credenziali/PUT reali.
  browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:[
    '--ignore-certificate-errors-spki-list='+pin,'--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--no-proxy-server','--disable-background-networking']})
  async function routeRequest(route){
    const req=route.request(),target=req.url()
    if(target.startsWith(origin+'/')&&req.method()==='GET')return route.continue()
    const deny=async()=>{unexpected.push(`${req.method()} ${target}`);await route.abort()}
    if(req.method()!=='GET'||req.headers().authorization||req.headers().cookie||req.serviceWorker())return deny()
    const reply=body=>route.fulfill({status:200,body,contentType:'application/json',headers:{'Access-Control-Allow-Origin':origin,'Cache-Control':'no-store'}})
    if(target===base+'manifest.json'){
      manifestHits++;return allowRemote?reply(json(remote.manifest)):route.abort()
    }
    if(target===base+remote.manifest.snapshot.path){
      snapshotHits++;return allowRemote?reply(remote.bytes):route.abort()
    }
    for(const [name,doc,sha] of [['playlists.json',shared,'a'.repeat(40)],['preferences.json',prefs,'b'.repeat(40)]])if(target===endpoint+name+'?ref=main'){
      sharedHits++;return allowRemote?reply(json({type:'file',path:name,encoding:'base64',sha,content:json(doc).toString('base64')})):route.abort()
    }
    return deny()
  }
  ctx=await browser.newContext({viewport:{width:768,height:900},serviceWorkers:'allow'})
  await ctx.route('**/*',routeRequest)
  ctx.setDefaultTimeout(15000)
  const observer=await ctx.newPage();await observer.goto(origin+'/observer')
  await observer.evaluate(()=>caches.open('pk13-unrelated'))
  const pause=ms=>new Promise(r=>setTimeout(r,ms))
  async function active(v){
    await observer.waitForFunction(async ({url,id})=>{
      const reg=await navigator.serviceWorker.getRegistration(url),keys=await caches.keys()
      return reg?.active?.state==='activated'&&!reg.waiting&&!reg.installing&&keys.includes('pk13-unrelated')&&keys.length===2&&keys.some(k=>k.endsWith('|'+id))
    },{url,id:v.workerId})
    const cached=await observer.evaluate(async ({url,id})=>{
      const name=(await caches.keys()).find(k=>k.endsWith('|'+id)),c=await caches.open(name),out={}
      for(const req of await c.keys()){
        if(!req.url.startsWith(url))throw Error('Dato non applicativo in Cache Storage')
        const bytes=await (await c.match(req)).arrayBuffer()
        out[req.url.slice(url.length)]=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(x=>x.toString(16).padStart(2,'0')).join('')
      }return out
    },{url,id:v.workerId})
    assert.deepEqual(cached,Object.fromEntries(Object.keys(v.integrity).map(n=>[n,sha256(v.files.get(n))])))
  }
  async function open(context=ctx,controlled=true){
    const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)))
    const response=await page.goto(url);assert.ok(response?.ok())
    if(controlled){assert.ok(response.fromServiceWorker(),'Navigazione non servita dal worker');assert.ok(await page.evaluate(()=>!!navigator.serviceWorker.controller))}
    await page.waitForFunction(()=>!document.querySelector('#catalog').hasAttribute('aria-busy'))
    return page
  }
  async function controlledOpen(){
    // Evita la race del primo client dopo activation: serve evidenza positiva,
    // non una mera presenza della registrazione.
    for(let i=0;i<5;i++){
      const p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)))
      const res=await p.goto(url)
      if(res?.ok()&&res.fromServiceWorker()&&await p.evaluate(()=>!!navigator.serviceWorker.controller)){
        await p.waitForFunction(()=>!document.querySelector('#catalog').hasAttribute('aria-busy'));return p
      }
      await p.close();await pause(150)
    }
    throw Error('Nessuna navigazione controllata')
  }
  async function state(page){
    return page.evaluate(async()=>{
      const rows=await new Promise((ok,fail)=>{
        const q=indexedDB.open('chords-repertoire',1);q.onerror=()=>fail(q.error)
        q.onsuccess=()=>{const db=q.result,t=db.transaction(['snapshots','state'],'readonly'),s=t.objectStore('snapshots')
          const requests=[s.get('active'),s.get('previous'),s.get('pending'),t.objectStore('state').get('highWater')]
          t.oncomplete=()=>{db.close();ok(requests.map(r=>r.result??null))};t.onabort=()=>{db.close();fail(t.error)}
        }
      })
      const slot=async row=>row&&({manifest:row.manifest,bytes:Array.from(row.bytes),sha:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',row.bytes))).map(x=>x.toString(16).padStart(2,'0')).join('')})
      return {slots:await Promise.all(rows.slice(0,3).map(slot)),highWater:rows[3],shared:Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith('accordi:shared:v1:')))}
    })
  }
  const expectedSlot=r=>r&&({manifest:r.manifest,bytes:[...r.bytes],sha:r.manifest.snapshot.sha256})
  const expectedState=(a,p,h)=>({slots:[expectedSlot(a),expectedSlot(p),null],highWater:{revision:h.manifest.repertoireRevision,sha256:h.manifest.snapshot.sha256}})
  async function waitSlots(page,a,p,h){
    const expected=expectedState(a,p,h),deadline=Date.now()+15000
    while(Date.now()<deadline){const actual=await state(page);if(isDeepStrictEqual(actual.slots,expected.slots)&&isDeepStrictEqual(actual.highWater,expected.highWater))return actual;await pause(100)}
    const actual=await state(page)
    assert.deepEqual({slots:actual.slots,highWater:actual.highWater},expected,'Snapshot/highWater non convergenti')
  }
  const click=(p,id)=>p.click('#'+id)
  const settings=async p=>{await click(p,'settings');await p.locator('#refreshRepertoire').waitFor()}
  const library=async p=>{await click(p,'library');await p.locator('#catalog:visible').waitFor()}
  const status=(p,pattern)=>p.waitForFunction(pattern=>new RegExp(pattern).test(document.querySelector('#repertoireRemoteStatus')?.textContent??'')&&!document.querySelector('#refreshRepertoire').disabled,pattern)
  const refresh=async(p,next)=>{remote=next;await settings(p);await click(p,'refreshRepertoire');await status(p,'scaricato');await library(p)}
  async function verifyShared(page){
    await page.waitForFunction(()=>Object.values(localStorage).some(x=>x.includes('Sequenza PK13'))&&Object.values(localStorage).some(x=>x.includes('scrollPxPerSecond')&&x.includes('40')))
    const items=(await state(page)).shared
    assert.equal(Object.keys(items).length,2)
    for(const [key,doc] of [['playlists',shared],['preferences',prefs]])assert.deepEqual(JSON.parse(items['accordi:shared:v1:/pk13/:'+key]),doc)
    return items
  }
  async function read(page,v,revision=2){
    await settings(page);await page.getByText('Revisione app: '+v.revision.slice(0,7),{exact:true}).waitFor()
    await click(page,'playlists');await page.getByRole('button',{name:'Sequenza PK13 · 3',exact:true}).click()
    assert.ok(await page.getByRole('button',{name:/^2\. Non disponibile/}).isDisabled())
    assert.equal(await page.getByRole('button',{name:/^[13]\. Controllo PK13/}).count(),2)
    await page.getByRole('button',{name:/^1\. Controllo PK13/}).click();await page.locator('main:visible').waitFor()
    assert.match(await page.textContent('article'),new RegExp('Marcatore R'+revision))
    assert.equal(await page.textContent('#reset'),'+3');assert.equal(await page.inputValue('input[type=range]'),'40')
    assert.equal(await page.textContent('#play'),'Avvia')
    const history=await page.evaluate(()=>window.history.state)
    assert.deepEqual(history.chordsViewerSong,ref)
    // Stesso client: cronologia e apertura vengono realmente ripristinate al reload.
    const response=await page.reload();assert.ok(response?.fromServiceWorker())
    await page.locator('main:visible').waitFor();assert.deepEqual(await page.evaluate(()=>window.history.state),history)
    assert.match(await page.textContent('article'),new RegExp('Marcatore R'+revision));assert.equal(await page.textContent('#reset'),'+3')
    assert.equal(await page.inputValue('input[type=range]'),'40')
  }
  // Prima acquisizione remota reale (trasporto API simulato, IDB nativa).
  let page=await open(ctx,false)
  await waitSlots(page,r1,null,r1);await verifyShared(page);await active(a)
  await page.close();page=await controlledOpen()
  await settings(page);await status(page,'già acquisito');await library(page)
  await refresh(page,r2);await waitSlots(page,r2,r1,r2)
  await refresh(page,r3);await waitSlots(page,r3,r2,r3)
  await settings(page);await click(page,'rollbackRepertoire');await page.getByRole('dialog').getByRole('button',{name:'Ripristina',exact:true}).click();await library(page)
  await waitSlots(page,r2,r3,r3);await verifyShared(page)
  assert.equal(snapshotHits,3)
  await settings(page);await click(page,'refreshRepertoire');await status(page,'già acquisito');assert.equal(snapshotHits,3)
  const baseline=await state(page)
  await read(page,a)
  console.log('PK13 A: active 2, previous 3, highWater 3; riferimenti e preferenze remote conservate dopo rollback repertorio')
  async function transition(from,to){
    const peer=await controlledOpen()
    await read(peer,from)
    await page.bringToFront();await click(page,'play')
    assert.equal(await page.getAttribute('#play','data-active'),'true')
    served=to
    await page.evaluate(async()=>{const r=await navigator.serviceWorker.ready;await r.update()})
    await page.waitForFunction(async()=>{const r=await navigator.serviceWorker.getRegistration();return r?.waiting?.state==='installed'})
    await page.locator('#updateState[data-available=true]').waitFor()
    await peer.locator('#updateState[data-available=true]').waitFor()
    assert.match(await page.textContent('article'),/Marcatore R2/);assert.equal(await page.textContent('#reset'),'+3')
    assert.equal(await page.getAttribute('#play','data-active'),'true')
    assert.deepEqual(await state(peer),baseline)
    await peer.close()
    assert.ok(await page.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting),'Worker promosso mentre un cliente A/B è ancora aperto')
    await page.close();await active(to)
    // Nuova finestra offline, server shell non disponibile: cache del nuovo worker.
    const before=shellHits,networkBefore=[manifestHits,snapshotHits,sharedHits];serveShell=false;allowRemote=false;await ctx.setOffline(true)
    page=await open();await read(page,to);assert.equal(shellHits,before)
    assert.deepEqual(await state(page),baseline)
    await page.waitForFunction(()=>document.querySelector('#connectionState')?.dataset.state==='offline-ready')
    assert.deepEqual([manifestHits,snapshotHits,sharedHits],networkBefore,'Richieste dati durante avvio offline')
    serveShell=true;allowRemote=true;await ctx.setOffline(false)
    await settings(page);const hits=manifestHits;await click(page,'refreshRepertoire');await status(page,'già acquisito')
    assert.ok(manifestHits>hits);assert.equal(snapshotHits,3);assert.deepEqual(await state(page),baseline)
    await read(page,to)
    console.log('PK13',from.tag,'→',to.tag,': worker/cache esatti, active/previous/highWater e dati condivisi byte-identici; offline, cronologia, nessun ridownload')
  }
  await transition(a,b);await transition(b,rollback)
  // Profilo nuovo separato: remote non disponibile, solo snapshot incorporato.
  allowRemote=false
  const fresh=await browser.newContext({serviceWorkers:'allow'});await fresh.route('**/*',routeRequest)
  const fallback=await open(fresh,false)
  await fallback.getByRole('button',{name:/Controllo PK13/}).click();await fallback.locator('main:visible').waitFor()
  assert.match(await fallback.textContent('article'),/Marcatore R1/);assert.equal(await fallback.textContent('#reset'),'0')
  await fresh.close()
  assert.equal(snapshotHits,3);assert.deepEqual(unexpected,[]);assert.deepEqual(errors,[])
  assert.ok(sharedHits>=2)
  console.log('PK13 OK: official A → B → A, fallback incorporato in profilo nuovo; solo HTTPS loopback e risposte simulate, nessuna pubblicazione')
} catch(error) {
  primaryError=error
  throw error
} finally {
  const failures=[]
  async function cleanup(action){try {await action()} catch(error){failures.push(error)}}
  await cleanup(()=>ctx?.close())
  await cleanup(()=>browser?.close())
  await cleanup(async()=>{if(server?.listening){server.closeAllConnections();await new Promise((ok,fail)=>server.close(error=>error?fail(error):ok()))}})
  await cleanup(()=>cleanupWorktrees(tmp,worktrees,cwd=>git('worktree','remove','--force',cwd)))
  if(failures.length){
    const error=new AggregateError(failures,'Cleanup PK13 incompleto')
    // Un eventuale errore del test rimane l'errore principale.
    if(primaryError)console.error(error)
    else throw error
  }else console.log('PK13 CLEANUP OK')
}
