import { packageRuntimeFiles } from './repertoire-p04-files.mjs'
// I02.6 integration: real loopback HTTP, PWA shell, native IndexedDB,
// synthetic repertoire only. No hooks into the application or external API.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {join,resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {createServer} from 'node:http'
import {chromium} from 'playwright-core'

const cid='11111111-1111-4111-8111-111111111111', sid='22222222-2222-4222-8222-222222222222'
const pid='33333333-3333-4333-8333-333333333333', path='songs/fixture.crd'
const collection=(label,word)=>[{collectionId:cid,label,catalog:[{id:sid,path,title:'Orbita '+label}],
  sources:{[path]:'{title:Orbita '+label+'}\n'+Array.from({length:200},(_,i)=>'[C]'+word+' '+i).join('\n')}}]
const fixture=(revision,label,word)=>{
  const snapshot={schemaVersion:1,repertoireRevision:revision,sourceRevision:'a'.repeat(40),collections:collection(label,word)}
  const bytes=Buffer.from(JSON.stringify(snapshot))
  return {bytes,manifest:{schemaVersion:1,repertoireRevision:revision,sourceRevision:snapshot.sourceRevision,
    snapshot:{path:'snapshots/'+revision+'/repertoire.json',bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}}}
}
const r1=fixture(1,'Uno','Corallo'),r2=fixture(2,'Due','Ambra'),r3=fixture(3,'Tre','Indaco'),r4=fixture(4,'Quattro','Opale')
const root=fs.mkdtempSync('.repertoire-sync-ui-')
let browser,ctx,server,remote=r1,mode='normal',held,manifestHits=0,snapshotHits=0
const errors=[]
const types={js:'text/javascript',html:'text/html',css:'text/css',png:'image/png',webmanifest:'application/manifest+json'}

