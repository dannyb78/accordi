import { packageRuntimeFiles } from './repertoire-p04-files.mjs'

import assert from 'node:assert/strict'
import fs from 'node:fs'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {createServer} from 'node:http'
import {chromium} from 'playwright-core'

const uuid=n=>'a003a003-0e61-4ba0-9c31-'+String(n).padStart(12,'0')
const [east,west,south,north,song,extra,added]=[1,2,3,4,5,6,7].map(uuid)

function collection(collectionId,label,entries){
  const catalog=[],sources={}
  for(const [id,title,body] of entries){
    const path=`songs/${id}.crd`
    catalog.push({id,title,path})
    sources[path]=`{title:${title}}\n[C]${body}\n`
  }
  return {collectionId,label,catalog,sources}
}

const filler=Array.from({length:60},(_,i)=>[
  uuid(100+i),
  `Orbita ${String(i).padStart(2,'0')}`,
  'Studio'
])

const A=[
  collection(east,'Est',[
    [song,'Orbita','Corallo'],
    [extra,'Extra','Ritiro'],
    ...filler
  ]),
  collection(west,'Ovest',[
    [song,'Orbita','Basalto']
  ]),
  collection(south,'Sud',[])
]

const B=[
  collection(west,'Ovest',[
    [song,'Orbita','Basalto']
  ]),
  collection(north,'Nord',[]),
  collection(east,'Est nuova',[
    [song,'Orbita','Ambra'],
    [added,'Nuovo','Granito'],
    ...filler
  ])
]

const snapshot={
  schemaVersion:1,
  repertoireRevision:2,
  sourceRevision:'a'.repeat(40),
  collections:B
}

const root=fs.mkdtempSync('.repertoire-ui-')
let browser,server

