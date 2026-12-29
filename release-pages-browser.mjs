// Final smoke test of the exact official artifact, with remote services unavailable.
// No real credential or API write; HTTP server only on loopback.
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { readReleaseInput, sha256 } from './release-input.mjs'

if(process.argv.length!==3)throw Error('Uso: node release-pages-browser.mjs DIRECTORY_INPUT')
const root=path.resolve('dist/site')
const {config,manifest,input}=await readReleaseInput(process.argv[2])
assert.equal(config.mode,'official')
const release=JSON.parse(fs.readFileSync(path.join(root,'release.json'),'utf8'))
assert.deepEqual(release.config,config);assert.deepEqual(release.manifest,manifest)
assert.equal(release.clientSchemaVersion,input.packageRepertoire?2:undefined)
const assets=new Map()
for(const [name,hash] of Object.entries(release.files)){
  const bytes=fs.readFileSync(path.join(root,name))
  assert.equal(sha256(bytes),hash)
  assets.set('/accordi/'+name,bytes)
}
assets.set('/accordi/release.json',fs.readFileSync(path.join(root,'release.json')))
assets.set('/accordi/',assets.get('/accordi/index.html'))
const type={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.txt':'text/plain; charset=utf-8','.zip':'application/zip'}
const server=http.createServer((req,res)=>{
  const bytes=assets.get(req.url)
  if(req.method!=='GET'||!bytes){res.writeHead(404).end();return}
  res.setHeader('Content-Type',req.url==='/accordi/'?type['.html']:type[path.extname(req.url)]||'application/octet-stream')
  res.end(bytes)
})
await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok)})
const origin='http://127.0.0.1:'+server.address().port
const url=origin+'/accordi/'
let browser
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM || chromium.executablePath(),headless:true,
    args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--no-proxy-server']})
  const context=await browser.newContext()
  await context.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort())
  const page=await context.newPage()
  const response=await page.goto(url);assert.ok(response?.ok())
  const collection=input.collections[0]
  const ids=collection.catalog.map(s=>s.id).sort()
  await page.getByText('Disponibile offline',{exact:true}).waitFor({timeout:20000})
  if(input.packageRepertoire)await page.waitForFunction(async()=>
    (await indexedDB.databases()).some(db=>db.name==='chords-repertoire-v2'),{},{timeout:20000})
  const rows=page.locator('#results button')
  assert.deepEqual((await rows.evaluateAll(elements=>elements.map(e=>e.value))).sort(),ids)
  const assertIdentity=async p=>{
    await p.locator('#settings').click()
    await p.getByText('Versione: '+config.version,{exact:true}).waitFor()
    await p.getByText('Identificativo build: '+config.buildId,{exact:true}).waitFor()
    await p.getByText('Revisione app: '+config.appRevision.slice(0,7),{exact:true}).waitFor()
    await p.getByText('Build (UTC): '+config.builtAt.replace('T',' ').replace(/\.\d+Z$/,' UTC'),{exact:true}).waitFor()
    await p.locator('#library').click()
  }
  await assertIdentity(page)
  for(const name of ['avvisi.txt','sorgenti.zip']){
    assert.equal(await page.locator('a[href="./'+name+'"]').count(),1)
    const result=await context.request.get(url+name)
    assert.equal(result.status(),200)
    assert.equal(sha256(await result.body()),release.files[name])
  }
  await page.close()
  await context.setOffline(true)
  await new Promise(ok=>server.close(ok))
  const offline=await context.newPage()
  const result=await offline.goto(url);assert.ok(result?.ok())
  assert.ok(result.fromServiceWorker())
  await offline.getByText('Disponibile offline',{exact:true}).waitFor({timeout:20000})
  assert.deepEqual((await offline.locator('#results button').evaluateAll(elements=>elements.map(e=>e.value))).sort(),ids)
  await assertIdentity(offline)
  if(ids.length){
    const first=collection.catalog[0]
    await offline.locator('#results button[value="'+first.id+'"]').click()
    await offline.locator('main').waitFor({state:'visible'})
    assert.equal(await offline.evaluate(()=>history.state?.chordsViewerSong?.songId),first.id)
  }
  console.log('PAGES-BROWSER OK: artefatto invariato, catalogo '+ids.length+', avvisi/ZIP, worker offline e lettore')
}finally{
  await browser?.close()
  if(server.listening)await new Promise(ok=>server.close(ok))
}
