import { packageRuntimeFiles } from './repertoire-p04-files.mjs'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { loadCollections } from './collections.mjs'

const uuid = n => 'a003a003-0e61-4ba0-9c31-00000000000'+n
const [east,west,old,added,song,extra] = [1,2,3,4,5,6].map(uuid)
const orderA = [east,west,old], orderB = [west,added,east]
const marker = (id,b) => ({
  [east]: b ? 'AmbraM03' : 'CoralloM03',
  [west]: 'BasaltoM03', [old]: 'QuarzoM03', [added]: 'GranitoM03'
})[id]

// Stesso titolo, percorso e UUID in tutte le raccolte. Il secondo brano
// viene ritirato solo da Est e resta risolvibile in Ovest.
function fixture(dir,b) {
  const labels = {[east]:'Est',[west]:'Ovest',[old]:'Sud',[added]:'Nord'}
  const config = (b ? orderB : orderA).map(collectionId=>{
    const label = labels[collectionId]
    const root = join(dir,label)
    fs.mkdirSync(join(root,'songs'),{recursive:true})
    const rows = [[song,'songs/m03-comune.crd']]
    fs.writeFileSync(join(root,rows[0][1]),
      '{title: Orbita M03}\n{artist: '+label+'}\n[C]'+marker(collectionId,b)+'\n')
    if (collectionId === west || collectionId === east) {
      const path = b && collectionId === east ? null : 'songs/m03-extra.crd'
      rows.push([extra,path])
      if (path) fs.writeFileSync(join(root,path),'{title: Extra M03}\n[D]ExtraM03'+label+'\n')
    }
    fs.writeFileSync(join(root,'song-ids.json'),JSON.stringify(rows))
    return {collectionId,label,root:label}
  })
  fs.writeFileSync(join(dir,'collections.json'),JSON.stringify(config))
  return loadCollections(dir)
}

function buildAll() {
  // Copia temporanea sotto la radice per risolvere node_modules. Nessun
  // parametro della build pubblicabile abilita i dati multiraccolta.
  const tmp = fs.mkdtempSync('.m03-')
  try {
    for (const p of ['web','metadata.ts','collections.ts','repertoire-loader.ts','repertoire.ts','repertoire-store.ts','repertoire-sync.ts','repertoire-session.ts',...packageRuntimeFiles,'music.ts','main.ts','playlist-ui.ts','playlists.ts','preferences.ts','playlist-store.ts','wake.ts','style.css','index.html','package.json'])
      fs.cpSync(p,join(tmp,p),{recursive:true})
    fs.copyFileSync('build-web.mjs',join(tmp,'build-web.mjs'))
    function build(collections,revision='') {
      fs.writeFileSync(join(tmp,'build-input.json'),JSON.stringify({collections}))
      execFileSync(process.execPath,['build-web.mjs'],{cwd:tmp,env:{...process.env,REPERTOIRE_BUILD_INPUT:'build-input.json',CHORDS_RELEASE:revision,APP_REVISION:'test-revision',DATA_REVISION:'test-data',APP_BUILD_TIME:'2026-12-23T00:00:00.000Z'}})
      const root = join(tmp,'dist-web')
      const files = new Map()
      for (const p of fs.readdirSync(root,{recursive:true}))
        if (fs.statSync(join(root,p)).isFile()) files.set(p.replaceAll('\\','/'),fs.readFileSync(join(root,p)))
      assert.equal(files.size,8)
      return files
    }
    const a = fixture(join(tmp,'A'),false), b = fixture(join(tmp,'B'),true)
    assert.deepEqual(a[1],b[0])
    const A = build(a), B = build(b), rollback = build(a,'m03-ritorno')
    for (const [name,data] of A)
      assert.equal(data.equals(rollback.get(name)),name !== 'sw.js')
    return {A,B,rollback}
  } finally { fs.rmSync(tmp,{recursive:true,force:true}) }
}