try{
  for(const p of [
    'web','metadata.ts','collections.ts',
    'repertoire-loader.ts','repertoire.ts','repertoire-store.ts','repertoire-sync.ts','repertoire-session.ts',...packageRuntimeFiles,
    'music.ts','main.ts','playlist-ui.ts',
    'playlists.ts','preferences.ts',
    'playlist-store.ts','wake.ts',
    'style.css','index.html','package.json',
    'build-web.mjs'
  ])fs.cpSync(p,join(root,p),{recursive:true})

  const buildFile=join(root,'build-web.mjs')
  const buildCode=fs.readFileSync(buildFile,'utf8')
  assert.ok(buildCode.includes('const extra = {}'))
  fs.writeFileSync(buildFile,buildCode.replace('const extra = {}','const extra = {PLAYLIST_SIMULATION:true}'))

  const mainFile = join(root,'main.ts')
  const mainCode = fs.readFileSync(mainFile,'utf8').replace(/\r\n/g,'\n')
  const hookBoundary = '\n}\n\nconst persistentRepertoireEnabled'
  assert.ok(mainCode.includes(hookBoundary))
  fs.writeFileSync(mainFile,mainCode.replace(hookBoundary,`
Object.assign(window,{
  testStage:(s:unknown)=>repertoire.stage(s as Parameters<typeof repertoire.stage>[0]),
  testPending:()=>repertoire.hasPending(),
  testActivate:()=>activateRepertoireInLibrary()
})
${hookBoundary}`))

  fs.writeFileSync(
    join(root,'build-input.json'),
    JSON.stringify({collections:A,persistentRepertoire:true,playlistSnapshot:JSON.stringify({version:1,playlists:[{id:uuid(8),title:'Sequenza prova',songs:[{collectionId:east,songId:song},{collectionId:east,songId:extra},{collectionId:west,songId:song},{collectionId:east,songId:song}]}]}),preferenceSnapshot:JSON.stringify({version:1,preferences:[{collectionId:east,songId:song,transpose:-2,scrollPxPerSecond:35},{collectionId:west,songId:song,transpose:3}]})})
  )

  execFileSync(process.execPath,['build-web.mjs'],{
    cwd:root,
    env:{
      ...process.env,
      REPERTOIRE_BUILD_INPUT:'build-input.json'
    },
    stdio:'inherit'
  })

  const mime={
    js:'text/javascript',
    html:'text/html',
    css:'text/css',
    png:'image/png',
    webmanifest:'application/manifest+json'
  }

  // Count every shell request and deny network fallback during controlled probes.
  let denyShell=false,shellRequests=0
  server=createServer((req,res)=>{
    const path=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
    if(path==='index.html'){
      shellRequests++
      if(denyShell)return res.writeHead(503,{'Cache-Control':'no-store'}).end()
    }
    if(path.includes('..'))
      return res.writeHead(404).end()

    const file=join(root,'dist-web',path)
    if(!fs.existsSync(file)||!fs.statSync(file).isFile())
      return res.writeHead(404).end()

    res.writeHead(200,{
      'Content-Type':mime[path.split('.').pop()]||'application/octet-stream',
      'Cache-Control':'no-store'
    }).end(fs.readFileSync(file))
  })

  await new Promise(r=>server.listen(0,'127.0.0.1',r))

  browser=await chromium.launch({
    executablePath:process.env.CHROMIUM||'/usr/bin/chromium'
  })

  for(const width of [360,768,1280]){
    const ctx=await browser.newContext({
      viewport:{width,height:720},
      serviceWorkers:'block'
    })

    try{
      const page=await ctx.newPage()
      page.setDefaultTimeout(12000)

      await page.goto(
        'http://127.0.0.1:'+server.address().port+'/'
      )

      await page.waitForFunction(
        ()=>typeof window.testStage==='function'
      )

      const ids=()=>page.locator('#collection option')
        .evaluateAll(os=>os.map(o=>o.value))

      const rows=()=>page.locator('#results button')
        .evaluateAll(bs=>bs.map(b=>b.value))

      const read=id=>page.evaluate(id=>
        Array.from(document.querySelectorAll('#results button'))
          .find(b=>b.value===id).click(),id)

      const pending=()=>page.evaluate(()=>window.testPending())

      assert.deepEqual(await ids(),[east,west,south])

      await page.fill('#query','Orbita')
      await page.evaluate(()=>scrollTo(0,350))

      const offset=await page.evaluate(()=>scrollY)
      assert.ok(offset>0)

      await read(song)
      await page.waitForSelector('main:visible')
      assert.match(await page.textContent('article'),/Corallo/)

      await page.evaluate(s=>window.testStage(s),snapshot)

      assert.equal(await pending(),true)
      assert.equal(await page.evaluate(()=>window.testActivate()),false)
      assert.match(await page.textContent('article'),/Corallo/)
      assert.deepEqual(await ids(),[east,west,south])

      await page.getByRole('button',{name:'Libreria',exact:true}).click()
      await page.waitForSelector('#catalog:visible')
      await page.waitForFunction(()=>!window.testPending())

      assert.deepEqual(await ids(),[west,north,east])
      assert.equal(await page.inputValue('#collection'),east)
      assert.equal(
        await page.locator('#collection option:checked').textContent(),
        'Est nuova'
      )
      assert.equal(await page.inputValue('#query'),'Orbita')
      assert.equal(await page.evaluate(()=>scrollY),offset)

      assert.ok(!(await rows()).includes(extra))
      assert.ok((await rows()).includes(added))

      await read(song)
      await page.waitForSelector('main:visible')
      assert.match(await page.textContent('article'),/Ambra/)

      await page.getByRole('button',{name:'Libreria',exact:true}).click()
      await page.waitForSelector('#catalog:visible')

      await page.selectOption('#collection',west)
      await read(song)
      await page.waitForSelector('main:visible')
      assert.match(await page.textContent('article'),/Basalto/)

      await page.getByRole('button',{name:'Libreria',exact:true}).click()
      await page.waitForSelector('#catalog:visible')

      await page.selectOption('#collection',north)
      assert.deepEqual(await rows(),[])

      const rejected=await page.evaluate(s=>{
        try{
          window.testStage({...s,collections:[]})
          return false
        }catch{
          return true
        }
      },snapshot)

      assert.equal(rejected,true)
      assert.equal(await pending(),false)
      assert.deepEqual(await ids(),[west,north,east])

      await page.selectOption('#collection',east)
      await read(song)
      await page.waitForSelector('main:visible')
      assert.match(await page.textContent('article'),/Ambra/)

      console.log(width,'DL01-DL05, DL10 OK')
      const click=name=>page.getByRole('button',{
        name,exact:true
      }).click()

      const listRow=n=>page.locator('#lists button')
        .filter({hasText:new RegExp('^'+n+'\\. ')})

      const values=async(t,v)=>{
        assert.equal(Number(await page.textContent('#reset')),t)
        assert.equal(await page.inputValue('input[type=range]'),String(v))
        assert.equal(await page.textContent('#play'),'Avvia')
      }

      await page.reload()
      await page.waitForFunction(()=>typeof window.testStage==='function')
      assert.deepEqual(await ids(),[east,west,south])

      // DL06 - Continuita della playlist
      await click('Playlist')
      await click('Sequenza prova \u00b7 4')
      await listRow(1).click()
      await page.waitForSelector('main:visible')
      assert.match(await page.textContent('article'),/Corallo/)
      await values(-2,35)

      await page.evaluate(s=>window.testStage(s),snapshot)
      assert.equal(await pending(),true)
      assert.equal(await page.evaluate(()=>window.testActivate()),false)

      await click('Successivo \u203a')
      assert.match(await page.textContent('article'),/Ritiro/)
      assert.match(await page.textContent('#sequence'),/2 \/ 4/)
      assert.equal(await pending(),true)

      await click('Successivo \u203a')
      assert.match(await page.textContent('article'),/Basalto/)
      await values(3,28)
      assert.equal(await pending(),true)

      await click('Libreria')
      await page.waitForSelector('#catalog:visible')
      assert.equal(await pending(),false)

      console.log(width,'DL06 OK')

      // DL08 - Riferimento ritirato conservato
      await click('Playlist')
      await click('Sequenza prova \u00b7 4')

      assert.equal(await listRow(2).isDisabled(),true)
      const orphan=await listRow(2).textContent()
      assert.ok(orphan.includes('Non disponibile'))
      assert.ok(orphan.includes(east))
      assert.ok(orphan.includes(extra))

      console.log(width,'DL08 OK')

      // DL09 - Preferenze conservate e isolate
      await listRow(1).click()
      assert.match(await page.textContent('article'),/Ambra/)
      await values(-2,35)

      await click('Successivo \u203a')
      assert.match(await page.textContent('#sequence'),/3 \/ 4/)
      assert.match(await page.textContent('article'),/Basalto/)
      await values(3,28)

      await click('Successivo \u203a')
      assert.match(await page.textContent('#sequence'),/4 \/ 4/)
      assert.match(await page.textContent('article'),/Ambra/)
      await values(-2,35)

      console.log(width,'DL09 OK')

      // DL07 - Protezione della bozza
      await page.reload()
      await page.waitForFunction(()=>typeof window.testStage==='function')
      await click('Impostazioni')
      await click('Simula accesso')
      await page.getByText('Sessione attiva',{exact:false})
        .filter({visible:true}).first().waitFor()

      await click('Playlist')
      await click('Sequenza prova \u00b7 4')
      await click('Modifica')
      await page.fill('#lists input','Bozza locale')

      await page.evaluate(s=>window.testStage(s),snapshot)
      await click('Libreria')
      await page.waitForSelector('#catalog:visible')

      assert.equal(await pending(),true)
      assert.equal(await page.evaluate(()=>window.testActivate()),false)
      assert.deepEqual(await ids(),[east,west,south])

      await click('Playlist')
      await click('Riprendi bozza')
      assert.equal(await page.inputValue('#lists input'),'Bozza locale')

      await click('Scarta')
      await click('Scarta bozza')
      await click('Libreria')
      await page.waitForSelector('#catalog:visible')

      assert.equal(await pending(),false)
      assert.deepEqual(await ids(),[west,north,east])

      console.log(width,'DL07 OK')

      // DL11 - Cronologia da playlist a lettore
      await page.reload()
      await page.waitForFunction(()=>typeof window.testStage==='function')

      await read(song)
      assert.match(await page.textContent('article'),/Corallo/)
      await click('Playlist')

      await page.evaluate(s=>window.testStage(s),snapshot)
      assert.equal(await pending(),true)

      await page.goBack()
      await page.waitForSelector('main:visible')
      assert.match(await page.textContent('article'),/Corallo/)
      assert.equal(await pending(),true)
      assert.deepEqual(await ids(),[east,west,south])

      await click('Libreria')
      await page.waitForSelector('#catalog:visible')
      assert.equal(await pending(),false)

      await read(song)
      assert.match(await page.textContent('article'),/Ambra/)

      console.log(width,'DL11 OK')
    }finally{
      await ctx.close()
    }
  }

  // I02.5e.1: real application bootstrap with real IndexedDB and SW cache.
  // Synthetic records only, no GitHub credentials or remote writes.
  const ctx=await browser.newContext({viewport:{width:360,height:720},serviceWorkers:'allow'})
  try{
    let page=await ctx.newPage()
    page.setDefaultTimeout(12000)
    const url='http://127.0.0.1:'+server.address().port+'/'
    const ready=async()=>{
      await page.waitForFunction(()=>typeof window.testStage==='function' &&
        !document.querySelector('#catalog').hasAttribute('aria-busy'))
    }
    const ids=()=>page.locator('#collection option').evaluateAll(os=>os.map(o=>o.value))
    const record=async (revision,collections)=>page.evaluate(async ({revision,collections})=>{
      const sourceRevision='a'.repeat(40)
      const bytes=new TextEncoder().encode(JSON.stringify({
        schemaVersion:1,repertoireRevision:revision,sourceRevision,collections
      }))
      const sha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),
        b=>b.toString(16).padStart(2,'0')).join('')
      return {manifest:{schemaVersion:1,repertoireRevision:revision,sourceRevision,
        snapshot:{path:'snapshots/'+revision+'/repertoire.json',sha256,bytes:bytes.length}},
        bytes:Array.from(bytes)}
    },{revision,collections})
    const write=records=>page.evaluate(records=>new Promise((resolve,reject)=>{
      const req=indexedDB.open('chords-repertoire',1)
      req.onerror=()=>reject(req.error)
      req.onsuccess=()=>{
        const db=req.result
        const tx=db.transaction(['snapshots','state'],'readwrite')
        for(const [key,value] of Object.entries(records)){
          const store=tx.objectStore(key==='highWater'?'state':'snapshots')
          if(value===null)store.delete(key)
          else if(key==='highWater')store.put(value,key)
          else store.put({...value,bytes:new Uint8Array(value.bytes)},key)
        }
        tx.oncomplete=()=>{db.close();resolve()}
        tx.onabort=()=>{db.close();reject(tx.error)}
      }
    }),records)
    const reload=async()=>{await page.reload();await ready()}
    const readSong=async()=>{
      await page.selectOption('#collection',east)
      await page.locator('#results button').evaluateAll((buttons,id)=>buttons.find(b=>b.value===id).click(),song)
      await page.waitForSelector('main:visible')
    }
    const library=async()=>{
      await page.getByRole('button',{name:'Libreria',exact:true}).click()
      await page.waitForSelector('#catalog:visible')
    }
    await page.goto(url);await ready()
    assert.deepEqual(await ids(),[east,west,south])
    // Wait for installation/activation AND the offline-check reply.
    // The worker deliberately does not claim the initial client.
    await page.waitForFunction(async()=>{
      const registration=await navigator.serviceWorker.getRegistration()
      return registration?.active?.state==='activated' &&
        !registration.installing && !registration.waiting &&
        document.querySelector('#offline')?.textContent==='Disponibile offline'
    })
    // As in REAL03, deny the shell at the server itself. A successful response
    // with an exact controller and zero shell requests proves worker navigation,
    // even if Playwright's fromServiceWorker flag is not set by Chromium.
    // Open a replacement tab before closing the old one; bounded retries cover
    // the activation/client handover without claiming clients or changing the app.
    const openControlled=async label=>{
      let last
      denyShell=true
      try{
        const next=await ctx.newPage()
        next.setDefaultTimeout(12000)
        await page.close()
        page=next
        for(let attempt=1;attempt<=3;attempt++){
          const count=shellRequests
          let response,navigationError
          try{response=await page.goto(url)}catch(e){navigationError=String(e)}
          if(response?.ok()){
            await ready()
            await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:2000}).catch(()=>{})
            last=await page.evaluate(async()=>{
              const registration=await navigator.serviceWorker.getRegistration()
              const cacheNames=await caches.keys()
              const cachedIndex=!!(await caches.match(new URL('index.html',location.href)))
              return {url:location.href,scope:registration?.scope,active:registration?.active?.state,
                controller:navigator.serviceWorker.controller?.scriptURL??null,cacheNames,cachedIndex,
                online:navigator.onLine}
            })
          }else last={navigationError}
          last={...last,attempt,status:response?.status()??null,
            playwrightSW:!!response?.fromServiceWorker(),shellRequests:shellRequests-count}
          console.log(label+' worker evidence',JSON.stringify(last))
          if(response?.ok()&&last.url===url&&last.scope===url&&last.active==='activated'&&
            last.controller===new URL('sw.js',url).href&&last.cachedIndex&&last.shellRequests===0)return
          if(attempt<3){
            const replacement=await ctx.newPage()
            replacement.setDefaultTimeout(12000)
            await page.close()
            page=replacement
            await new Promise(r=>setTimeout(r,250))
          }
        }
        assert.fail(label+': navigazione da worker non verificata '+JSON.stringify(last))
      }finally{denyShell=false}
    }
    await openControlled('IL01')
    assert.deepEqual(await ids(),[east,west,south])
    console.log('IL01 OK - avvio iniziale e worker attivo')

    const previousCollections=structuredClone(A)
    previousCollections[0].label='Est precedente'
    previousCollections[0].sources['songs/'+song+'.crd']='{title:Orbita}\n[C]Indaco\n'
    const r1=await record(1,previousCollections),r2=await record(2,B),r3=await record(3,A)
    await write({active:r2,previous:r1,pending:r3,highWater:{revision:3,sha256:r3.manifest.snapshot.sha256}})
    await reload()
    assert.deepEqual(await ids(),[west,north,east])
    await readSong()
    assert.match(await page.textContent('article'),/Ambra/)
    assert.equal(Number(await page.textContent('#reset')),-2)
    assert.equal(await page.inputValue('input[type=range]'),'35')
    // Reload on song history: resolve using persisted snapshot before restoreView.
    await reload()
    assert.match(await page.textContent('article'),/Ambra/)
    await library()
    assert.deepEqual(await ids(),[west,north,east])
    console.log('IL02 OK - active persistita prima del ripristino cronologia e preferenze')

    const state=()=>page.evaluate(()=>new Promise((resolve,reject)=>{
      const req=indexedDB.open('chords-repertoire',1)
      req.onerror=()=>reject(req.error)
      req.onsuccess=()=>{
        const db=req.result,tx=db.transaction(['snapshots','state'],'readonly')
        const snapshots=tx.objectStore('snapshots')
        const pending=snapshots.get('pending'),active=snapshots.get('active')
        const previous=snapshots.get('previous'),high=tx.objectStore('state').get('highWater')
        tx.oncomplete=()=>{db.close();resolve([active.result?.manifest.repertoireRevision,
          previous.result?.manifest.repertoireRevision,pending.result?.manifest.repertoireRevision,
          high.result?.revision])}
        tx.onabort=()=>{db.close();reject(tx.error)}
      }
    }))
    assert.deepEqual(await state(),[2,1,3,3])
    console.log('IL03 OK - avvio e ritorno in libreria non promuovono pending implicita')

    await ctx.setOffline(true)
    await openControlled('IL04')
    assert.equal(await page.evaluate(()=>navigator.onLine),false)
    assert.deepEqual(await ids(),[west,north,east])
    await readSong();assert.match(await page.textContent('article'),/Ambra/)
    await library()
    console.log('IL04 OK - riapertura app PWA offline con active persistita')

    const damaged2={...r2,bytes:[...r2.bytes]};damaged2.bytes[0]^=1
    await write({active:damaged2})
    await reload()
    assert.deepEqual(await ids(),[east,west,south])
    await readSong();assert.match(await page.textContent('article'),/Indaco/)
    await library()
    assert.deepEqual(await state(),[2,1,3,3])
    console.log('IL05 OK - active corrotta: fallback previous offline senza scritture')

    const damaged1={...r1,bytes:[...r1.bytes]};damaged1.bytes[0]^=1
    await write({previous:damaged1})
    await reload()
    assert.deepEqual(await ids(),[east,west,south])
    await readSong();assert.match(await page.textContent('article'),/Corallo/)
    await library()
    assert.deepEqual(await state(),[2,1,3,3])
    console.log('IL06 OK - entrambe corrotte: snapshot incorporato offline; highWater invariata')

    await write({active:r2,previous:r1})
    await page.addInitScript(()=>{IDBFactory.prototype.open=()=>{throw new DOMException('Injected storage failure','SecurityError')}})
    await reload()
    assert.deepEqual(await ids(),[east,west,south])
    console.log('IL07 OK - storage indisponibile: avvio da snapshot incorporato')

    const stalled=await ctx.newPage()
    try{
      await stalled.addInitScript(()=>{IDBFactory.prototype.open=()=>({})})
      await stalled.goto(url)
      await stalled.waitForFunction(()=>typeof window.testStage==='function' &&
        !document.querySelector('#catalog').hasAttribute('aria-busy'))
      assert.deepEqual(await stalled.locator('#collection option').evaluateAll(os=>os.map(o=>o.value)),
        [east,west,south])
      console.log('IL08 OK - storage senza risposta: fallback entro timeout')
    }finally{await stalled.close()}
  }finally{await ctx.close()}

}finally{
  await browser?.close()
  if(server)await new Promise(r=>server.close(r))
  fs.rmSync(root,{recursive:true,force:true})
}
