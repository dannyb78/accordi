// D73: PWA effettiva schema 2, D21 e IndexedDB nativo. Tutta la rete è simulata.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {applicationFiles} from './build-release.mjs'
import {version2,encoded,ids} from './repertoire-p02-fixtures.mjs'
import {resource} from './pwa-test-fixture.mjs'

const tmp=fs.mkdtempSync('.editor-pwa-')
const origin='https://editor-crd.invalid', api='https://api.github.com/repos/dannyb78/accordi/'
const token='editor-sintetico-'+crypto.randomUUID()
const sha=s=>createHash('sha1').update(s).digest('hex')
const initial=version2()
const refs=[ids.b1,ids.a1].map(collectionId=>({collectionId,songId:ids.song1}))
for(const ref of refs){
  const c=initial.collections.find(c=>c.collectionId===ref.collectionId)
  c.sources['songs/Esercizio.crd']='{title: Esercizio}\n[C]Testo sintetico '+c.label+'\n'
}
const playlist=JSON.stringify({version:1,playlists:[{id:ids.unknown,title:'Percorso editor',songs:refs}]})
const preferences=JSON.stringify({version:1,preferences:[]})
const docs=new Map(),registries=new Map()
for(const c of initial.collections){
  const root='songs/test/'+c.label
  registries.set(root+'/song-ids.json',JSON.stringify(c.catalog.map(s=>[s.id,s.path])))
  for(const [path,raw] of Object.entries(c.sources))docs.set(root+'/'+path.slice(6),raw)
}
registries.set('packages.json',JSON.stringify({version:1,packages:initial.packages.map(p=>({...p,status:'active'}))}))
registries.set('collections.json',JSON.stringify(initial.collections.map(c=>({collectionId:c.collectionId,packageId:c.packageId,root:'songs/test/'+c.label,status:'active'}))))
registries.set('repertoire-scope.json',JSON.stringify({version:1,collections:initial.collections.map(c=>c.collectionId)}))
const originalRegistries=[...registries]
const first=encoded(initial)
let published=first, pipelineFailure=false, puts=0, head='a'.repeat(40), browser
let holdPut=false, releasePut, putFinished
try {
  for(const name of applicationFiles){
    fs.mkdirSync(join(tmp,name,'..'),{recursive:true})
    fs.copyFileSync(name,join(tmp,name))
  }
  // Nessuna autorizzazione amministrativa fuori dall'origine sintetica.
  const store=join(tmp,'playlist-store.ts')
  fs.writeFileSync(store,fs.readFileSync(store,'utf8').replace('enabled && location.protocol', "enabled && location.origin==='https://editor-crd.invalid' && location.protocol"))
  fs.writeFileSync(join(tmp,'input.json'),JSON.stringify({
    collections:initial.collections,packageRepertoire:true,persistentRepertoire:true,
    repertoireInitialText:new TextDecoder().decode(first.bytes),repertoireInitialManifest:first.manifest,
    repertoireBaseUrl:origin+'/repertoire/',playlistSnapshot:playlist,preferenceSnapshot:preferences,
    playlistAdmin:true,liveSharedData:true,fixtureRelease:true
  }))
  execFileSync(process.execPath,['build-web.mjs'],{cwd:tmp,env:{...process.env,REPERTOIRE_BUILD_INPUT:'input.json',CHORDS_RELEASE:'editor-synthetic'},stdio:'inherit'})
  if(!process.argv.includes('--build-only')){
    browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'})
    const ctx=await browser.newContext({viewport:{width:1280,height:800},serviceWorkers:'block'})
    const errors=[]
    await ctx.addInitScript(()=>{
      let offset=0
      const now=performance.now.bind(performance)
      Object.defineProperty(performance,'now',{value:()=>now()+offset})
      window.advanceSync=()=>{offset+=301000;window.dispatchEvent(new Event('online'))}
      let wallOffset=0
      const wallNow=Date.now.bind(Date)
      Date.now=()=>wallNow()+wallOffset
      window.expireSession=()=>{wallOffset+=9*60*60*1000}
    })
    await ctx.route('**/*',async route=>{
      const req=route.request(),url=new URL(req.url())
      const reply=(json,status=200)=>route.fulfill({json,status,headers:{'Access-Control-Allow-Origin':origin}})
      if(url.origin===origin){
        if(url.pathname==='/repertoire/manifest.json')return pipelineFailure?reply({},503):reply(published.manifest)
        if(url.pathname==='/repertoire/'+published.manifest.snapshot.path)return route.fulfill({body:Buffer.from(published.bytes),contentType:'application/json'})
        return route.fulfill(resource(join(tmp,'dist-web'),url.pathname))
      }
      if(req.url()==='https://api.github.com/user'){
        assert.equal(req.headers().authorization,'Bearer '+token)
        return reply({login:'dannyb78'})
      }
      assert.ok(req.url().startsWith(api),'Destinazione inattesa: '+url.origin)
      const endpoint=decodeURIComponent(url.pathname.slice(new URL(api).pathname.length))
      if(endpoint==='git/ref/heads/main'){
        assert.equal(req.headers().authorization,'Bearer '+token)
        return reply({object:{sha:head}})
      }
      assert.ok(endpoint.startsWith('contents/'))
      const path=endpoint.slice(9)
      const shared=path==='playlists.json'?playlist:path==='preferences.json'?preferences:undefined
      if(shared!==undefined){
        assert.equal(req.method(),'GET')
        return reply({type:'file',path,encoding:'base64',sha:sha(shared),content:Buffer.from(shared).toString('base64')})
      }
      assert.equal(req.headers().authorization,'Bearer '+token)
      const raw=registries.get(path)??docs.get(path)
      assert.notEqual(raw,undefined,'Percorso Git inatteso: '+path)
      if(req.method()==='PUT'){
        assert.ok(docs.has(path)&&!registries.has(path))
        const body=req.postDataJSON()
        assert.equal(body.branch,'main')
        if(body.sha!==sha(raw))return reply({},409)
        puts++;const saved=Buffer.from(body.content,'base64').toString('utf8')
        docs.set(path,saved);head=sha(head+saved)
        if(holdPut){
          await new Promise(resolve=>{releasePut=resolve})
          try {await reply({content:{path,sha:sha(saved)},commit:{sha:head}})}
          catch(error){if(!/abort|cancel|closed|intercept|target/i.test(String(error)))throw error}
          finally {putFinished?.()}
          return
        }
        return reply({content:{path,sha:sha(saved)},commit:{sha:head}})
      }
      assert.equal(req.method(),'GET')
      assert.equal(url.searchParams.get('ref'),head)
      return reply({type:'file',path,sha:sha(raw),encoding:'base64',size:Buffer.byteLength(raw),content:Buffer.from(raw).toString('base64')})
    })
    const page=await ctx.newPage()
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(15000)
    const click=name=>page.getByRole('button',{name,exact:true}).click()
    const editor=page.locator('#crdEditor')
    const save=editor.getByRole('button',{name:'Salva',exact:true})
    const status=editor.locator('.crd-editor-status')
    const db=()=>page.evaluate(async()=>{
      const database=await new Promise((ok,no)=>{const r=indexedDB.open('chords-repertoire-v2');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
      try {
        const tx=database.transaction(['snapshots','state'],'readonly')
        const get=(store,key)=>new Promise((ok,no)=>{const r=tx.objectStore(store).get(key);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
        return await Promise.all([get('snapshots','active'),get('snapshots','previous'),get('snapshots','pending'),get('state','highWater')])
      }finally{database.close()}
    })
    const waitDB=async predicate=>{
      for(let i=0;i<100;i++){const value=await db();if(predicate(value))return value;await new Promise(r=>setTimeout(r,100))}
      throw Error('Stato IndexedDB atteso non raggiunto')
    }
    await page.goto(origin+'/')
    await page.waitForSelector('#package:visible')
    await click('Playlist')
    await click('Percorso editor · 2')
    await page.locator('#lists button').filter({hasText:'B · B1'}).click()
    await page.waitForSelector('main:visible')
    assert.ok(await page.locator('#editCrd').isHidden())
    await click('Impostazioni')
    await page.locator('input[type=password]').fill(token)
    await click('Accedi')
    await page.getByText('Sessione attiva',{exact:false}).first().waitFor()
    await click('Libreria')
    const before=await waitDB(v=>v[0]?.manifest?.repertoireRevision===7&&!v[2])
    await click('Playlist')
    await click('Percorso editor · 2')
    await page.locator('#lists button').filter({hasText:'B · B1'}).click()
    await page.waitForSelector('main:visible')
    await page.locator('#toggleChords').click()
    assert.ok(await page.locator('#editCrd').isHidden())
    await page.locator('#toggleChords').click()
    await page.locator('#notation').click()
    const zero=await page.locator('main article').innerHTML()
    const notation=await page.locator('#notation').getAttribute('data-notation')
    await page.locator('#up').click()
    const transpose=await page.locator('#reset').textContent()
    await page.locator('#play').click()
    await page.locator('#editCrd').click()
    await page.waitForFunction(()=>document.querySelector('#crdText').value.includes('B1'))
    assert.equal(await editor.locator('article').innerHTML(),zero)
    assert.equal(await page.locator('#play').textContent(),'Avvia')
    const firstDraft='{title: Primo editato}\n[C]Prima bozza [NonAccordo]Prova'
    await editor.locator('#crdText').fill(firstDraft)
    assert.ok(await save.isEnabled())
    assert.equal(await page.evaluate(()=>!window.dispatchEvent(new Event('beforeunload',{cancelable:true}))),true)
    await page.evaluate(()=>history.back())
    await click('Continua a modificare')
    assert.equal(await editor.locator('#crdText').inputValue(),firstDraft)
    assert.equal(await page.locator('#reset').textContent(),transpose)
    await ctx.setOffline(true)
    await page.waitForFunction(()=>document.querySelector('#crdEditor .crd-primary').disabled)
    assert.ok(await save.isDisabled())
    assert.equal(await editor.locator('#crdText').inputValue(),firstDraft)
    await ctx.setOffline(false)
    await editor.getByLabel('Token GitHub').fill(token)
    await click('Accedi di nuovo')
    await save.click()
    await status.filter({hasText:'Salvato su GitHub'}).waitFor()
    assert.equal(puts,1)
    assert.deepEqual(await db(),before,'Il salvataggio CRD non scrive IndexedDB')
    await click('‹ Lettore')
    await editor.waitFor({state:'hidden'})
    assert.equal(await page.locator('#reset').textContent(),transpose)
    assert.equal(await page.locator('#notation').getAttribute('data-notation'),notation)
    assert.match(await page.locator('main article').textContent(),/Prima bozza/)
    await click('Successivo ›')
    await page.locator('#editCrd').click()
    await page.waitForFunction(()=>document.querySelector('#crdText').value.includes('A1'))
    await editor.locator('#crdText').fill('{title: Secondo editato}\n[E]Seconda bozza')
    await save.click()
    await status.filter({hasText:'Salvato su GitHub'}).waitFor()
    await click('‹ Lettore')
    await editor.waitFor({state:'hidden'})
    assert.match(await page.locator('main article').textContent(),/Seconda bozza/)
    await click('‹ Precedente')
    assert.match(await page.locator('main article').textContent(),/Prima bozza/)
    assert.equal(puts,2)
    assert.deepEqual([...registries],originalRegistries)
    assert.deepEqual(await db(),before)
    // Pipeline fallita: nessun cambiamento dello snapshot e overlay ancora visibile.
    pipelineFailure=true
    const failed=page.waitForResponse(r=>r.url()===origin+'/repertoire/manifest.json'&&r.status()===503)
    await page.evaluate(()=>window.advanceSync())
    await failed
    // Allow the failure's async reconciliation to finish before the next refresh.
    await page.waitForTimeout(500)
    assert.deepEqual(await db(),before)
    assert.match(await page.locator('main article').textContent(),/Prima bozza/)
    // Snapshot incompatibile scaricato mentre la bozza playlist è aperta.
    await page.locator('#editCrd').click()
    await page.waitForFunction(()=>document.querySelector('#crdText').value.includes('Prima bozza'))
    await editor.locator('#crdText').fill('{title: Non salvare}')
    const next=structuredClone(initial)
    next.repertoireRevision=8
    next.collections.find(c=>c.collectionId===ids.b1).sources['songs/Esercizio.crd']='{title: Esercizio}\n[C]Revisione remota'
    published=encoded(next);pipelineFailure=false
    await page.evaluate(()=>window.advanceSync())
    await waitDB(v=>v[2]?.manifest?.repertoireRevision===8)
    assert.deepEqual((await db())[0],before[0])
    await page.evaluate(()=>history.back())
    await click('Continua a modificare')
    assert.equal(await editor.locator('#crdText').inputValue(),'{title: Non salvare}')
    await click('‹ Lettore')
    await click('Esci senza salvare')
    await editor.waitFor({state:'hidden'})
    assert.match(await page.locator('main article').textContent(),/Prima bozza/)
    await click('Libreria')
    await waitDB(v=>v[0]?.manifest?.repertoireRevision===8&&!v[2])
    await click('Playlist')
    await click('Percorso editor · 2')
    await page.locator('#lists button').filter({hasText:'B · B1'}).click()
    assert.match(await page.locator('main article').textContent(),/Revisione remota/)
    assert.ok(await page.locator('#crdOverlayStatus').isHidden())
    assert.equal(puts,2)
    assert.deepEqual(errors,[])
    assert.ok(!JSON.stringify(await page.evaluate(()=>[Object.entries(localStorage),Object.entries(sessionStorage),history.state])).includes(token))
    // Scadenza D21 mentre un PUT già ricevuto dal server è ancora in corso.
    const waitPut=async count=>{
      for(let i=0;i<150;i++){if(puts===count&&releasePut)return;await new Promise(r=>setTimeout(r,100))}
      throw Error('PUT sospeso non raggiunto')
    }
    await page.locator('#editCrd').click()
    await click('Apri versione Git corrente')
    const expiryDraft='{title: Scadenza durante PUT}'
    await editor.locator('#crdText').fill(expiryDraft)
    holdPut=true;releasePut=undefined
    await save.click();await waitPut(3)
    await page.evaluate(()=>window.expireSession())
    await editor.getByLabel('Token GitHub').waitFor()
    const finished=new Promise(resolve=>{putFinished=resolve})
    releasePut();await finished;holdPut=false
    await status.filter({hasText:'Esito non confermato'}).waitFor()
    assert.equal(await editor.locator('#crdText').inputValue(),expiryDraft)
    assert.ok(await save.isDisabled())
    await editor.getByLabel('Token GitHub').fill(token)
    await click('Accedi di nuovo')
    await click('Verifica esito')
    await status.filter({hasText:'Contenuto presente'}).waitFor()
    assert.equal(puts,3)
    // Chiusura forzata della pagina: nessuna coda persistente, né replay.
    await editor.locator('#crdText').fill('{title: Chiusura durante PUT}')
    holdPut=true;releasePut=undefined
    await save.click();await waitPut(4)
    assert.equal(await page.evaluate(()=>!window.dispatchEvent(new Event('beforeunload',{cancelable:true}))),true)
    const closedResponse=new Promise(resolve=>{putFinished=resolve})
    await page.close({runBeforeUnload:false})
    releasePut();await closedResponse;holdPut=false
    const reopened=await ctx.newPage()
    await reopened.goto(origin+'/')
    await reopened.waitForSelector('#package:visible')
    assert.ok(await reopened.locator('#editCrd').isHidden())
    assert.equal(puts,4)
    assert.ok(!JSON.stringify(await reopened.evaluate(()=>[Object.entries(localStorage),Object.entries(sessionStorage),history.state])).includes('Chiusura durante PUT'))
    assert.deepEqual([...registries],originalRegistries)
    await ctx.close()
    console.log('EDITOR PWA D21 / IDB / PLAYLIST / PUT EXPIRY / CLOSE OK')
  }
}finally{await browser?.close();fs.rmSync(tmp,{recursive:true,force:true})}
