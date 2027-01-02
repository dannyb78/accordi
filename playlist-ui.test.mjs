import fs from 'node:fs'
import {createServer} from 'node:http'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {buildMulti} from './multi.test.mjs'
import {fake} from './wake.test.mjs'
import {loadCollections} from './collections.mjs'
import {serializePreferences} from './preferences.ts'
import {serializePlaylists} from './playlists.ts'
import {compileFixture,serveFixture,openOffline,resource as fixtureResource} from './pwa-test-fixture.mjs'

// Tutto sotto dist, mai nel pacchetto della demo.
buildMulti('dist/preferences',false)
const root = 'dist/preferences/'
const sets = loadCollections(root)
const ref = i=>({collectionId:sets[i].collectionId,songId:sets[0].catalog.find(s=>s.title==='Prima luce').id})
const snapshot = serializePlaylists({version:1,playlists:[
  {title:'Tra mare e montagna',id:crypto.randomUUID(),songs:[ref(0),ref(2),ref(1),ref(0)]},
  ...[1,2].map(()=>({title:'Prove',id:crypto.randomUUID(),songs:[]}))
]})
const music = serializePreferences({version:1,preferences:[
  {...ref(0),transpose:-2,scrollPxPerSecond:35},
  {...ref(1),transpose:3},
  {collectionId:sets[0].collectionId,songId:sets[0].catalog.find(s=>s.title.startsWith('Studio 01')).id,scrollPxPerSecond:90}
]})
fs.writeFileSync(root+'preferences.json',music)
fs.writeFileSync(root+'playlists.json',snapshot)
compileFixture('dist/preferences-simulation',{dataRoot:root,simulation:true})
compileFixture('dist/preferences-api',{dataRoot:root,api:true,legacyProbe:true})
const assets = 'dist/preferences-api/dist-web'
const simulation = 'dist/preferences-simulation/dist-web'
const resource = path=>fixtureResource(assets,path)
const browser = await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium'})
const server = createServer((req,res)=>{
  const item = resource(req.url)
  res.writeHead(item.status || 200,{'Content-Type':item.contentType || 'text/plain'})
  res.end(item.body)
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const local = 'http://127.0.0.1:'+server.address().port+'/'
const simulationServer = await serveFixture(simulation)
const secure = 'https://m03.invalid/'
const token = 'finto-'+crypto.randomUUID()

// Nessuna richiesta esterna. Intercettazione anche per URL inattesi.
async function mock(page) {
  const state = {puts:0,version:1,doc:snapshot,error:0}
  state.music = {version:10,puts:0,doc:music}
  const sha = ()=>state.version.toString(16).padStart(40,'0')
  await page.route('**/*',async route=>{
    const req = route.request()
    const url = req.url()
    if (url.startsWith(secure)) return route.fulfill(resource(new URL(url).pathname))
    const endpoint = 'https://api.github.com/repos/dannyb78/accordi/contents/playlists.json'
    const reply = (json,status=200)=>route.fulfill({json,status,headers:{'Access-Control-Allow-Origin':'*'}})
    if (url==='https://api.github.com/user') return reply({login:state.wrong?'altro':'dannyb78'})
    if (!req.headers().authorization && req.method()==='GET') {
      if (url===endpoint+'?ref=main')
        return reply({type:'file',path:'playlists.json',encoding:'base64',sha:sha(),content:Buffer.from(state.doc).toString('base64')})
      if (url===endpoint.replace('playlists.json','preferences.json')+'?ref=main')
        return reply({type:'file',path:'preferences.json',encoding:'base64',sha:state.music.version.toString(16).padStart(40,'f'),content:Buffer.from(state.music.doc).toString('base64')})
    }
    assert.equal(req.headers().authorization,'Bearer '+token)
    if (url.includes('/contents/preferences.json')) {
      const file = endpoint.replace('playlists.json','preferences.json')
      const pref = state.music
      const rev = ()=>pref.version.toString(16).padStart(40,'f')
      if (req.method()==='GET') {
        assert.equal(url,file+'?ref=main')
        if (pref.offline) return route.abort()
        return reply({type:'file',path:'preferences.json',encoding:'base64',sha:rev(),content:Buffer.from(pref.doc).toString('base64')})
      }
      assert.equal(req.method(),'PUT')
      assert.equal(url,file)
      const body = req.postDataJSON()
      assert.equal(body.sha,rev())
      assert.equal(body.branch,'main')
      pref.puts++
      if (pref.reject) return reply({},pref.reject)
      if (pref.wait) await pref.wait
      pref.version++
      pref.doc = Buffer.from(body.content,'base64').toString()
      if (pref.lost) return route.abort()
      return reply({content:{path:'preferences.json',sha:rev()},commit:{sha:'c'.repeat(40)}})
    }
    if (req.method()==='GET') {
      assert.equal(url,endpoint+'?ref=main')
      if (state.error) return reply({},state.error)
      return reply({type:'file',path:'playlists.json',encoding:'base64',sha:sha(),content:Buffer.from(state.doc).toString('base64')})
    }
    assert.equal(req.method(),'PUT')
    assert.equal(url,endpoint)
    const body = req.postDataJSON()
    assert.equal(body.sha,sha())
    assert.equal(body.branch,'main')
    state.puts++
    if (state.reject) return reply({},state.reject)
    state.version++
    state.doc = Buffer.from(body.content,'base64').toString()
    if (state.lost) return route.abort()
    return reply({content:{path:'playlists.json',sha:sha()},commit:{sha:'a'.repeat(40)}})
  })
  return state
}

// D65: fixture v2 su API interamente intercettata, senza modificare i casi v1.
async function checkSets(width) {
  const page = await browser.newPage({viewport:{width,height:800},serviceWorkers:'block',acceptDownloads:true})
  page.setDefaultTimeout(5000)
  page.on('pageerror',err=>{throw err})
  await page.addInitScript(fake)
  const state = await mock(page)
  const original = JSON.parse(snapshot).playlists[0]
  const ids = Array.from({length:3},()=>crypto.randomUUID())
  const doc = {version:2,playlists:[{id:original.id,title:'D65 sintetica',sets:[
    {id:ids[0],title:'Primo',songs:[ref(0),ref(2)]},
    {id:ids[1],title:'Vuoto',songs:[]},
    {id:ids[2],title:'Ultimo',songs:[ref(1),ref(0)]}
  ]}]}
  state.doc = JSON.stringify(doc)
  const click = name=>page.getByRole('button',{name,exact:true}).click()
  const checkText = text=>page.getByText(text,{exact:false}).filter({visible:true}).first().waitFor()
  try {
    // T19: adattatore v1 reale, trasporto API simulato, nessun PUT su v2.
    state.doc=snapshot
    await page.goto(secure)
    await page.waitForFunction(()=>typeof window.d65LegacyStore==='function')
    await page.evaluate(async({snapshot,token})=>{
      const legacy=window.d65LegacyStore(JSON.parse(snapshot),false,true)
      window.d65Legacy=legacy
      window.d65Original=await legacy.login(token)
    },{snapshot,token})
    state.doc=JSON.stringify(doc)
    state.version++
    const legacyResult=await page.evaluate(async()=>{
      const legacy=window.d65Legacy, original=window.d65Original
      const draft=structuredClone(original.document)
      draft.playlists[0].title='Non sovrascrivere'
      const rejects=async fn=>{try{await fn();return false}catch{return true}}
      const result=[await rejects(()=>legacy.readPublic()),await rejects(()=>legacy.read()),await rejects(()=>legacy.save(draft,original.sha))]
      legacy.logout()
      delete window.d65Legacy
      delete window.d65Original
      return result
    })
    assert.deepEqual(legacyResult,[true,true,true])
    assert.equal(state.puts,0)
    assert.deepEqual(JSON.parse(state.doc),doc)
    await click('Impostazioni')
    await page.fill('#lists input[type=password]',token)
    await click('Accedi')
    await checkText('Sessione attiva')
    await click('Playlist')
    await click('D65 sintetica · 4')
    await page.locator('#lists button').filter({hasText:'Prima luce'}).first().click()
    await values(page,-2,35)
    await click('Successivo ›')
    await checkText('3 / 4')
    await values(page,3,15)
    await click('Successivo ›')
    await checkText('4 / 4')
    await values(page,-2,35)
    await page.goBack()
    await page.locator('[data-set-id="'+ids[2]+'"]').waitFor()
    assert.equal(await page.evaluate(()=>document.activeElement?.dataset.setId),ids[2])
    await page.goForward()
    await checkText('4 / 4')
    await values(page,-2,35)
    await page.click('#back')
    await page.locator('[data-set-id="'+ids[2]+'"]').waitFor()
    assert.equal(await page.evaluate(()=>document.activeElement?.dataset.setId),ids[2])
    const download = page.waitForEvent('download')
    await click('Esporta playlist')
    const file = await download
    const exported = JSON.parse(fs.readFileSync(await file.path(),'utf8'))
    assert.deepEqual(exported,doc)
    assert.equal(state.puts,0)
    await click('Modifica')
    const sections = page.locator('#lists section')
    // A01: nomi effettivi nel tree accessibile, incluse occorrenze ripetute e Set vuoti.
    for (const [i,title] of ['Primo','Vuoto','Ultimo'].entries()) {
      const context='Set '+(i+1)+' · '+title
      const region=page.getByRole('region',{name:context,exact:true})
      assert.equal(await region.count(),1)
      for(const name of ['Sposta in alto '+context,'Sposta in basso '+context,'Elimina '+context,'Aggiungi brano a '+context])
        assert.equal(await region.getByRole('button',{name,exact:true}).count(),1)
    }
    assert.equal(await page.getByRole('button',{name:'Rimuovi brano 1 · Prima luce · Set 1 · Primo',exact:true}).count(),1)
    assert.equal(await page.getByRole('button',{name:'Rimuovi brano 2 · Prima luce · Set 3 · Ultimo',exact:true}).count(),1)
    assert.equal(await sections.nth(0).getByRole('button',{name:/^Sposta in alto brano 1 ·/}).innerText(),'↑')
    assert.equal(await sections.nth(0).getByRole('button',{name:/^Sposta in alto brano 1 ·/}).isDisabled(),true)
    await sections.nth(2).getByRole('button',{name:/^Sposta in alto brano /}).last().click()
    await sections.nth(2).getByRole('button',{name:/^Sposta in basso brano /}).first().click()
    await click('Nuovo Set')
    await sections.last().getByRole('button',{name:/^Aggiungi brano a Set /}).click()
    await sections.last().getByRole('button',{name:/^Elimina Set /}).click()
    await checkText('Eliminare il Set e 1 riferimenti?')
    await click('Conferma eliminazione')
    assert.equal(await sections.count(),3)
    const draftDownload=page.waitForEvent('download')
    await click('Esporta bozza')
    const draftExport=JSON.parse(fs.readFileSync(await (await draftDownload).path(),'utf8'))
    assert.deepEqual(draftExport,doc)
    assert.equal(state.puts,0)
    await sections.nth(0).getByRole('button',{name:/^Sposta in basso brano /}).last().click()
    await sections.nth(1).locator('input').fill('Intermedio')
    assert.equal(await page.getByRole('region',{name:'Set 2 · Intermedio',exact:true}).count(),1)
    await sections.nth(1).getByRole('button',{name:'Sposta in basso Set 2 · Intermedio',exact:true}).click()
    await click('Nuovo Set')
    await sections.last().getByRole('button',{name:/^Elimina Set /}).click()
    await click('Conferma eliminazione')
    await click('Salva')
    await click('Conferma salvataggio')
    await checkText('Salvataggio confermato')
    const saved = JSON.parse(state.doc)
    assert.deepEqual(saved.playlists[0].sets.map(s=>s.id),[ids[0],ids[2],ids[1]])
    assert.deepEqual(saved.playlists[0].sets.map(s=>s.songs),[[ref(0)],[ref(1),ref(0)],[ref(2)]])
    assert.equal(saved.playlists[0].sets[2].title,'Intermedio')
    assert.equal(state.puts,1)
    assert.equal(state.music.puts,0)
    await click('Playlist')
    const allDownload=page.waitForEvent('download')
    await click('Esporta JSON')
    assert.deepEqual(JSON.parse(fs.readFileSync(await (await allDownload).path(),'utf8')),saved)
    await click('Impostazioni')
    await click('Logout')
    await click('Playlist')
    await click('D65 sintetica · 4')
    await page.locator('#lists button').filter({hasText:'Prima luce'}).first().click()
    const changed=structuredClone(saved)
    changed.playlists[0].title='D65 aggiornata'
    changed.playlists[0].sets.reverse()
    state.doc=JSON.stringify(changed)
    state.version++
    const response=page.waitForResponse(r=>r.url().endsWith('/contents/playlists.json?ref=main') && !r.request().headers().authorization)
    await page.evaluate(()=>{window.d65SyncEvents=[];window.addEventListener('accordi:data-sync',e=>window.d65SyncEvents.push(e.detail.state));const now=Date.now();Date.now=()=>now+301000;window.dispatchEvent(new Event('online'))})
    await response
    await page.waitForFunction(()=>window.d65SyncEvents.length>=2)
    assert.deepEqual(await page.evaluate(()=>window.d65SyncEvents.slice(-2)),['syncing','syncing'])
    await click('Successivo ›')
    await checkText('2 / 4')
    await values(page,3,15)
    await page.click('#back')
    await checkText('D65 aggiornata')
    assert.equal(state.puts,1)
    assert.ok(!(await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage,history.state]))).includes(token))
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  } finally { await page.close() }
}

