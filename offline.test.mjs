import assert from 'node:assert/strict'
import {loadCollections} from './collections.mjs'
import {serveFixture,openOffline} from './pwa-test-fixture.mjs'

// RF13: stesso URL e profilo, versioni complete del catalogo A → B → A.
export async function testOffline(browser,width,catalog,longest){
  const server=await serveFixture('dist/regression/dist-web')
  const url=server.url
  const context=await browser.newContext({viewport:{width,height:800},
    isMobile:width<1000,hasTouch:width<1000})
  const fixture=loadCollections('dist/fixture',{readOnly:true})[0].catalog
  const original=catalog.find(song=>song.path===longest)
  const updated=fixture.find(song=>song.artist)
  const requests=[]
  context.on('request',req=>requests.push(req.url()))
  try {
    const observer=await context.newPage()
    await observer.goto(url+'observer')
    let page=await context.newPage()
    await openOffline(page,url)
    for(const [index,build,expected,song] of [
      [0,'',catalog,original],
      [1,'dist/fixture/dist-web',fixture,updated],
      [2,'dist/regression-rollback/dist-web',catalog,original]
    ]){
      if(index){
        server.use(build)
        await context.setOffline(false)
        await page.evaluate(async()=>{await (await navigator.serviceWorker.ready).update()})
        await page.waitForSelector('#updateState[data-available=true]')
        await page.close()
        await observer.waitForFunction(async()=>{
          const reg=await navigator.serviceWorker.getRegistration()
          return reg?.active?.state==='activated' && !reg.waiting && !reg.installing
        })
        await context.setOffline(true)
        page=await context.newPage()
        // Il primo client successivo alla chiusura deve ricevere il nuovo worker.
        const response=await page.goto(url)
        assert.ok(response?.fromServiceWorker())
        await page.waitForSelector('#connectionState[data-state=offline-ready]')
      }
      assert.equal(await page.evaluate(()=>navigator.onLine),false)
      const ids=()=>page.locator('#results button:visible').evaluateAll(nodes=>nodes.map(b=>b.value))
      assert.deepEqual((await ids()).sort(),expected.map(s=>s.id).sort())
      assert.equal(await page.inputValue('#query'),'')
      await page.fill('#query',song.path.split('/').at(-1))
      const position=(await ids()).indexOf(song.id)
      assert.ok(position>=0)
      await page.locator('#results button:visible').nth(position).click()
      assert.equal(await page.textContent('h1'),song.title)
      assert.equal(await page.textContent('#reset'),'0')
      assert.equal(await page.textContent('#play'),'Avvia')
      await page.click('#up')
      assert.equal(await page.textContent('#reset'),'+1')
      if(song===original){
        await page.click('#play')
        await page.waitForFunction(()=>scrollY>0,undefined,{timeout:10000})
        await page.click('#play')
      } else {
        assert.match(await page.textContent('article'),/<em>Testo letterale<\/em>/)
        assert.equal(await page.textContent('article b'),'C#')
      }
    }
    assert.ok(requests.every(request=>request.startsWith(url)))
    console.log(width,'RF13 · PWA offline, aggiornamento e ripristino OK')
  } finally {
    await context.close()
    server.close()
  }
}
