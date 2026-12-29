import { packageRuntimeFiles } from './repertoire-p04-files.mjs'
// M04: HTTPS loopback, worker reale, GitHub esclusivamente simulato.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {createServer} from 'node:https'
import {join} from 'node:path'
import {chromium} from 'playwright-core'
import {serializePlaylists} from './playlists.ts'

const tmp = fs.mkdtempSync('.m04-')
const uuid = n=>'a004a004-0e61-4ba0-9c31-00000000000'+n
const [east,west,song,list] = [1,2,3,4].map(uuid)
const refs = [east,west,east].map(collectionId=>({collectionId,songId:song}))
const snapshot = title=>serializePlaylists({version:1,playlists:[{id:list,title,songs:refs}]})
const A = snapshot('Lista M04 A'), B = snapshot('Lista M04 B')
const token = 'M04-finto-'+crypto.randomUUID()
const endpoint = 'https://api.github.com/repos/dannyb78/accordi/contents/playlists.json'
const prefs = endpoint.replace('playlists.json','preferences.json')
const music = t=>JSON.stringify({version:1,preferences:[{...refs[0],transpose:t,scrollPxPerSecond:35}]})
let browser,server,served
try {
  for(const name of ['web','metadata.ts','collections.ts','repertoire-loader.ts','repertoire.ts','repertoire-store.ts','repertoire-sync.ts','repertoire-session.ts',...packageRuntimeFiles,'music.ts','main.ts','playlist-ui.ts','playlists.ts','preferences.ts','playlist-store.ts','wake.ts','style.css','index.html','package.json'])
    fs.cpSync(name,join(tmp,name),{recursive:true})
  // La fixture non consente l'amministrazione se aperta altrove.
  const store = join(tmp,'playlist-store.ts')
  fs.writeFileSync(store,fs.readFileSync(store,'utf8').replace('enabled && location.protocol',"enabled && location.hostname==='127.0.0.1' && location.protocol"))
  fs.copyFileSync('build-web.mjs',join(tmp,'build-web.mjs'))
  function build(text,rev,changed=false) {
    const collections = [east,west].map((collectionId,i)=>({collectionId,label:i?'Ovest':'Est',catalog:[{id:song,path:'songs/prova.crd',title:'Omonimo'}],sources:{'songs/prova.crd':`{title: Omonimo}\n[Dadd9]${i?'Ovest':changed?'EstB':'EstA'}\n`}}))
    fs.writeFileSync(join(tmp,'build-input.json'),JSON.stringify({collections,playlistSnapshot:text,preferenceSnapshot:music(changed?4:2),playlistAdmin:true,liveSharedData:true}))
    execFileSync(process.execPath,['build-web.mjs'],{cwd:tmp,env:{...process.env,REPERTOIRE_BUILD_INPUT:'build-input.json',CHORDS_RELEASE:rev}})
    const dir=join(tmp,'dist-web')
    const files=new Map(fs.readdirSync(dir,{recursive:true}).filter(p=>fs.statSync(join(dir,p)).isFile()).map(p=>[p.replaceAll(String.fromCharCode(92),String.fromCharCode(47)),fs.readFileSync(join(dir,p))]))
    assert.equal(files.size,8)
    assert([...files.values()].every(b=>!b.includes(token)))
    return files
  }
  const versions=[build(A,'m043-a')]
  execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-keyout',join(tmp,'key.pem'),'-out',join(tmp,'cert.pem'),'-days','1','-subj','/CN=127.0.0.1','-addext','subjectAltName=IP:127.0.0.1'],{stdio:'ignore'})
  const mime={js:'text/javascript',html:'text/html',css:'text/css',png:'image/png',webmanifest:'application/manifest+json'}
  server=createServer({key:fs.readFileSync(join(tmp,'key.pem')),cert:fs.readFileSync(join(tmp,'cert.pem'))},(req,res)=>{
    if(req.url==='/observer')return res.writeHead(200,{'Content-Type':'text/html'}).end('Observer')
    if(!req.url.startsWith('/m04/'))return res.writeHead(404).end()
    const name=req.url.slice(5)||'index.html',body=served?.get(name)
    if(!body)return res.writeHead(404).end()
    res.writeHead(200,{'Content-Type':mime[name.split('.').pop()],'Cache-Control':'no-store'}).end(body)
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const origin='https://127.0.0.1:'+server.address().port,url=origin+'/m04/'
  const pub=execFileSync('openssl',['x509','-in',join(tmp,'cert.pem'),'-pubkey','-noout'])
  const der=execFileSync('openssl',['pkey','-pubin','-outform','DER'],{input:pub})
  const pin=createHash('sha256').update(der).digest('base64')
  browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--ignore-certificate-errors-spki-list='+pin]})
  for(const width of [360,768,1280]) {
    served=versions[0]
    const ctx=await browser.newContext({viewport:{width,height:800},serviceWorkers:'allow'})
    const state={doc:A,version:1,puts:0,gets:0,wrong:false,lost:false,hold:false,error:0}
    const pref={doc:music(2),n:1,puts:0,gets:0}
    const rev=()=>String(pref.n).padStart(40,'f')
    let release, pending
    const sha=()=>state.version.toString(16).padStart(40,'0')
    const handler=async route=>{
      const req=route.request(), target=req.url()
      if(target.startsWith(origin+'/'))return route.continue()
      assert(target===prefs||target===prefs+'?ref=main'||target==='https://api.github.com/user'||target===endpoint||target===endpoint+'?ref=main','Destinazione inattesa')
      if(req.headers().authorization) assert.equal(req.headers().authorization,'Bearer '+token)
      else {
        assert.equal(req.method(),'GET')
        assert([prefs+'?ref=main',endpoint+'?ref=main'].includes(target))
        assert(!req.headers().cookie)
      }
      assert.equal(req.serviceWorker(),null,'Il worker non deve inviare richieste API')
      const reply=(json,status=200)=>route.fulfill({json,status,headers:{'Access-Control-Allow-Origin':origin}})
      if(target.endsWith('/user'))return reply({login:state.wrong?'altro':'dannyb78'})
      if(target===prefs+'?ref=main'){
        assert.equal(req.method(),'GET')
        pref.gets++
        if(pref.error)return reply({},pref.error)
        return reply({type:'file',path:'preferences.json',encoding:'base64',sha:rev(),
          content:Buffer.from(pref.invalid?'{}':pref.doc).toString('base64')})
      }
      if(target===prefs){
        assert.equal(req.method(),'PUT')
        const body=req.postDataJSON()
        assert.equal(body.branch,'main')
        assert.equal(body.sha,rev())
        pref.puts++
        if(pref.reject)return reply({},pref.reject)
        if(pref.before)return route.abort()
        pref.doc=Buffer.from(body.content,'base64').toString()
        pref.n++
        if(pref.hold){pending=true;await new Promise(r=>release=r);return route.abort().catch(()=>{})}
        if(pref.lost)return route.abort()
        return reply({content:{path:'preferences.json',sha:rev()},commit:{sha:'c'.repeat(40)}})
      }
      if(req.method()==='GET') {
        state.gets++
        if(state.error)return reply({},state.error)
        return reply({type:'file',path:'playlists.json',encoding:'base64',sha:sha(),content:Buffer.from(state.doc).toString('base64')})
      }
      assert.equal(req.method(),'PUT');assert.equal(target,endpoint)
      const body=req.postDataJSON();assert.equal(body.branch,'main');state.puts++
      if(body.sha!==sha())return reply({},409)
      if(state.failBefore) return route.abort()
      state.doc=Buffer.from(body.content,'base64').toString();state.version++
      if(state.hold){pending=true;await new Promise(r=>release=r);return route.abort().catch(()=>{})}
      if(state.lost)return route.abort()
      return reply({content:{path:'playlists.json',sha:sha()},commit:{sha:'a'.repeat(40)}})
    }
    await ctx.route('**/*',handler)
    const open=async()=>{const p=await ctx.newPage();p.setDefaultTimeout(6000);p.on('dialog',d=>d.accept());p.on('console',m=>{assert(!m.text().includes(token));});await p.goto(url);await p.waitForFunction(()=>['online','offline-ready'].includes(document.querySelector('#connectionState').dataset.state));await p.reload();await p.waitForFunction(()=>!!navigator.serviceWorker.controller);return p}
    const click=(p,name)=>p.getByRole('button',{name,exact:true}).click()
    const visible=(p,t)=>p.getByText(t,{exact:false}).filter({visible:true}).first().waitFor()
    const login=async p=>{await click(p,'Impostazioni');await p.fill('input[type=password]',token);await click(p,'Accedi')}
    const cacheCheck=async(p,files)=>{
      const observed=await p.evaluate(async secret=>{
        const result={};for(const name of await caches.keys()){
          const c=await caches.open(name),entries={};for(const req of await c.keys()){
            const res=await c.match(req);const bytes=await res.arrayBuffer();const txt=new TextDecoder().decode(bytes)
            if(req.url.includes('api.github.com')||req.headers.has('authorization')||txt.includes(secret)||JSON.stringify([...res.headers]).includes(secret))throw Error('Dato API in cache')
            entries[new URL(req.url).pathname.split('/m04/')[1]]=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(x=>x.toString(16).padStart(2,'0')).join('')
          }result[name]=entries
        }
        if(JSON.stringify([Object.entries(localStorage),Object.entries(sessionStorage),history.state,document.documentElement.outerHTML]).includes(secret))throw Error('Token persistente')
        if((await indexedDB.databases()).length)throw Error('IndexedDB inatteso')
        return result
      },token)
      assert.equal(Object.keys(observed).length,1)
      assert.deepEqual(Object.values(observed)[0],Object.fromEntries([...files].filter(([n])=>n!=='sw.js').map(([n,b])=>[n,createHash('sha256').update(b).digest('hex')])))
    }
    const p=await open()
    const songAt=async page=>{
      await click(page,'Playlist')
      await page.getByRole('button',{name:/^Lista M04 [ABC] · 3$/}).click()
      await page.getByRole('button',{name:/^1[.] Omonimo/}).click()
    }
    const savePref=async page=>{
      await page.click('#saveMusic')
      await page.waitForFunction(()=>document.querySelector('#feedback').textContent==='Salvato su GitHub')
    }
    await login(p)
    await visible(p,'Sessione attiva')
    await songAt(p)
    await p.click('#up')
    await savePref(p)
    await p.click('#up')
    await savePref(p)
    assert.equal(pref.puts,2)
    assert.equal(await p.textContent('#reset'),'+4')
    await click(p,'Playlist')
    await click(p,'Lista M04 A · 3')
    await click(p,'Modifica')
    await p.fill('#lists input','Lista M04 C')
    await click(p,'Salva')
    await click(p,'Conferma salvataggio')
    await visible(p,'Salvataggio confermato')
    assert.equal(state.puts,1)
    await songAt(p)
    assert.equal(await p.textContent('#reset'),'+4')
    // Un secondo dispositivo con storage indipendente riceve il JSON senza nuovo SW.
    const other=await browser.newContext({viewport:{width,height:800},serviceWorkers:'allow'})
    await other.route('**/*',handler)
    const q=await other.newPage()
    q.setDefaultTimeout(6000)
    await q.goto(url)
    await q.waitForFunction(()=>Object.values(localStorage).some(x=>x.includes('transpose') && x.includes('4')))
    await songAt(q)
    assert.equal(await q.textContent('#reset'),'+4')
    assert(await q.isHidden('#saveMusic'))
    await q.click('#up')
    assert.equal(pref.puts,2)
    // Lettura in corso intatta. Cambio remoto con sincronizzazione esplicita.
    pref.doc=music(-2);pref.n++
    state.doc=B;state.version++
    await click(q,'Impostazioni')
    await click(q,'Aggiorna dati condivisi')
    await q.waitForFunction(()=>Object.values(localStorage).some(x=>x.includes('Lista M04 B')))
    await songAt(q)
    assert.equal(await q.textContent('#reset'),'-2')
    assert.equal(await q.inputValue('input[type=range]'),'35')
    assert.equal(await q.textContent('#play'),'Avvia')
    // Risposta invalida conserva la copia, nessun invio.
    pref.invalid=true
    await click(q,'Impostazioni')
    await click(q,'Aggiorna dati condivisi')
    await visible(q,'Aggiornamento dati non riuscito')
    await songAt(q)
    assert.equal(await q.textContent('#reset'),'-2')
    pref.invalid=false
    await other.close()
    // Sul primo dispositivo la conferma salvata sopravvive al riavvio anche senza rete e senza build.
    await p.close()
    await ctx.setOffline(true)
    const r=await ctx.newPage()
    assert((await r.goto(url)).fromServiceWorker())
    await click(r,'Playlist')
    await click(r,'Lista M04 C · 3')
    await r.getByRole('button',{name:/^1[.] Omonimo/}).click()
    assert.equal(await r.textContent('#reset'),'+4')
    assert(await r.isHidden('#saveMusic'))
    assert.equal(pref.puts,2)
    assert.equal(state.puts,1)
    await cacheCheck(r,versions[0])
    await ctx.close()
    console.log(width,'dati indipendenti, doppio salvataggio, secondo dispositivo, errore e riapertura offline OK')
  }
} finally {await browser?.close();server?.close();fs.rmSync(tmp,{recursive:true,force:true})}