async function check(width,mode) {
  const page = await browser.newPage({viewport:{width,height:800},serviceWorkers:mode==='api'?'block':'allow'})
  page.setDefaultTimeout(4000)
  page.on('pageerror',err=>{throw err})
  page.on('dialog',d=>d.type()==='beforeunload' ? d.accept() : d.dismiss())
  await page.addInitScript(fake)
  const click = name=>page.getByRole('button',{name,exact:true}).click()
  const save = async()=>{
    await click('Salva')
    if (mode==='api') await click('Conferma salvataggio')
  }
  const checkText = text=>page.getByText(text,{exact:false}).filter({visible:true}).first().waitFor()
  const fit = async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  const state = mode==='api' ? await mock(page) : null
  if (mode==='simulation') {
    page.on('request',req=>assert.ok(req.url().startsWith(simulationServer.url)))
  }
  if(mode==='simulation')await openOffline(page,simulationServer.url)
  else await page.goto(state?secure:local)
  if (mode==='simulation') {
    await page.locator('#connectionState[data-state=offline-ready]').waitFor()
    assert.equal(await page.locator('#connectionOffline').isVisible(),true)
  }
  if (mode==='pwa') {
    await openOffline(page,local)
  }
  if (mode==='api') await page.locator('#connectionState[data-state=online]').waitFor()
  const wakeInMenu = async()=>{
    assert.equal(await page.locator('#links > #wake:last-child:visible').count(),1)
    assert.equal(await page.locator('#wake').innerText(),'')
    assert.equal(await page.locator('#wake svg').count(),1)
    const wakeBox = await page.locator('#wake').boundingBox()
    assert.ok(wakeBox.width>=44 && wakeBox.height>=44,'Wake Lock deve mantenere area tattile 44×44 px')
    assert.match(await page.getAttribute('#wake','aria-label'),/^Mantieni schermo acceso:/)
    await fit()
  }
  await wakeInMenu()
  await page.click('#wake')
  assert.equal(await page.getAttribute('#wake','data-active'),'true')
  await page.fill('#query','luce')
  await click('Playlist')
  await wakeInMenu()
  assert.equal(await page.locator('#lists .detail').count(),2)
  await page.locator('#lists button').filter({hasText:'Prove'}).first().click()
  await checkText('Playlist vuota')
  await click('‹ Playlist')
  await click('Tra mare e montagna · 4')
  await checkText('Non disponibile')
  await fit()
  await page.locator('#lists button').filter({hasText:'1. Prima'}).click()
  await values(page,-2,35)
  assert.ok(await page.isHidden('#saveMusic'))
  await page.click('#up')
  await page.fill('input[type=range]','22')
  await page.click('#play')
  await click('Successivo ›')
  await checkText('3 / 4')
  assert.match(await page.textContent('article'),/crinale/)
  await values(page,3,15)
  assert.equal(await page.textContent('#play'),'Avvia')
  await click('Successivo ›')
  await checkText('4 / 4')
  await values(page,-2,35)
  assert.match(await page.textContent('article'),/pontile/)
  await fit()
  await click('‹ Precedente')
  {
    await page.goBack()
    await checkText('Non disponibile')
    await page.goForward()
    await checkText('3 / 4')
  }
  assert.equal(await page.locator('#links button:not(#wake):visible').count(),3)
  assert.equal(await page.locator('#links button:not(#wake) span:visible').count(),3)
  await page.click('#back')
  await click('‹ Playlist')
  await click('Libreria')
  await page.waitForSelector('#query')
  assert.equal(await page.inputValue('#query'),'luce')
  assert.equal(await page.getAttribute('#wake','aria-pressed'),'true')
  await click('Impostazioni')
  await wakeInMenu()
  assert.match(await page.locator('#lists').innerText(),/Revisione app: test-ap/)
  assert.match(await page.locator('#lists').innerText(),/Snapshot dati \(fallback\): test-da/)
  assert.match(await page.locator('#lists').innerText(),/Build \(UTC\): 2026-12-23/)
  if (state) {
    const putsBefore = state.puts
    // The status text can already be visible from startup. Wait for BOTH
    // public GET responses of this refresh and its terminal UI state before
    // filling the password field: the refresh redraws the settings panel.
    const shared = ['playlists.json','preferences.json'].map(name=>
      page.waitForResponse(r=>r.url()==='https://api.github.com/repos/dannyb78/accordi/contents/'+name+'?ref=main' &&
        r.request().method()==='GET' && !r.request().headers().authorization && r.ok()))
    await click('Aggiorna dati condivisi')
    await Promise.all(shared)
    await page.locator('#connectionState[data-state=online]').waitFor()
    await checkText('Dati condivisi aggiornati · copia locale disponibile')
    assert.equal(state.puts,putsBefore,'Aggiornamento ospite non deve inviare PUT')
  }
  const login = async()=>{
    if (!state) return click('Simula accesso')
    await page.fill('#lists input[type=password]',token)
    await click('Accedi')
  }
  if (!state) assert.equal(await page.locator('[type=password]').count(),0)
  if (mode==='pwa') return page.close()
  if (state) {
    state.wrong = true
    const putsBefore = [state.puts,state.music.puts]
    const account = page.waitForResponse(r=>r.url()==='https://api.github.com/user' &&
      r.request().method()==='GET')
    await login()
    const rejectedAccount = await account
    assert.ok(rejectedAccount.ok(),'La risposta account simulata deve essere disponibile')
    assert.equal(rejectedAccount.request().headers().authorization,'Bearer '+token)
    assert.equal((await rejectedAccount.json()).login,'altro')
    await checkText('Account non amministratore')
    await checkText('Sessione inattiva')
    assert.equal(await page.getByRole('button',{name:'Logout',exact:true}).count(),0)
    assert.deepEqual([state.puts,state.music.puts],putsBefore,'Account non amministratore non deve scrivere')
    state.wrong = false
    for (const [status,text] of [[401,'scaduto'],[404,'Risorsa'],[422,'Verifica dati'],[0,'Documento']]) {
      state.error = status
      state.doc = 'non JSON'
      await login()
      await checkText(text)
    }
    state.doc = snapshot
  }
  await login()
  await checkText('Sessione attiva')
  if (state) {
    await click('Impostazioni')
    const putsBefore = state.puts
    const shared = ['playlists.json','preferences.json'].map(name=>
      page.waitForResponse(r=>r.url()==='https://api.github.com/repos/dannyb78/accordi/contents/'+name+'?ref=main' &&
        r.request().method()==='GET' && r.request().headers().authorization==='Bearer '+token && r.ok()))
    await click('Aggiorna dati condivisi')
    await Promise.all(shared)
    await page.locator('#connectionState[data-state=online]').waitFor()
    await checkText('Dati condivisi aggiornati')
    await checkText('Sessione attiva')
    assert.equal(state.puts,putsBefore,'Aggiornamento amministratore deve soltanto rileggere')
  }
  await click('Libreria')
  await click('Playlist')
  await click('Tra mare e montagna · 4')
  await click('Modifica')
  await wakeInMenu()
  await page.fill('#lists input','Città 🎶')
  await click('‹ Playlist')
  await checkText('Bozza non salvata')
  await click('Tra mare e montagna · 4')
  await click('Riprendi bozza')
  assert.equal(await page.inputValue('#lists input'),'Città 🎶')
  await page.selectOption('#lists select',{index:22})
  await click('Aggiungi brano')
  await fit()
  await page.getByText('↑',{exact:true}).last().click()
  await page.getByText('Rimuovi',{exact:true}).last().click()
  if (state) {
    state.reject = 409
    await save()
    await checkText('Conflitto')
    state.reject = 0
    state.lost = true
  }
  await save()
  await checkText('Città 🎶')
  if (state) {
    const saved = JSON.parse(state.doc).playlists[0]
    assert.equal(saved.id,JSON.parse(snapshot).playlists[0].id)
    assert.deepEqual(saved.songs.slice(0,3),[ref(0),ref(2),ref(1)])
    assert.equal(saved.songs[3].collectionId,ref(1).collectionId)
    assert.equal(state.puts,2)
    state.lost = false
  }
  await click('‹ Playlist')
  await click('Nuova playlist')
  await click('Scarta')
  await click('Annulla')
  await page.fill('#lists input','Encore')
  await save()
  await click('Encore · 0')
  await click('Modifica')
  await click('Elimina playlist')
  await click('Conferma eliminazione')
  await save()
  await checkText('Nuova playlist')
  assert.equal(await page.getByText('Encore · 0').count(),0)
  if (state) {
    await click('Nuova playlist')
    state.version++
    await save()
    await checkText('Conflitto')
    assert.equal(state.puts,4)
    await click('Confronta')
    await checkText('Revisione cambiata')
    await page.evaluate(()=>{
      const now = Date.now()
      Date.now = ()=>now+8*3600000
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await checkText('Sessione terminata')
    await checkText('Bozza non salvata')
    assert.equal(await page.locator('#lists input').count(),0)
    await click('Libreria')
    await click('Impostazioni')
    await login()
    assert.ok(!(await page.content()).includes(token))
    assert.ok(!(await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage,history.state]))).includes(token))
  }
  if (!state) {
    await click('Libreria')
    await click('Impostazioni')
  }
  await click('Logout')
  await checkText('Sessione inattiva')
  if (state) {
    await login()
    await checkText('Sessione attiva')
    await page.reload()
    await checkText('Sessione inattiva')
    state.error = width===360 ? 403 : 429
    await login()
    await checkText('limite API')
  }
  await page.close()
}
// Anteprima incorporata senza allow-modals. Nessun confirm nativo ammesso.
async function embedded() {
  const page = await browser.newPage()
  page.setDefaultTimeout(4000)
  await page.route('**/*',r=>r.abort())
  await page.route(secure,r=>r.fulfill({contentType:'text/html',body:'<iframe sandbox="allow-scripts"></iframe>'}))
  await page.goto(secure)
  await page.route('https://fixture.invalid/**',r=>r.fulfill(fixtureResource(simulation,new URL(r.request().url()).pathname)))
  await page.locator('iframe').evaluate(frame=>{frame.src='https://fixture.invalid/'})
  const frame = page.frameLocator('iframe')
  const click = name=>frame.getByRole('button',{name,exact:true}).click()
  await click('Impostazioni')
  await click('Simula accesso')
  await click('Playlist')
  await click('Nuova playlist')
  await frame.locator('#lists input').fill('Prova')
  for (let i=0;i<4;i++) await click('Aggiungi brano')
  await click('Salva')
  await click('Prova · 4')
  await frame.locator('#lists button').filter({hasText:'1.'}).first().click()
  await frame.locator('#sequence').getByText('1 / 4').waitFor()
  await click('Impostazioni')
  await click('Libreria')
  await frame.locator('#query').waitFor()
  await page.close()
  console.log('Anteprima senza finestre native OK')
}
async function values(page,t,v) {
  assert.equal(Number(await page.textContent('#reset')),t)
  assert.equal(await page.textContent('#speedReset'),String(v))
  assert.equal(await page.textContent('#play'),'Avvia')
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
}

