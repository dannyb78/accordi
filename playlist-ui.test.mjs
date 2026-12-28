import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createServer} from 'node:http'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {buildMulti} from './multi.test.mjs'
import {fake} from './wake.test.mjs'
import {loadCollections} from './collections.mjs'
import {serializePreferences} from './preferences.ts'
import {serializePlaylists} from './playlists.ts'

// Tutto sotto dist, mai nel pacchetto della demo.
buildMulti('dist/preferences')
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
const build = file=>execFileSync(process.execPath,[file],{cwd:root})
const config = root+'vite.config.mjs'
fs.writeFileSync(config,fs.readFileSync(config,'utf8').replace('define: {','define: { PLAYLIST_SIMULATION:true,'))
execFileSync(process.execPath,['../../node_modules/vite/bin/vite.js','build','--base','./'],{cwd:root,env:{...process.env,APP_REVISION:'test-app',DATA_REVISION:'test-data',APP_BUILD_TIME:'2026-12-23T00:00:00.000Z'}})
build('inline.mjs')
const html = new URL('./'+root+'dist/ChordsViewer.html',import.meta.url).href
fs.cpSync('web',root+'web',{recursive:true})
// La copia di prova non deve poter inviare richieste remote se riutilizzata.
fs.writeFileSync(root+'playlist-store.ts',fs.readFileSync(root+'playlist-store.ts','utf8')
  .replace('enabled && location.protocol', "enabled && location.origin==='https://m03.invalid' && location.protocol"))
fs.copyFileSync('build-web.mjs',root+'build-web.mjs')
fs.writeFileSync(root+'build-input.json',JSON.stringify({collections:sets,playlistSnapshot:snapshot,preferenceSnapshot:music,playlistAdmin:true,liveSharedData:true}))
execFileSync(process.execPath,['build-web.mjs'],{cwd:root,env:{
  ...process.env,REPERTOIRE_BUILD_INPUT:'build-input.json',APP_REVISION:'test-app',DATA_REVISION:'test-data',
  APP_BUILD_TIME:'2026-12-23T00:00:00.000Z'
}})
const assets = root+'dist-web/'
const types = {js:'text/javascript',css:'text/css',html:'text/html',png:'image/png',webmanifest:'application/manifest+json'}
function resource(path){
  const name = path==='/'?'index.html':path.slice(1)
  if (!/^(assets\/)?[\w.-]+$/.test(name) || !fs.existsSync(assets+name)) return {status:404}
  return {body:fs.readFileSync(assets+name),contentType:types[name.split('.').pop()]}
}
const browser = await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium'})
const server = createServer((req,res)=>{
  const item = resource(req.url)
  res.writeHead(item.status || 200,{'Content-Type':item.contentType || 'text/plain'})
  res.end(item.body)
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const local = 'http://127.0.0.1:'+server.address().port+'/'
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
  if (mode==='file') {
    page.on('request',req=>assert.ok(req.url().startsWith('file:')))
    await page.context().setOffline(true)
  }
  await page.goto(state?secure:mode==='file'?html:local)
  if (mode==='file') {
    await page.locator('#connectionState[data-state=offline-ready]').waitFor()
    assert.equal(await page.locator('#connectionOffline').isVisible(),true)
  }
  if (mode==='pwa') {
    await page.locator('#connectionState[data-state=online]').waitFor()
    await page.context().setOffline(true)
    await page.reload()
    await page.locator('#connectionState[data-state=offline-ready]').waitFor()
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
  await page.fill('input[type=range]','5')
  await page.click('#play')
  await click('Successivo ›')
  await checkText('3 / 4')
  assert.match(await page.textContent('article'),/crinale/)
  await values(page,3,28)
  assert.equal(await page.textContent('#play'),'Avvia')
  await click('Successivo ›')
  await checkText('4 / 4')
  await values(page,-2,35)
  assert.match(await page.textContent('article'),/pontile/)
  await fit()
  await click('‹ Precedente')
  if (mode!=='file') {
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
    await page.fill('#lists input',token)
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
  await page.locator('iframe').evaluate((frame,source)=>{frame.srcdoc=source},fs.readFileSync(new URL(html),'utf8'))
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
  assert.equal(await page.inputValue('input[type=range]'),String(v))
  assert.equal(await page.textContent('#play'),'Avvia')
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
}

async function checkMusic(width,web) {
  const page = await browser.newPage({viewport:{width,height:800},serviceWorkers:'block',offline:!web})
  page.setDefaultTimeout(5000)
  const dialogs = []
  page.on('dialog',d=>{dialogs.push(d.type());d.dismiss()})
  page.on('pageerror',err=>{throw err})
  const state = web ? await mock(page) : null
  const pref = state?.music
  await page.goto(web?secure:html)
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
  await open('Prima luce')
  await values(page,-2,35)
  await click('reset')
  if (web) await page.goBack()
  else await click('library')
  await open('Studio 02')
  await values(page,0,28)
  await click('library')
  await open('Studio 01')
  await values(page,0,90)
  await click('library')
  await open('Prima luce')
  await values(page,-2,35)
  await click('settings')
  if (web) await page.fill('#lists input',token)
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
  await values(page,-2,28)
  await save()
  await enabled(false)
  await click('library')
  await open('Prima luce')
  await values(page,-2,28)
  await page.fill('input[type=range]','5')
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
  await page.fill('input[type=range]','90')
  await values(page,12,90)
  await click('original')
  await values(page,0,28)
  await save()
  await enabled(false)
  await click('library')
  await open('Prima luce')
  await values(page,0,28)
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
  for (const width of [360,768,1280]) {
    await checkMusic(width,false)
    await checkMusic(width,true)
    console.log(width,'preferenze HTML e API simulate OK')
  }
  for (const width of [360,768,1280]) for (const mode of ['file','api','pwa']) {
    await check(width,mode)
    console.log(width,mode,'OK')
  }
} finally { await browser.close(); server.close() }
