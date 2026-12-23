import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {chromium} from 'playwright-core'
import {resolve,join} from 'node:path'
const root=resolve(process.argv[2] || 'dist/site')
const source=resolve(process.argv[3] || '.')
const ids=JSON.parse(fs.readFileSync(join(source,'song-ids.json'))).filter(row=>row[1]).map(row=>row[0]).sort()
const expected=new Map()
if(process.argv.includes('--preferences')){
  const [{collectionId}]=JSON.parse(fs.readFileSync(join(source,'collections.json')))
  const {preferences}=JSON.parse(fs.readFileSync(join(source,'preferences.json')))
  for(const row of preferences)if(row.collectionId===collectionId)expected.set(row.songId,row)
}
const types={html:'text/html',js:'text/javascript',css:'text/css',png:'image/png',webmanifest:'application/manifest+json'}
let online=true
const server=createServer((req,res)=>{
  if (!online || !req.url.startsWith('/accordi/')) return res.writeHead(503).end()
  const file=resolve(root,req.url.slice(9)+(req.url.endsWith('/')?'index.html':''))
  if (!file.startsWith(root+'/') || !fs.existsSync(file)) return res.writeHead(404).end()
  res.writeHead(200,{'Content-Type':types[file.split('.').pop()] || 'application/octet-stream','Cache-Control':'no-store'}).end(fs.readFileSync(file))
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const url='http://127.0.0.1:'+server.address().port+'/accordi/'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium'})
try{
 for(const width of [360,768,1280]){
  online=true
  const context=await browser.newContext({viewport:{width,height:720}})
  const demo=await context.newPage()
  const demoReady=p=>p.getByText('Disponibile offline',{exact:true}).waitFor()
  const previewReady=p=>p.waitForFunction(()=>{
    const state=document.querySelector('#connectionState')?.dataset.state
    return state === 'online' || state === 'offline-ready'
  })
  await demo.goto(url); await demoReady(demo)
  await demo.reload(); await demoReady(demo)
  assert.equal(await demo.locator('#results button').count(),2)
  const p=await context.newPage()
  await p.goto(url+'preview/'); await previewReady(p)
  await p.reload(); await previewReady(p)
  const manifest=await p.evaluate(async()=>await (await fetch('./manifest.webmanifest')).json())
  assert.equal(manifest.name,'Chords Viewer Preview')
  assert.equal(await p.evaluate(()=>navigator.serviceWorker.controller.scriptURL),url+'preview/sw.js')
  assert.equal(await demo.evaluate(()=>navigator.serviceWorker.controller.scriptURL),url+'sw.js')
  assert.deepEqual(await p.locator('#results button').evaluateAll(bs=>bs.map(b=>b.value).sort()),ids)
  online=false
  await context.setOffline(true)
  await p.close(); const offline=await context.newPage(); assert((await offline.goto(url+'preview/')).fromServiceWorker())
  await previewReady(offline)
  for(const id of ids){
    await offline.locator('#results button[value="'+id+'"]').click()
    assert.equal(await offline.evaluate(()=>history.state.chordsViewerSong.songId),id)
    assert((await offline.locator('article').textContent()).length>0)
    const {transpose=0,scrollPxPerSecond=28}=expected.get(id)??{}
    assert.equal(Number(await offline.innerText('#reset')),transpose)
    if(process.argv.includes('--preferences')){
      assert.equal(await offline.inputValue('input[type=range]'),String(scrollPxPerSecond))
      assert.equal(await offline.innerText('#play'),'Avvia')
    }
    await offline.click('#up')
    assert.equal(Number(await offline.innerText('#reset')),Math.min(12,transpose+1))
    await offline.goBack(); await offline.waitForSelector('#catalog')
  }
  assert((await demo.reload()).fromServiceWorker()); await demoReady(demo)
  assert.equal(await demo.locator('#results button').count(),2)
  const keys=await offline.evaluate(()=>caches.keys())
  assert.equal(keys.length,2)
  assert(keys.some(k=>k.startsWith('accordi-v05-'+url+'|')))
  assert(keys.some(k=>k.startsWith('accordi-v05-'+url+'preview/|')))
  await context.close()
  console.log(width,ids.length,'brani offline, demo e Preview indipendenti')
 }
} finally { await browser.close(); server.close() }