async function checkMusic(width,web) {
  const page = await browser.newPage({viewport:{width,height:800},serviceWorkers:web?'block':'allow'})
  page.setDefaultTimeout(5000)
  const dialogs = []
  page.on('dialog',d=>{dialogs.push(d.type());d.dismiss()})
  page.on('pageerror',err=>{throw err})
  const state = web ? await mock(page) : null
  const pref = state?.music
  if(web)await page.goto(secure)
  else await openOffline(page,simulationServer.url)
  const click = id=>page.click('#'+id)
  const open = async term=>{
    await page.fill('#query',term)
    await page.locator('#results button:visible').first().click()
  }
  const enabled = async wanted=>assert.equal(await page.isEnabled('#saveMusic'),wanted)
  const save = async()=>{
    await page.evaluate(()=>{const b=document.querySelector('#saveMusic');b.click();b.click()})
    await page.waitForFunction(()=>!document.querySelector('#feedback').textContent.includes('Salvataggio…'))
  }
  // L'impostazione è locale, anche senza accesso amministrativo.
  await click('settings')
  assert.equal(await page.getAttribute('#defaultSpeed','aria-valuetext'),'15 px/s')
  await page.fill('#defaultSpeed','63')
  assert.equal(await page.getAttribute('#defaultSpeed','aria-valuetext'),'23 px/s')
  await page.locator('#defaultSpeed').press('Home')
  assert.equal(await page.getAttribute('#defaultSpeed','aria-valuetext'),'1 px/s')
  await page.locator('#defaultSpeed').press('End')
  assert.equal(await page.getAttribute('#defaultSpeed','aria-valuetext'),'60 px/s')
  await page.fill('#defaultSpeed','63')
  await click('library')
  await open('Studio 02')
  await values(page,0,23)
  await click('library')
  await open('Studio 01')
  await values(page,0,90)
  await click('speedReset')
  await values(page,0,23)
  await click('library')
  await open('Prima luce')
  await values(page,-2,35)
  await click('settings')
  assert.equal(await page.getAttribute('#defaultSpeed','aria-valuetext'),'23 px/s')
  if(web)assert.equal(pref.puts,0)
  await page.fill('#defaultSpeed','55')
  await click('library')
  await open('Prima luce')
  await values(page,-2,35)
  await click('reset')
  if (web) await page.goBack()
  else await click('library')
  await open('Studio 02')
  await values(page,0,15)
  await click('library')
  await open('Studio 01')
  await values(page,0,90)
  await click('library')
  await open('Prima luce')
  await values(page,-2,35)
  await click('settings')
  await page.fill('#defaultSpeed','63')
  if (web) await page.fill('#lists input[type=password]',token)
  await page.getByRole('button',{name:web?'Accedi':'Simula accesso',exact:true}).click()
  await page.getByText('Sessione attiva',{exact:false}).waitFor()
  await click('library')
  await open('Prima luce')
  await enabled(false)
  await click('up')
  await enabled(true)
  await click('down')
  await enabled(false)
  await click('speedReset')
  await values(page,-2,23)
  await save()
  await enabled(false)
  if(web){
    const {scrollPxPerSecond,...expected}=JSON.parse(music).preferences[0]
    assert.deepEqual(JSON.parse(pref.doc).preferences[0],expected,'reset conserva solo trasposizione')
  }
  await click('library')
  await open('Prima luce')
  await values(page,-2,23)
  await click('settings')
  await page.fill('#defaultSpeed','55')
  await click('library')
  await open('Prima luce')
  await values(page,-2,15)
  await enabled(false)
  await page.fill('input[type=range]','22')
  await click('reset')
  await values(page,0,5)
  await page.evaluate(()=>{for(let i=0;i<14;i++)document.querySelector('#down').click()})
  await values(page,-12,5)
  if (web) {
    pref.offline = true
    await save()
    await enabled(true)
    await values(page,-12,5)
    assert.equal(pref.puts,1)
    pref.offline = false
    pref.reject = 422
    await save()
    await enabled(true)
    await values(page,-12,5)
    pref.reject = 0
    pref.lost = true
  }
  await save()
  await enabled(false)
  if (web) {
    assert.equal(pref.puts,3)
    pref.lost = false
  }
  await click('library')
  await open('Prima luce')
  await values(page,-12,5)
  await page.evaluate(()=>{for(let i=0;i<26;i++)document.querySelector('#up').click()})
  await page.fill('input[type=range]','100')
  await values(page,12,60)
  await click('original')
  await values(page,0,15)
  await save()
  await enabled(false)
  await click('library')
  await open('Prima luce')
  await values(page,0,15)
  if (web) {
    assert.deepEqual(JSON.parse(pref.doc).preferences,JSON.parse(music).preferences.slice(1))
    let release
    pref.wait = new Promise(resolve=>{release=resolve})
    await click('up')
    await click('saveMusic')
    await click('library')
    await open('Studio 01')
    release()
    await page.waitForFunction(()=>document.querySelector('#feedback').textContent==='Condivise')
    await values(page,0,90)
    pref.version++
    const other=JSON.parse(pref.doc)
    other.preferences[0].transpose=7
    pref.doc=serializePreferences(other)
    await click('up')
    await save()
    await values(page,1,90)
    await enabled(true)
    assert.match(await page.textContent('#feedback'),/Conflitto/)
    await page.goBack()
    await open('Studio 01')
    await values(page,0,90)
    assert.equal(pref.puts,5)
    assert.equal(state.puts,0)
  }
  assert.deepEqual(dialogs,[])
  await page.close()
}
try {
  await embedded()
  for (const width of [360,768,1280]) { await checkSets(width); console.log(width,'D65 Set API OK') }
  for (const width of [360,768,1280]) {
    await checkMusic(width,false)
    await checkMusic(width,true)
    console.log(width,'preferenze PWA e API simulate OK')
  }
  for (const width of [360,768,1280]) for (const mode of ['simulation','api','pwa']) {
    await check(width,mode)
    console.log(width,mode,'OK')
  }
} finally { await browser.close(); server.close(); simulationServer.close() }