const {A,B,rollback} = buildAll()
const mime = {js:'text/javascript',html:'text/html',css:'text/css',png:'image/png',webmanifest:'application/manifest+json'}
let served, fault, hits
const server = createServer((req,res)=>{
  if (req.url === '/observer') return res.writeHead(200,{'Content-Type':'text/html'}).end('OK')
  if (!served || !req.url.startsWith('/m03/')) return res.writeHead(503).end()
  const file = req.url.slice(5) || 'index.html'
  const body = served.get(file)
  if (!body) return res.writeHead(404).end()
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Type',mime[file.split('.').pop()])
  if (fault && file.startsWith('assets/') && file.endsWith('.js')) {
    hits++
    if (fault === 'interruzione') return res.destroy()
    return res.end('alterato')
  }
  res.end(body)
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const origin = 'http://127.0.0.1:'+server.address().port
const url = origin+'/m03/'
const prefix = 'accordi-v05-'+url+'|'
const foreign = 'accordi-v05-'+origin+'/accordi/|esterna'
const ready = page=>page.waitForFunction(()=>['online','offline-ready'].includes(document.querySelector('#connectionState').dataset.state))
const waiting = page=>page.waitForSelector('#updateState[data-available=true]')
const select = (page,id)=>page.selectOption('#collection',id)
const read = (page,id=song)=>page.click('button[value="'+id+'"]')
const ref = page=>page.evaluate(()=>history.state.chordsViewerSong)

async function assertReader(page,id,b,shift='0') {
  assert.deepEqual(await ref(page),{collectionId:id,songId:song})
  assert.equal(await page.innerText('h1'),'Orbita M03')
  assert.equal(await page.innerText('#reset'),shift)
  assert.equal((await page.textContent('article')).trim(),(shift==='0'?'C':'C#')+marker(id,b))
}

async function catalog(page,b) {
  const ids = b ? orderB : orderA
  assert.deepEqual(await page.locator('#collection option').evaluateAll(os=>os.map(o=>o.value)),ids)
  assert.equal(await page.inputValue('#collection'),ids[0])
  for (const id of ids) {
    await select(page,id)
    const all = await page.locator('#results button').evaluateAll(bs=>bs.map(el=>el.value).sort())
    assert.deepEqual(all,id===west || (!b && id===east) ? [song,extra] : [song])
    assert.equal(await page.inputValue('#query'),'')
    await page.fill('#query',id===west?'ovest':'orbita')
    assert.equal(await page.locator('#results button:visible').count(),1)
    await read(page)
    await assertReader(page,id,b)
    await page.goBack()
    await page.waitForSelector('#catalog')
  }
  await select(page,west)
  assert.equal(await page.inputValue('#query'),'ovest')
  await page.goForward()
  await page.waitForSelector('main:visible')
  await assertReader(page,ids.at(-1),b)
  await page.click('#back')
  await page.waitForSelector('#catalog')
  await select(page,east)
  assert.equal(await page.inputValue('#query'),'orbita')
}

async function restore(page,state,valid) {
  // Riproduce il ripristino di una voce salvata prima del cambio di release.
  await page.evaluate(value=>history.replaceState({chordsViewerSong:value},''),state)
  assert((await page.reload()).fromServiceWorker())
  await ready(page)
  if (valid) return assertReader(page,east,true)
  assert(await page.isHidden('main'))
  assert.equal(await page.innerText('#count'),'Brano non più disponibile.')
  assert.equal(await page.evaluate(()=>history.state),null)
}

const key = files=>prefix+JSON.parse(files.get('sw.js').toString().match(/^const revision = (.+)$/m)[1])
assert.equal(new Set([A,B,rollback].map(key)).size,3)

async function cachesMatch(page,...versions) {
  const actual = await page.evaluate(async ({prefix,foreign})=>{
    const result = {}
    const guard = await (await caches.open(foreign)).match('/guard')
    if (await guard?.text() !== 'salva') throw Error('Cache estranea alterata')
    for (const name of await caches.keys()) {
      if (!name.startsWith(prefix)) continue
      const cache = await caches.open(name)
      const hashes = result[name] = {}
      for (const request of await cache.keys()) {
        const bytes = await (await cache.match(request)).arrayBuffer()
        const hash = await crypto.subtle.digest('SHA-256',bytes)
        hashes[request.url] = btoa(String.fromCharCode(...new Uint8Array(hash)))
      }
    }
    return result
  },{prefix,foreign})
  const expected = {}
  for (const files of versions) {
    const hashes = expected[key(files)] = {}
    for (const [path,data] of files)
      if (path !== 'sw.js') hashes[url+path] = createHash('sha256').update(data).digest('base64')
  }
  assert.deepEqual(actual,expected)
}

async function test(width) {
  const profile = fs.mkdtempSync(join(tmpdir(),'accordi-m03-'))
  let ctx, page
  async function start(files,offline=true) {
    await ctx?.close()
    served = offline ? undefined : files
    ctx = await chromium.launchPersistentContext(profile,{
      executablePath:process.env.CHROMIUM || '/usr/bin/chromium',offline,viewport:{width,height:720}
    })
    ctx.setDefaultTimeout(12000)
    page = ctx.pages()[0]
    assert.equal((await page.goto(url)).fromServiceWorker(),offline)
    await ready(page)
    if (!offline) {
      const session = await ctx.newCDPSession(page)
      const manifest = await session.send('Page.getAppManifest')
      assert.equal(manifest.url,url+'manifest.webmanifest')
      assert.deepEqual(manifest.errors,[])
      await page.evaluate(async name=>{
        await (await caches.open(name)).put('/guard',new Response('salva'))
      },foreign)
    }
    await cachesMatch(page,files)
  }
  async function transition(from,to) {
    const second = await ctx.newPage()
    assert((await second.goto(url)).fromServiceWorker())
    await ready(second)
    const readers = [[page,east],[second,west]]
    for (const [client,id] of readers) {
      await select(client,id)
      await read(client)
      await client.click('#up')
      await assertReader(client,id,from===B,'+1')
    }
    served = to
    await ctx.setOffline(false)
    await Promise.all(readers.map(([client])=>waiting(client)))
    const observer = await ctx.newPage()
    await observer.goto(origin+'/observer')
    await cachesMatch(observer,from,to)
    for (const [client,id] of readers) await assertReader(client,id,from===B,'+1')
    await second.close()
    await waiting(page)
    await assertReader(page,east,from===B,'+1')
    await cachesMatch(observer,from,to)
    await page.close()
    const deadline = Date.now()+12000
    while (!await observer.evaluate(async ({scope,obsolete})=>{
      const reg = await navigator.serviceWorker.getRegistration(scope)
      return !(await caches.has(obsolete)) && reg && !reg.waiting && !reg.installing && reg.active?.state==='activated'
    },{scope:url,obsolete:key(from)})) {
      assert(Date.now()<deadline,"Attivazione incompleta")
      await new Promise(resolve=>setTimeout(resolve,50))
    }
    await cachesMatch(observer,to)
    await start(to)
  }
  async function capture(id,which=song) {
    await select(page,id)
    await page.fill('#query','')
    await read(page,which)
    const state = await ref(page)
    assert.deepEqual(state,{collectionId:id,songId:which})
    await page.goBack()
    await page.waitForSelector('#catalog')
    return state
  }
  try {
    await start(A,false)
    await start(A)
    await catalog(page,false)
    const retained = await capture(east)
    const removed = await capture(east,extra)
    const retired = await capture(old)
    for (const failure of ['interruzione','corruzione']) {
      served = B
      fault = failure
      hits = 0
      await ctx.setOffline(false)
      await page.getByText(/Aggiornamento non riuscito/).waitFor()
      assert(hits>0)
      fault = ''
      await cachesMatch(page,A)
      await start(A)
      await catalog(page,false)
      console.log(width,failure,'B respinta, A offline')
    }
    await transition(A,B)
    await catalog(page,true)
    const newSong = await capture(added)
    for (const state of [removed,retired,song]) await restore(page,state,false)
    await restore(page,retained,true)
    await start(B)
    await transition(B,rollback)
    await catalog(page,false)
    await restore(page,newSong,false)
    console.log(width,'A/B/A, due client, cronologia e cache OK')
  } finally {
    await ctx?.close()
    fs.rmSync(profile,{recursive:true,force:true})
  }
}
try {
  for (const width of [360,768,1280]) await test(width)
} finally { server.close() }
