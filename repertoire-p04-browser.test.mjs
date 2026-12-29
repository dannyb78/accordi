// Synthetic v0.8.2 package. No external server or shared data writes.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {join} from 'node:path'
import {chromium} from 'playwright-core'
import {buildRelease} from './build-release.mjs'
import {fixture} from './release-fixture.mjs'
import {sha256} from './release-input.mjs'
import {encoded,fixtures,ids,reference} from './repertoire-p02-fixtures.mjs'

const root=fs.mkdtempSync('.p04-'), input=join(root,'input'), output=join(root,'output')
let browser
try {
  const config=fixture(input)
  const snapshot=fixtures.F03()
  const {manifest,bytes}=encoded(snapshot)
  const songs=[reference,{...reference,collectionId:ids.b3},{...reference,collectionId:ids.a1}]
  const playlists=JSON.stringify({version:1,playlists:[{id:ids.unknown,title:'Percorso',songs}]})
  const preferences=JSON.stringify({version:1,preferences:[{...reference,transpose:3,scrollPxPerSecond:35}]})
  fs.mkdirSync(join(input,'snapshots',String(manifest.repertoireRevision)),{recursive:true})
  fs.writeFileSync(join(input,manifest.snapshot.path),bytes)
  fs.writeFileSync(join(input,'manifest.json'),JSON.stringify(manifest))
  fs.writeFileSync(join(input,'playlists.json'),playlists)
  fs.writeFileSync(join(input,'preferences.json'),preferences)
  fs.writeFileSync(join(input,'release-config.json'),JSON.stringify({...config,version:'v0.8.2',
    sourceRevision:manifest.sourceRevision,snapshotSha256:manifest.snapshot.sha256,
    playlistsSha256:sha256(playlists),preferencesSha256:sha256(preferences)}))
  await buildRelease(input,output)
  const meta=JSON.parse(fs.readFileSync(join(output,'metadata.json'),'utf8'))
  assert.equal(meta.clientSchemaVersion,2)
  assert.deepEqual(meta.manifest,manifest)
  const web=join(output,'web')
  const js=fs.readdirSync(join(web,'assets')).find(name=>name.endsWith('.js'))
  const bundle=fs.readFileSync(join(web,'assets',js),'utf8')
  for(const marker of [manifest.snapshot.sha256,'chords-repertoire-v2',ids.b3]) assert.ok(bundle.includes(marker),marker)
  console.log('P04-B04 · build isolata v0.8.2, schema 2 e marker verificati')
  if(!process.argv.includes('--build-only')) {
    browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'})
    for(const width of [360,768,1280]) {
      const ctx=await browser.newContext({viewport:{width,height:720},serviceWorkers:'block'})
      try {
        const page=await ctx.newPage(), errors=[]
        page.on('pageerror',error=>errors.push(error.message))
        page.setDefaultTimeout(12000)
        const origin='http://127.0.0.1:8765'
        await page.route('**/*',route=>{
          const url=new URL(route.request().url())
          if(url.origin!==origin||url.pathname.startsWith('/repertoire/')) return route.abort()
          const name=url.pathname.slice(1)||'index.html'
          if(!/^(?:index\.html|offline\.js|manifest\.webmanifest|icon-\d+\.png|assets\/[\w.-]+)$/.test(name))
            return route.fulfill({status:404,body:''})
          return route.fulfill({path:join(web,name)})
        })
        await page.goto(origin+'/')
        await page.waitForSelector('#package:visible')
        assert.equal(await page.inputValue('#package'),ids.a)
        assert.ok(await page.isHidden('#collection'))
        await page.fill('#query','Altro')
        await page.selectOption('#package',ids.b)
        const selectors = await page.locator('#package,#collection').evaluateAll(nodes=>nodes.map(el=>{
          const {x,width,height}=el.getBoundingClientRect()
          return [x,width,height]
        }))
        assert.deepEqual(selectors[0],selectors[1])
        assert.equal(await page.inputValue('#collection'),ids.b1)
        assert.equal(await page.inputValue('#query'),'')
        await page.fill('#query','Esercizio')
        await page.locator('#results button:visible').click()
        await page.waitForSelector('main:visible')
        assert.match(await page.textContent('article'),/B1 uno/)
        assert.equal(Number(await page.textContent('#reset')),3)
        assert.equal(await page.textContent('#speedReset'),'35')
        await page.goBack()
        await page.waitForSelector('#catalog:visible')
        assert.equal(await page.inputValue('#query'),'Esercizio')
        await page.selectOption('#collection',ids.b3)
        assert.equal(await page.textContent('#count'),'Raccolta vuota')
        await page.selectOption('#package',ids.a)
        assert.equal(await page.inputValue('#query'),'Altro')
        await page.goForward()
        await page.waitForSelector('main:visible')
        assert.match(await page.textContent('article'),/B1 uno/)
        await page.goBack()
        await page.waitForSelector('#catalog:visible')
        assert.equal(await page.inputValue('#package'),ids.b)
        assert.equal(await page.inputValue('#collection'),ids.b1)
        assert.equal(await page.inputValue('#query'),'Esercizio')
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
        await page.selectOption('#package',ids.a)
        await page.click('#playlists')
        await page.getByRole('button',{name:'Percorso · 3',exact:true}).click()
        assert.ok(await page.locator('#lists button').filter({hasText:'Non disponibile'}).isDisabled())
        await page.locator('#lists button').filter({hasText:'B · B1'}).click()
        await page.waitForSelector('main:visible')
        assert.match(await page.textContent('article'),/B1 uno/)
        await page.getByRole('button',{name:'Successivo ›',exact:true}).click()
        assert.match(await page.textContent('article'),/A1 uno/)
        await page.click('#library')
        await page.waitForSelector('#catalog:visible')
        assert.equal(await page.inputValue('#package'),ids.a)
        assert.equal(await page.inputValue('#query'),'Altro')
        await page.click('#settings')
        await page.selectOption('#defaultNotation','IT')
        await page.fill('#defaultSpeed','63')
        await page.click('#library')
        await page.locator('#results button:visible').first().click()
        assert.equal(await page.getAttribute('#notation','data-notation'),'INTL')
        await page.reload()
        await page.waitForSelector('#notation:visible')
        assert.equal(await page.getAttribute('#notation','data-notation'),'IT')
        assert.equal(await page.textContent('#speedReset'),'23')
        await page.click('#notation')
        await page.click('#library')
        await page.locator('#results button:visible').first().click()
        assert.equal(await page.getAttribute('#notation','data-notation'),'INTL')
        await page.reload()
        await page.waitForSelector('#notation:visible')
        assert.equal(await page.getAttribute('#notation','data-notation'),'IT')
        assert.equal(await page.textContent('#speedReset'),'23')
        assert.deepEqual(errors,[])
        console.log('P04-B05 · navigazione e playlist',width)
      } finally { await ctx.close() }
    }
  }
} finally {
  await browser?.close()
  fs.rmSync(root,{recursive:true,force:true})
}