try {
  server=createServer((req,res)=>{
    const pathname=new URL(req.url,'http://127.0.0.1').pathname
    res.setHeader('Cache-Control','no-store')
    if(pathname==='/data/manifest.json'){
      manifestHits++
      return res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(remote.manifest))
    }
    if(pathname==='/data/'+remote.manifest.snapshot.path){
      snapshotHits++
      const bytes=remote.bytes
      if(mode==='hold'){held=()=>res.writeHead(200,{'Content-Type':'application/json'}).end(bytes);return}
      if(mode==='interrupt'){res.writeHead(200,{'Content-Length':bytes.length});res.write(bytes.subarray(0,20));res.destroy();return}
      const output=Buffer.from(bytes)
      if(mode==='corrupt')output[0]^=1
      return res.writeHead(200,{'Content-Type':'application/json'}).end(output)
    }
    const name=pathname==='/'?'index.html':pathname.slice(1)
    if(!/^(assets\/)?[\w.-]+$/.test(name))return res.writeHead(404).end()
    const file=join(root,'dist-web',name)
    if(!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end()
    res.writeHead(200,{'Content-Type':types[name.split('.').pop()]||'application/octet-stream'}).end(fs.readFileSync(file))
  })
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  const url='http://127.0.0.1:'+server.address().port+'/'
  for(const file of ['web','metadata.ts','collections.ts','repertoire-loader.ts','repertoire.ts','repertoire-store.ts',
    'repertoire-sync.ts','repertoire-session.ts',...packageRuntimeFiles,'music.ts','main.ts','playlist-ui.ts','playlists.ts','preferences.ts',
    'playlist-store.ts','wake.ts','style.css','index.html','package.json','build-web.mjs'])
    fs.cpSync(file,join(root,file),{recursive:true})
  const buildFile=join(root,'build-web.mjs')
  const buildCode=fs.readFileSync(buildFile,'utf8')
  assert.ok(buildCode.includes('const extra = {}'))
  fs.writeFileSync(buildFile,buildCode.replace('const extra = {}','const extra = {PLAYLIST_SIMULATION:true}'))
  fs.writeFileSync(join(root,'build-input.json'),JSON.stringify({
    collections:collection('Incorporato','Iniziale'),persistentRepertoire:true,repertoireBaseUrl:url+'data/',
    playlistSnapshot:JSON.stringify({version:1,playlists:[{id:pid,title:'Sequenza prova',songs:[{collectionId:cid,songId:sid}]}]}),
    preferenceSnapshot:JSON.stringify({version:1,preferences:[{collectionId:cid,songId:sid,transpose:-2,scrollPxPerSecond:35}]})
  }))
  execFileSync(process.execPath,['build-web.mjs'],{cwd:root,env:{...process.env,REPERTOIRE_BUILD_INPUT:resolve(root,'build-input.json')},stdio:'inherit'})
  browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'})
  ctx=await browser.newContext({viewport:{width:360,height:720},serviceWorkers:'allow'})
  async function newPage(){
    const page=await ctx.newPage()
    page.setDefaultTimeout(12000)
    page.on('pageerror',e=>errors.push(String(e)))
    const response=await page.goto(url)
    await page.waitForFunction(()=>!document.querySelector('#catalog').hasAttribute('aria-busy'))
    return {page,response}
  }
  async function waitState(page,expected){
    await page.waitForFunction(expected=>new Promise((resolve,reject)=>{
      const req=indexedDB.open('chords-repertoire',1)
      req.onerror=()=>reject(req.error)
      req.onsuccess=()=>{
        const db=req.result,tx=db.transaction(['snapshots','state'],'readonly'),s=tx.objectStore('snapshots')
        const a=s.get('active'),b=s.get('previous'),p=s.get('pending'),h=tx.objectStore('state').get('highWater')
        tx.oncomplete=()=>{
          db.close()
          resolve(JSON.stringify([a.result?.manifest.repertoireRevision??null,b.result?.manifest.repertoireRevision??null,
            p.result?.manifest.repertoireRevision??null,h.result?.revision??null])===JSON.stringify(expected))
        }
        tx.onabort=()=>{db.close();reject(tx.error)}
      }
    }),expected)
  }
  const catalog=async(page,label)=>{
    await page.waitForFunction(label=>!document.querySelector('#catalog').hidden&&
      document.querySelector('#results .name')?.textContent==='Orbita '+label,label)
  }
  const settings=async page=>{await page.click('#settings');await page.waitForSelector('#refreshRepertoire')}
  const library=async page=>{await page.click('#library');await page.waitForSelector('#catalog:visible')}
  const song=async page=>{await page.locator('#results button:visible').first().click();await page.waitForSelector('main:visible')}
  const status=async(page,pattern)=>page.waitForFunction(p=>new RegExp(p).test(document.querySelector('#repertoireRemoteStatus')?.textContent??''),pattern)
  const manual=async page=>{
    await page.locator('#refreshRepertoire').click()
  }
  let {page}=await newPage()
  await catalog(page,'Uno');await waitState(page,[1,null,null,1])
  await page.waitForFunction(async()=>{
    const r=await navigator.serviceWorker.getRegistration()
    return r?.active?.state==='activated'&&!r.installing&&!r.waiting
  })
  await page.close()
  const controlled=await newPage();page=controlled.page
  assert.ok(controlled.response?.fromServiceWorker())
  await catalog(page,'Uno')
  await settings(page);await status(page,'già acquisito')
  assert.equal(snapshotHits,1)
  console.log('RS01 OK - avvio, worker, revisione acquisita senza secondo download')

  // Delay the real HTTP snapshot until the user returns to the library,
  // opens a song, transposes and starts scrolling.
  remote=r2;mode='hold';await manual(page)
  const deadline=Date.now()+12000
  while(!held&&Date.now()<deadline)await new Promise(r=>setTimeout(r,20))
  assert.ok(held,'snapshot request not received')
  await library(page);await page.fill('#query','Orbita');await song(page)
  assert.match(await page.textContent('article'),/Corallo/)
  await page.click('#up');assert.equal(await page.textContent('#reset'),'-1')
  await page.click('#play')
  held();held=undefined;mode='normal'
  await waitState(page,[1,null,2,2])
  assert.match(await page.textContent('article'),/Corallo/)
  assert.equal(await page.textContent('#reset'),'-1')
  assert.equal(await page.getAttribute('#play','data-active'),'true')
  await library(page);await catalog(page,'Due');await waitState(page,[2,1,null,2])
  assert.equal(await page.inputValue('#query'),'Orbita')
  console.log('RS02 OK - download durante lettura, autoscroll e trasposizione intatti; attivazione in libreria')

  await settings(page)
  await page.locator('#rollbackRepertoire').click()
  await page.getByRole('dialog').getByRole('button',{name:'Ripristina',exact:true}).click()
  await library(page);await catalog(page,'Uno');await waitState(page,[1,2,null,2])
  await settings(page);const before=snapshotHits
  await manual(page);await status(page,'già acquisito')
  await page.waitForFunction(()=>!document.querySelector('#refreshRepertoire').disabled)
  assert.equal(snapshotHits,before)
  await library(page);await catalog(page,'Uno');await waitState(page,[1,2,null,2])
  console.log('RS03 OK - rollback esplicito, highWater monotona e nessun ristaging automatico')

  await song(page)
  const peer=(await newPage()).page
  await peer.bringToFront();await catalog(peer,'Uno');await settings(peer);await status(peer,'già acquisito')
  remote=r3;await manual(peer);await status(peer,'scaricato');await waitState(peer,[1,2,3,3])
  await peer.waitForFunction(()=>!document.querySelector('#refreshRepertoire').disabled &&
    document.querySelector('#repertoireLocalStatus')?.textContent.includes('in attesa'))
  // A known pending must cause the explicit rollback request to be refused.
  await peer.locator('#rollbackRepertoire').click()
  await peer.waitForFunction(()=>document.querySelector('#repertoireRollbackStatus')?.textContent.includes('non eseguito'))
  await waitState(peer,[1,2,3,3])
  await library(peer);await catalog(peer,'Tre');await waitState(peer,[3,1,null,3])
  assert.match(await page.textContent('article'),/Corallo/)
  await page.bringToFront();await library(page);await catalog(page,'Tre')
  console.log('RS04 OK - due finestre, rollback rifiutato con pending, lettore del peer non sostituito')

  await settings(page)
  for(const m of ['corrupt','interrupt']){
    remote=r4;mode=m
    await manual(page);await status(page,'non riuscito')
    await page.waitForFunction(()=>!document.querySelector('#refreshRepertoire').disabled)
    await waitState(page,[3,1,null,3])
  }
  mode='normal';remote=r1;const obsoleteBefore=snapshotHits
  await manual(page);await status(page,'obsoleta')
  await page.waitForFunction(()=>!document.querySelector('#refreshRepertoire').disabled)
  assert.equal(snapshotHits,obsoleteBefore)
  remote=fixture(3,'Conflitto','Diverse')
  await manual(page);await status(page,'non riuscito')
  await page.waitForFunction(()=>!document.querySelector('#refreshRepertoire').disabled)
  await waitState(page,[3,1,null,3])
  console.log('RS05 OK - corruzione, interruzione, obsolescenza e conflitto non sostituiscono active')

  // A real unsaved administrative draft blocks application activation
  // even when the catalog is visible and a peer has downloaded a revision.
  await page.getByRole('button',{name:'Simula accesso',exact:true}).click()
  await page.getByText('Sessione attiva',{exact:false}).filter({visible:true}).first().waitFor()
  await page.click('#playlists')
  await page.getByRole('button',{name:'Sequenza prova · 1',exact:true}).click()
  await page.getByRole('button',{name:'Modifica',exact:true}).click()
  await page.fill('#lists input','Bozza locale')
  await library(page);await catalog(page,'Tre')
  await peer.bringToFront();await settings(peer)
  remote=r4;mode='normal';await manual(peer);await status(peer,'scaricato')
  await waitState(peer,[3,1,4,4])
  await page.bringToFront();await settings(page)
  await page.waitForFunction(()=>document.querySelector('#repertoireLocalStatus')?.textContent.includes('in attesa'))
  assert.ok(await page.locator('#refreshRepertoire').isDisabled())
  await library(page);await catalog(page,'Tre');await waitState(page,[3,1,4,4])
  await page.click('#playlists')
  await page.getByRole('button',{name:'Riprendi bozza',exact:true}).click()
  assert.equal(await page.inputValue('#lists input'),'Bozza locale')
  await page.getByRole('button',{name:'Scarta',exact:true}).click()
  await page.getByRole('dialog').getByRole('button',{name:'Scarta bozza',exact:true}).click()
  await library(page);await catalog(page,'Quattro');await waitState(page,[4,3,null,4])
  await peer.close()
  console.log('RS06 OK - bozza amministrativa preservata e promozione dopo scarto esplicito')

  // Go offline with the cached shell, and open a fresh controlled page.
  await page.close();await ctx.setOffline(true)
  const offline=await newPage();page=offline.page
  assert.ok(offline.response?.fromServiceWorker())
  await catalog(page,'Quattro');await page.click('#playlists')
  await page.getByRole('button',{name:'Sequenza prova · 1',exact:true}).click()
  await page.getByRole('button',{name:/Orbita Quattro/}).click()
  await page.waitForSelector('main:visible')
  assert.match(await page.textContent('article'),/Opale/)
  assert.equal(await page.textContent('#reset'),'-2')
  assert.deepEqual(errors,[])
  console.log('RS07 OK - nuova finestra PWA offline, repertorio e preferenze conservati')
} finally {
  if(held)held()
  await ctx?.close()
  await browser?.close()
  if(server) { server.closeAllConnections();await new Promise(r=>server.close(r)) }
  fs.rmSync(root,{recursive:true,force:true})
}
