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
import {serializeCompatiblePlaylists} from './playlist-sets.ts'

const tmp = fs.mkdtempSync('.m04-')
const uuid = n=>'a004a004-0e61-4ba0-9c31-00000000000'+n
const [east,west,song,list] = [1,2,3,4].map(uuid)
const refs = [east,west,east].map(collectionId=>({collectionId,songId:song}))
const snapshot = title=>serializePlaylists({version:1,playlists:[{id:list,title,songs:refs}]})
const snapshotV2 = title=>serializeCompatiblePlaylists({version:2,playlists:[{id:list,title,sets:[{id:uuid(5),title:'Set 1',songs:refs},{id:uuid(6),title:'Set vuoto',songs:[]}]}]})
const A = snapshot('Lista M04 A'), B = snapshot('Lista M04 B')
const A2 = snapshotV2('Lista M04 A'), B2 = snapshotV2('Lista M04 B')
const token = 'M04-finto-'+crypto.randomUUID()
const endpoint = 'https://api.github.com/repos/dannyb78/accordi/contents/playlists.json'
const prefs = endpoint.replace('playlists.json','preferences.json')
const music = t=>JSON.stringify({version:1,preferences:[{...refs[0],transpose:t,scrollPxPerSecond:35}]})
let browser,server,served
try {
  for(const name of ['web','metadata.ts','collections.ts','repertoire-loader.ts','repertoire.ts','repertoire-store.ts','repertoire-sync.ts','repertoire-session.ts',...packageRuntimeFiles,'music.ts','main.ts','playlist-ui.ts','playlist-sets.ts','playlists.ts','preferences.ts','playlist-store.ts','wake.ts','style.css','index.html','package.json'])
    fs.cpSync(name,join(tmp,name),{recursive:true})
  // La fixture non consente l'amministrazione se aperta altrove.
  const store = join(tmp,'playlist-store.ts')
  fs.writeFileSync(store,fs.readFileSync(store,'utf8').replace('enabled && location.protocol',"enabled && location.hostname==='127.0.0.1' && location.protocol"))
  fs.copyFileSync('build-web.mjs',join(tmp,'build-web.mjs'))
  function build(text,rev,changed=false) {
    const collections = [east,west].map((collectionId,i)=>({collectionId,label:i?'Ovest':'Est',catalog:[{id:song,path:'songs/prova.crd',title:'Omonimo'}],sources:{'songs/prova.crd':`{title: Omonimo}\n[Dadd9]${i?'Ovest':changed?'EstB':'EstA'}\n`}}))
    fs.writeFileSync(join(tmp,'build-input.json'),JSON.stringify({collections,playlistSnapshot:text,preferenceSnapshot:music(changed?4:2),playlistAdmin:true}))
    execFileSync(process.execPath,['build-web.mjs'],{cwd:tmp,env:{...process.env,REPERTOIRE_BUILD_INPUT:'build-input.json',CHORDS_RELEASE:rev}})
    const dir=join(tmp,'dist-web')
    const files=new Map(fs.readdirSync(dir,{recursive:true}).filter(p=>fs.statSync(join(dir,p)).isFile()).map(p=>[p.replaceAll(String.fromCharCode(92),String.fromCharCode(47)),fs.readFileSync(join(dir,p))]))
    assert.equal(files.size,8)
    assert([...files.values()].every(b=>!b.includes(token)))
    return files
  }
  const candidates=[{schema:1,initial:A,versions:[build(A,'m04-a'),build(B,'m04-b',true),build(A,'m04-rollback')]},{schema:2,initial:A2,versions:[build(A2,'m04-v2-a'),build(B2,'m04-v2-b',true),build(A2,'m04-v2-rollback')]}]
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
  for(const {schema,initial,versions} of candidates) for(const width of [360,768,1280]) {
    served=versions[0]
    const ctx=await browser.newContext({viewport:{width,height:800},serviceWorkers:'allow'})
    const state={doc:initial,version:1,puts:0,gets:0,wrong:false,lost:false,hold:false,error:0}
    const pref={doc:music(2),n:1,puts:0,gets:0}
    const rev=()=>String(pref.n).padStart(40,'f')
    let release, pending
    const sha=()=>state.version.toString(16).padStart(40,'0')
    await ctx.route('**/*',async route=>{
      const req=route.request(), target=req.url()
      if(target.startsWith(origin+'/'))return route.continue()
      assert(target===prefs||target===prefs+'?ref=main'||target==='https://api.github.com/user'||target===endpoint||target===endpoint+'?ref=main','Destinazione inattesa')
      assert.equal(req.headers().authorization,'Bearer '+token)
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
      assert.equal(JSON.parse(state.doc).version,schema)
      if(schema===2)assert.deepEqual(JSON.parse(state.doc).playlists[0].sets,JSON.parse(initial).playlists[0].sets)
      if(state.hold){pending=true;await new Promise(r=>release=r);return route.abort().catch(()=>{})}
      if(state.lost)return route.abort()
      return reply({content:{path:'playlists.json',sha:sha()},commit:{sha:'a'.repeat(40)}})
    })
    const open=async()=>{const p=await ctx.newPage();p.setDefaultTimeout(6000);p.on('dialog',d=>d.accept());p.on('console',m=>{assert(!m.text().includes(token));});await p.goto(url);await p.waitForFunction(()=>['online','offline-ready'].includes(document.querySelector('#connectionState').dataset.state));await p.reload();await p.waitForFunction(()=>!!navigator.serviceWorker.controller);return p}
    const click=(p,name)=>p.getByRole('button',{name,exact:true}).click()
    const songButton=(p,index=1)=>schema===1?p.getByRole('button',{name:new RegExp('^'+index+'[.] Omonimo')}):p.locator('#lists').getByRole('button',{name:/^Omonimo ·/}).nth(index-1)
    const visible=(p,t)=>p.getByText(t,{exact:false}).filter({visible:true}).first().waitFor()
    const login=async p=>{await click(p,'Impostazioni');await p.fill('input[type=password]',token);await click(p,'Accedi')}
    const edit=async(p,title,newTitle)=>{await click(p,'Playlist');await click(p,title+' · 3');await click(p,'Modifica');await p.locator('#lists input').first().fill(newTitle)}
    const save=async p=>{await click(p,'Salva');await click(p,'Conferma salvataggio')}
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
    // D67 T01: osservazioni della fixture, senza retry né modifiche al ciclo del worker.
    const reopenOffline=async(files,title,body,transpose,speed)=>{
      const p=await ctx.newPage(), events=[]
      const record=(kind,value)=>{if(events.length<80)events.push({kind,value:String(value).replaceAll(token,'[omesso]').slice(0,300)})}
      p.on('pageerror',e=>record('pageerror',e.message))
      p.on('console',m=>{if(m.type()==='error')record('console-error',m.text())})
      p.on('requestfailed',req=>record('requestfailed',new URL(req.url()).pathname+' '+req.failure()?.errorText))
      p.on('response',res=>{if(res.status()>=400)record('http',res.status()+' '+new URL(res.url()).pathname)})
      let phase='goto'
      try {
        assert((await p.goto(url)).fromServiceWorker())
        phase='navigation'
        await click(p,'Playlist')
        phase='snapshot'
        await click(p,title+' · 3')
        await songButton(p).click()
        assert.match(await p.textContent('article'),body)
        assert.equal(await p.textContent('#reset'),transpose)
        if(speed!==undefined)assert.equal(await p.textContent('#speedReset'),speed)
        phase='cache'
        await cacheCheck(p,files)
        return p
      } catch(error) {
        const observed=await p.evaluate(async()=>{
          const reg=await navigator.serviceWorker.getRegistration()
          const worker=w=>w?{url:w.scriptURL,state:w.state}:null
          const el=id=>document.getElementById(id)
          const cacheNames=await caches.keys()
          return {readyState:document.readyState,online:navigator.onLine,
            scripts:[...document.scripts].map(s=>s.getAttribute('src')).filter(Boolean),
            controller:worker(navigator.serviceWorker.controller),active:worker(reg?.active),
            waiting:worker(reg?.waiting),installing:worker(reg?.installing),cacheNames,
            navigationHidden:el('links')?.hidden,playlistHandler:typeof el('playlists')?.onclick,
            playlistCurrent:el('playlists')?.getAttribute('aria-current'),
            catalogBusy:el('catalog')?.getAttribute('aria-busy'),catalogCount:el('count')?.textContent,
            connection:el('connectionState')?.dataset.state,listsHidden:el('lists')?.hidden,
            listsText:el('lists')?.textContent?.slice(0,1500),
            buttons:[...document.querySelectorAll('#lists button')].map(b=>b.textContent)}
        }).catch(e=>({diagnosticError:String(e)}))
        const integrity=await cacheCheck(p,files).then(()=> 'OK',e=>String(e))
        const expected={revision:JSON.parse(files.get('sw.js').toString().match(/^const revision = (.+)$/m)[1]),
          scripts:[...files.keys()].filter(n=>n.startsWith('assets/')&&n.endsWith('.js'))}
        console.error('D67',JSON.stringify({width,phase,expected,observed,integrity,events}).replaceAll(token,'[omesso]'))
        throw error
      }
    }
    // waitForFunction non attende il booleano di una callback async: la Promise
    // è truthy anche se si risolve a false. Eseguire ogni sonda e attenderne
    // esplicitamente il risultato, senza riaprire o ricaricare il client.
    const cacheName=files=>'accordi-v05-'+url+'|'+JSON.parse(files.get('sw.js').toString().match(/^const revision = (.+)$/m)[1])
    const waitWorkerState=async(page,files,{previous,timeout=30000}={})=>{
      const expected=[cacheName(files),...(previous?[cacheName(previous)]:[])], waiting=previous?'installed':null
      const deadline=performance.now()+timeout
      let observed
      do {
        observed=await page.evaluate(async url=>{
          const r=await navigator.serviceWorker.getRegistration(url)
          const keys=await caches.keys()
          return {active:r?.active?.state??null,waiting:r?.waiting?.state??null,installing:r?.installing?.state??null,keys}
        },url)
        if(observed.active==='activated'&&observed.waiting===waiting&&observed.installing===null&&
          observed.keys.length===expected.length&&expected.every(key=>observed.keys.includes(key)))return
        if(performance.now()>=deadline)break
        await new Promise(resolve=>setTimeout(resolve,50))
      } while(performance.now()<deadline)
      assert.fail('Timeout worker '+JSON.stringify({schema,width,waiting,expected,observed}))
    }
    const p=await open(),q=await open()
    state.wrong=true;await login(p);await visible(p,'Account non amministratore');state.wrong=false
    await login(p);await visible(p,'Sessione attiva');await login(q);await visible(q,'Sessione attiva')
    const songAt=async(page,index=1)=>{
      await click(page,'Playlist')
      await click(page,'Lista M04 A · 3')
      await songButton(page,index).click()
    }
    const send=async page=>{
      await page.evaluate(()=>{const b=document.querySelector('#saveMusic');b.click();b.click()})
      await page.waitForFunction(()=>document.querySelector('#feedback').textContent!=='Salvataggio…')
    }
    await songAt(p)
    await songAt(q)
    for(const page of [p,q])await page.click('#up')
    await q.click('#up')
    for(const mode of [{error:404},{invalid:true},{before:true},{reject:403},{reject:409}]){
      Object.assign(pref,mode)
      await send(p)
      assert.equal(await p.textContent('#reset'),'+3')
      assert(await p.isEnabled('#saveMusic'))
      if(mode.reject===403)await p.evaluate(()=>{const now=Date.now();Date.now=()=>now+61000})
      delete pref[Object.keys(mode)[0]]
    }
    assert.equal(pref.puts,3)
    pref.lost=true
    await send(p)
    pref.lost=false
    assert.equal(pref.puts,4)
    assert.equal(JSON.parse(pref.doc).preferences[0].transpose,3)
    assert(await p.isDisabled('#saveMusic'))
    await send(q)
    await visible(q,'Conflitto')
    assert.equal(await q.textContent('#reset'),'+4')
    await songAt(q,2)
    await q.click('#up')
    await send(q)
    await visible(q,'Conflitto')
    assert.equal(await q.textContent('#reset'),'+1')
    assert.equal(pref.puts,4)
    assert.equal(state.puts,0)
    await songAt(p)
    assert.equal(await p.textContent('#reset'),'+3')
    await cacheCheck(p,versions[0])
    await q.evaluate(()=>window.dispatchEvent(new Event('offline')))
    assert(await q.isHidden('#saveMusic'))
    assert.equal(await q.textContent('#reset'),'+1')
    await q.evaluate(()=>window.dispatchEvent(new Event('online')))
    await login(q);await visible(q,"Sessione attiva")
    assert.equal(pref.puts,4)
    for(const expire of [true,false]){
      await p.click('#up')
      pref.hold=true
      pending=false
      await p.click('#saveMusic')
      for(let i=0;!pending&&i<100;i++)await new Promise(r=>setTimeout(r,20))
      assert(pending)
      const count=pref.gets
      if(expire){
        await p.evaluate(()=>{const now=Date.now();Date.now=()=>now+8*3600000;document.dispatchEvent(new Event('visibilitychange'))})
        await p.waitForFunction(()=>document.querySelector('#saveMusic').hidden)
        assert.equal(await p.textContent('#reset'),'+4')
      }else{
        await click(p,'Impostazioni')
        await click(p,'Logout')
      }
      release()
      pref.hold=false
      await p.reload()
      assert.equal(pref.gets,count)
      await login(p)
      await visible(p,'Sessione attiva')
      await songAt(p)
    }
    assert.equal(pref.puts,6)
    pending=false
    await edit(p,'Lista M04 A','Concorrenza A');await edit(q,'Lista M04 A','Concorrenza B')
    state.lost=true;await save(p);await visible(p,'Salvataggio confermato');state.lost=false
    await save(q);await visible(q,'Conflitto');await visible(q,'Bozza non salvata');assert.equal(state.puts,1)
    // Perdita rete prima del commit: bozza intatta, un solo PUT.
    await edit(p,'Concorrenza A','Scadenza M04');state.failBefore=true;await save(p);await visible(p,'Bozza non salvata');await visible(p,'Risposta assente');assert.equal(state.puts,2);state.failBefore=false
    // Scadenza mentre il PUT ha già raggiunto il server; nessun retry.
    state.hold=true;await save(p)
    await p.waitForFunction(()=>!!document.querySelector('#lists')?.textContent.includes('Operazione in corso'))
    for(let i=0;!pending&&i<100;i++)await new Promise(r=>setTimeout(r,20))
    assert(pending);const gets=state.gets
    await p.evaluate(()=>{const now=Date.now();Date.now=()=>now+8*3600000;document.dispatchEvent(new Event('visibilitychange'))})
    release();await visible(p,'Bozza non salvata');assert.equal(state.puts,3);assert.equal(state.gets,gets)
    await cacheCheck(p,versions[0]);await click(p,'Impostazioni');await visible(p,'Sessione inattiva')
    // Reload dimentica credenziali e riparte dallo snapshot della build.
    await p.reload();await login(p);await visible(p,'Sessione attiva')
    await edit(p,'Scadenza M04','Logout M04');pending=false;await save(p)
    for(let i=0;!pending&&i<100;i++)await new Promise(r=>setTimeout(r,20))
    assert(pending);const beforeLogout=state.gets;await click(p,'Impostazioni');await click(p,'Logout');release();await visible(p,'Sessione inattiva');assert.equal(state.puts,4);assert.equal(state.gets,beforeLogout)
    await click(p,'Playlist');await visible(p,'Bozza non salvata');await cacheCheck(p,versions[0])
    await p.reload();await click(p,'Impostazioni');await visible(p,'Sessione inattiva')
    await click(p,'Playlist');await click(p,'Lista M04 A · 3');await songButton(p).click();await p.click('#up')
    assert.equal(await p.locator('.brand:visible').count(),0,'#65')
    assert.match(await p.textContent('article'),/EstA/)
    await click(p,'Successivo ›');assert.match(await p.textContent('article'),/Ovest/)
    await click(p,'Successivo ›');assert.match(await p.textContent('article'),/EstA/)
    await p.click('#up');const reading=await p.textContent('article')
    // Cache e lettura intatte dopo due installazioni difettose.
    for(const corrupt of [false,true]){
      served=new Map(versions[1])
      if(corrupt)served.set('index.html',Buffer.from('invalido'))
      else served.delete('index.html')
      await p.evaluate(async()=>{
        const reg=await navigator.serviceWorker.getRegistration()
        await new Promise((ok,fail)=>{
          reg.addEventListener('updatefound',()=>{
            const w=reg.installing
            w.onstatechange=()=>{
              if(w.state==='redundant')ok()
              if(w.state==='installed')fail(Error('Accettata build incompleta'))
            }
          },{once:true})
          reg.update().catch(fail)
          setTimeout(()=>fail(Error('Timeout rifiuto build')),10000)
        })
      })
      await cacheCheck(p,versions[0])
      assert.equal(await p.textContent('article'),reading)
    }
    served=versions[1]
    await p.evaluate(async()=>{await (await navigator.serviceWorker.getRegistration()).update()})
    await waitWorkerState(p,versions[1],{previous:versions[0],timeout:6000})
    assert.equal(await p.textContent('article'),reading)
    const observer=await ctx.newPage();await observer.goto(origin+'/observer')
    await q.close();await p.close()
    await waitWorkerState(observer,versions[1])
    await ctx.setOffline(true)
    const b=await reopenOffline(versions[1],'Lista M04 B',/EstB/,'+4','35')
    served=versions[2];await ctx.setOffline(false);await b.evaluate(async()=>{await (await navigator.serviceWorker.getRegistration()).update()})
    await waitWorkerState(b,versions[2],{previous:versions[1]});await b.close()
    await waitWorkerState(observer,versions[2])
    await ctx.setOffline(true);await reopenOffline(versions[2],'Lista M04 A',/EstA/,'+2');await ctx.close()
    console.log(width,'schema v'+schema,'API+worker, concorrenza, scadenza, snapshot e rollback OK')
  }
} finally {await browser?.close();server?.close();fs.rmSync(tmp,{recursive:true,force:true})}
