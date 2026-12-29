import { packageRuntimeFiles } from './repertoire-p04-files.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createServer } from 'node:http'
import { chromium } from 'playwright-core'

// Due build reali in una directory temporanea, con gli stessi ID.
const tmp = fs.mkdtempSync('.update-')
function build(version) {
  const script = fs.readFileSync('build-web.mjs','utf8')
  fs.writeFileSync(tmp+'/build-web.mjs',version === 'B'
    ? script.replace('Passi di carta','Passi di rame').replace('Quattro fogli','Cinque fili')
    : script)
  execFileSync(process.execPath,['build-web.mjs'],{cwd:tmp,
    env:{...process.env,CHORDS_RELEASE:version === 'rollback' ? 'ripristino-1' : '',
      APP_REVISION:'test-revision',DATA_REVISION:'test-data',APP_BUILD_TIME:'2026-12-23T00:00:00.000Z'}})
  const dir = tmp+'/dist-web/'
  const files = new Map()
  for (const path of fs.readdirSync(dir,{recursive:true})) {
    if (fs.statSync(dir+path).isFile())
      files.set('/accordi/'+path.replaceAll('\\','/'),fs.readFileSync(dir+path))
  }
  return files
}
let A,B,rollback
try {
  for (const path of ['web','metadata.ts','collections.ts','repertoire-loader.ts','repertoire.ts','repertoire-store.ts','repertoire-sync.ts','repertoire-session.ts',...packageRuntimeFiles,'music.ts','main.ts','playlist-ui.ts','playlists.ts','preferences.ts','playlist-store.ts','wake.ts','style.css','index.html','package.json'])
    fs.cpSync(path,tmp+'/'+path,{recursive:true})
  A = build('A')
  B = build('B')
  rollback = build('rollback')
  for (const [path,bytes] of A) {
    if (path.endsWith('/sw.js')) assert(!bytes.equals(rollback.get(path)))
    else assert(bytes.equals(rollback.get(path)))
  }
} finally {
  fs.rmSync(tmp,{recursive:true,force:true})
}

let current = A
let fault = ''
const server = createServer((req,res)=>{
  if (req.url === '/observer') return res.writeHead(200,{'Content-Type':'text/html'}).end('OK')
  const path = req.url === '/accordi/' ? '/accordi/index.html' : req.url
  const body = current.get(path)
  if (!body) return res.writeHead(404).end()
  if (fault && path.includes('/assets/') && path.endsWith('.js')) {
    if (fault === 'stop') return res.destroy()
    return res.writeHead(200,{'Content-Type':'text/javascript'}).end('errato')
  }
  const mime = {js:'text/javascript',html:'text/html',css:'text/css',png:'image/png',webmanifest:'application/manifest+json'}
  res.writeHead(200,{'Content-Type':mime[path.split('.').pop()],'Cache-Control':'no-store'}).end(body)
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const origin = 'http://127.0.0.1:'+server.address().port
const url = origin+'/accordi/'
let browser
try {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium'})
  const context = await browser.newContext()
  context.setDefaultTimeout(9000)
  const observer = await context.newPage()
  await observer.goto(origin+'/observer')
  await observer.evaluate(async()=>{ await caches.open('altra-app') })
  async function open() {
    const page = await context.newPage()
    await page.goto(url)
    await page.waitForFunction(()=>['online','offline-ready'].includes(document.querySelector('#connectionState').dataset.state))
    return page
  }
  async function read(page,version) {
    const button = page.locator('button[value="demo-01"]')
    const title = version === 'A' ? 'Passi di carta' : 'Passi di rame'
    assert((await button.innerText()).includes(title))
    await button.click()
    assert.equal(await page.innerText('h1'),title)
    assert.match(await page.innerText('article'),version === 'A' ? /Quattro\s+fogli/ : /Cinque\s+fili/)
    await page.click('#up')
  }
  const keys = ()=>observer.evaluate(()=>caches.keys())
  async function active() {
    const end = Date.now()+9000
    while (!await observer.evaluate(async url=>{
      const reg = await navigator.serviceWorker.getRegistration(url)
      return reg?.active?.state === 'activated' && !reg.waiting && !reg.installing &&
        (await caches.keys()).length === 2
    },url)) {
      if (Date.now()>end) throw Error('Attivazione incompleta')
      await new Promise(resolve=>setTimeout(resolve,100))
    }
    const list = await keys()
    assert(list.includes('altra-app'))
    assert.equal(list.length,2)
    return list.find(k=>k !== 'altra-app')
  }
  const first = await open()
  await first.reload() // La prima navigazione precede il controllo del worker.
  await first.waitForFunction(()=>document.querySelector('#connectionState').dataset.state==='online')
  const second = await open()
  await read(first,'A')
  await read(second,'A')
  const cacheA = await active()
  current = B
  for (fault of ['stop','corrupt']) {
    await second.evaluate(async()=>{
      const reg = await navigator.serviceWorker.ready
      await new Promise((resolve,reject)=>{
        reg.addEventListener('updatefound',()=>{
          const worker = reg.installing
          worker.onstatechange = ()=>{
            if (worker.state === 'redundant') resolve()
            if (worker.state === 'installed') reject(Error('Installazione inattesa'))
          }
        },{once:true})
        reg.update().catch(reject)
        setTimeout(()=>reject(Error('Timeout aggiornamento')),8000)
      })
    })
    assert.equal(await active(),cacheA)
    assert.equal(await first.innerText('#reset'),'+1')
    console.log('B respinta:',fault)
  }
  fault = ''
  await context.setOffline(true)
  await context.setOffline(false)
  const waiting = page=>page.waitForSelector('#updateState[data-available=true]')
  await waiting(first)
  await waiting(second)
  assert.equal(await first.getAttribute('#updateState','data-state'),'ready')
  await first.click('#updateState')
  await first.getByRole('dialog',{name:'Aggiornamento pronto'}).waitFor()
  await first.getByRole('button',{name:'Chiudi avviso'}).click()
  assert.ok((await keys()).includes(cacheA))
  assert.equal(await second.getAttribute('#updateState','data-state'),'ready')
  await second.close()
  assert.equal(await first.innerText('#reset'),'+1')
  assert.equal(await first.innerText('h1'),'Passi di carta')
  assert.equal((await keys()).length,3)
  await first.click('#back')
  await first.locator('#updateState[data-available=true]').waitFor()
  await first.close()
  const cacheB = await active()
  assert.notEqual(cacheB,cacheA)
  await context.setOffline(true)
  const pageB = await open()
  await read(pageB,'B')
  console.log('B offline dopo chiusura di entrambe le finestre')
  current = rollback
  await context.setOffline(false)
  await waiting(pageB)
  assert.equal(await pageB.innerText('h1'),'Passi di rame')
  await pageB.close()
  const restored = await active()
  assert(![cacheA,cacheB].includes(restored))
  await context.setOffline(true)
  await read(await open(),'A')
  console.log('Ripristino A offline e cache estranea verificati')
} finally {
  await browser?.close()
  server.close()
}
