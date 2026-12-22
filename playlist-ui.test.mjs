import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createServer} from 'node:http'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {buildMulti} from './multi.test.mjs'
import {fake} from './wake.test.mjs'
import {loadCollections} from './collections.mjs'
import {serializePlaylists} from './playlists.ts'

// Tutto sotto dist, mai nel pacchetto della demo.
buildMulti()
const root = 'dist/multi/'
const sets = loadCollections(root)
const ref = i=>({collectionId:sets[i].collectionId,songId:sets[0].catalog.find(s=>s.title==='Prima luce').id})
const snapshot = serializePlaylists({version:1,playlists:[
  {title:'Tra mare e montagna',id:crypto.randomUUID(),songs:[ref(0),ref(2),ref(1),ref(0)]},
  ...[1,2].map(()=>({title:'Prove',id:crypto.randomUUID(),songs:[]}))
]})
fs.writeFileSync(root+'playlists.json',snapshot)
const build = file=>execFileSync(process.execPath,[file],{cwd:root})
const config = root+'vite.config.mjs'
fs.writeFileSync(config,fs.readFileSync(config,'utf8').replace('define: {','define: { PLAYLIST_SIMULATION:true,'))
execFileSync(process.execPath,['../../node_modules/vite/bin/vite.js','build','--base','./'],{cwd:root})
build('inline.mjs')
const html = new URL('./'+root+'dist/ChordsViewer.html',import.meta.url).href
fs.cpSync('web',root+'web',{recursive:true})
// La copia di prova non deve poter inviare richieste remote se riutilizzata.
fs.writeFileSync(root+'playlist-store.ts',fs.readFileSync(root+'playlist-store.ts','utf8')
  .replace('enabled && location.protocol', "enabled && location.origin==='https://m03.invalid' && location.protocol"))
const script = fs.readFileSync('build-web.mjs','utf8')
  .replace(/SONG_COLLECTIONS: JSON\.stringify\(\[\{[\s\S]*?\}\]\)/,()=>
    'PLAYLIST_ADMIN:true, PLAYLIST_SNAPSHOT:'+JSON.stringify(JSON.stringify(snapshot))+
    ', SONG_COLLECTIONS:'+JSON.stringify(JSON.stringify(sets)))
fs.writeFileSync(root+'build-web.mjs',script)
build('build-web.mjs')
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
  const sha = ()=>state.version.toString(16).padStart(40,'0')
  await page.route('**/*',async route=>{
    const req = route.request()
    const url = req.url()
    if (url.startsWith(secure)) return route.fulfill(resource(new URL(url).pathname))
    assert.equal(req.headers().authorization,'Bearer '+token)
    const endpoint = 'https://api.github.com/repos/dannyb78/accordi/contents/playlists.json'
    const reply = (json,status=200)=>route.fulfill({json,status,headers:{'Access-Control-Allow-Origin':'*'}})
    if (url==='https://api.github.com/user') return reply({login:state.wrong?'altro':'dannyb78'})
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
  if (mode==='pwa') {
    await checkText('Disponibile offline')
    await page.context().setOffline(true)
    await page.reload()
    await checkText('Disponibile offline')
  }
  const wakeInMenu = async()=>{
    assert.equal(await page.locator('#links > #wake:last-child:visible').count(),1)
    await fit()
  }
  await wakeInMenu()
  await page.click('#wake')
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
  await page.click('#up')
  await page.click('#play')
  await click('Successivo ›')
  await checkText('3 / 4')
  assert.match(await page.textContent('article'),/crinale/)
  assert.equal(await page.textContent('#reset'),'0')
  assert.equal(await page.textContent('#play'),'Avvia')
  await click('Successivo ›')
  await checkText('4 / 4')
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
  assert.equal(await page.locator('#links button:not(#wake) span:visible').count(),0)
  await page.click('#back')
  await click('‹ Playlist')
  await click('Libreria')
  await page.waitForSelector('#query')
  assert.equal(await page.inputValue('#query'),'luce')
  assert.equal(await page.getAttribute('#wake','aria-pressed'),'true')
  await click('Impostazioni')
  await wakeInMenu()
  const login = async()=>{
    if (!state) return click('Simula accesso')
    await page.fill('#lists input',token)
    await click('Accedi')
  }
  if (!state) assert.equal(await page.locator('[type=password]').count(),0)
  if (mode==='pwa') return page.close()
  if (state) {
    state.wrong = true
    await login()
    await checkText('Account non amministratore')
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
try {
  await embedded()
  for (const width of [360,768,1280]) for (const mode of ['file','api','pwa']) {
    await check(width,mode)
    console.log(width,mode,'OK')
  }
} finally { await browser.close(); server.close() }
