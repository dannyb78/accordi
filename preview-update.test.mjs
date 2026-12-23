import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createServer} from 'node:http'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {loadCollections} from './collections.mjs'
const source=resolve(process.argv[2] || '.')
const revision='a'.repeat(40)
const tmp=fs.mkdtempSync(join(tmpdir(),'accordi-preview-'))
const snapshot=()=>new Map(fs.readdirSync('dist/preview',{recursive:true})
  .filter(p=>fs.statSync(join('dist/preview',p)).isFile()).map(p=>[p,fs.readFileSync(join('dist/preview',p))]))
const testBuildTime='2000-01-01T00:00:00.000Z'
const build=(root,tag)=>execFileSync(process.execPath,['build-preview.mjs',root,revision],{env:{...process.env,CHORDS_RELEASE:tag,APP_BUILD_TIME:testBuildTime}})
const registry=JSON.parse(fs.readFileSync(join(source,'song-ids.json')))
const [id,path]=registry.find(r=>r[1])
const demo=resolve(process.argv[3] || '../d18-work/dist/m07/site')
let browser,server
try {
  for(const name of ['songs','song-ids.json','collections.json']) fs.cpSync(join(source,name),join(tmp,name),{recursive:true})
  build(tmp,'test-A'); const A=snapshot()
  fs.writeFileSync(join(tmp,path),'{title: Modifica sintetica Preview}\n[C]Nuovo esercizio\n')
  fs.writeFileSync(join(tmp,'songs/preview-fixture.crd'),'{title: Esercizio aggiunto Preview}\n[D]Prova\n')
  assert.throws(()=>build(tmp,'test-B'),/Registro incompleto/)
  loadCollections(tmp)
  const updated=JSON.parse(fs.readFileSync(join(tmp,'song-ids.json')))
  assert.deepEqual(updated.slice(0,registry.length),registry)
  assert.equal(updated.length,registry.length+1)
  const newId=updated.at(-1)[0]
  build(tmp,'test-B'); const B=snapshot()
  assert.deepEqual(JSON.parse(fs.readFileSync(join(tmp,'song-ids.json'))),updated)
  build(source,'test-rollback'); const R=snapshot()
  assert(!R.get('sw.js').equals(A.get('sw.js')))
  for(const [name,bytes] of A) if(name!=='sw.js') assert(bytes.equals(R.get(name)))
  let active=A,online=true
  const types={html:'text/html',js:'text/javascript',css:'text/css',png:'image/png',webmanifest:'application/manifest+json'}
  server=createServer((req,res)=>{
    if(!online) return res.writeHead(503).end()
    const preview=req.url.startsWith('/accordi/preview/')
    const path=req.url.slice(preview?17:9)||'index.html'
    const data=preview?active.get(path):(fs.existsSync(join(demo,path))&&fs.readFileSync(join(demo,path)))
    if(!data) return res.writeHead(404).end()
    res.writeHead(200,{'Content-Type':types[path.split('.').pop()]||'application/octet-stream','Cache-Control':'no-store'}).end(data)
  })
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  const url='http://127.0.0.1:'+server.address().port+'/accordi/'
  browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium'})
  const ctx=await browser.newContext()
  const ready=p=>p.waitForFunction(()=>['online','offline-ready'].includes(document.querySelector('#connectionState').dataset.state))
  const d=await ctx.newPage(); await d.goto(url); await ready(d); await d.reload(); await ready(d)
  const open=async()=>{const p=await ctx.newPage();await p.goto(url+'preview/');await ready(p);return p}
  const a=await open(); await a.reload(); await ready(a)
  await a.locator('button[value="'+id+'"]').click(); await a.click('#up')
  const title=await a.innerText('h1')
  const observer=await ctx.newPage(); await observer.goto(url)
  async function transition(p,next){
    online=false;await ctx.setOffline(true)
    active=next;online=true;await ctx.setOffline(false)
    await p.locator('#updateState[data-available=true]').waitFor()
    await p.close()
    const deadline=Date.now()+15000
    while(!await observer.evaluate(async scope=>{
      const r=await navigator.serviceWorker.getRegistration(scope)
      return r?.active?.state==='activated'&&!r.waiting&&!r.installing
    },url+'preview/')){
      assert(Date.now()<deadline);await new Promise(r=>setTimeout(r,80))
    }
    await ctx.setOffline(true);online=false
    return open()
  }
  const b=await transition(a,B)
  assert.equal(await b.locator('#results button').count(),registry.filter(r=>r[1]).length+1)
  await b.fill('#query','Modifica sintetica Preview')
  await b.locator('button[value="'+id+'"]').click()
  assert.equal(await b.innerText('h1'),'Modifica sintetica Preview')
  await b.goBack();await b.fill('#query','Esercizio aggiunto Preview')
  await b.locator('button[value="'+newId+'"]').click()
  assert.equal(await b.innerText('h1'),'Esercizio aggiunto Preview')
  const r=await transition(b,R)
  assert.equal(await r.locator('button[value="'+newId+'"]').count(),0)
  await r.locator('button[value="'+id+'"]').click();assert.equal(await r.innerText('h1'),title)
  assert.equal(await d.locator('#results button').count(),2)
  const keys=await r.evaluate(()=>caches.keys())
  assert.equal(keys.length,2)
  console.log('Aggiornamento testo/nuovo UUID, rollback e cache D18 verificati')
} finally {
  await browser?.close();server?.close();fs.rmSync(tmp,{recursive:true,force:true})
  // Non lasciare fixture in dist/preview. Ripristinare una build reale, senza il timestamp sintetico.
  const env={...process.env,CHORDS_RELEASE:process.env.CHORDS_RELEASE||revision}
  delete env.APP_BUILD_TIME
  execFileSync(process.execPath,['build-preview.mjs',source,revision],{env})
}
