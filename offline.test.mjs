import assert from 'node:assert/strict'
import fs from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'

// Una sola copia, senza asset adiacenti. Il contesto sopravvive al cambio di file.
export async function testOffline(browser,width,catalog,longest){
  const dir=fs.mkdtempSync(join(tmpdir(),'chords-offline-'))
  const target=join(dir,'ChordsViewer.html')
  const url=pathToFileURL(target).href
  const context=await browser.newContext({offline:true,viewport:{width,height:800},
    isMobile:width<1000,hasTouch:width<1000})
  const requests=[]
  context.on('request',req=>requests.push(req.url()))
  const fixture=JSON.parse(fs.readFileSync('dist/fixture/dist/catalog.json'))
  const original=catalog.find(song=>song.path===longest)
  const updated=fixture.find(song=>song.artist)
  try {
    for(const [build,expected,song] of [
      ['dist',catalog,original],
      ['dist/fixture/dist',fixture,updated],
      ['dist',catalog,original]
    ]){
      fs.copyFileSync(join(build,'ChordsViewer.html'),target)
      const page=await context.newPage()
      page.setDefaultTimeout(5000)
      page.on('pageerror',err=>{throw err})
      await page.goto(url)
      assert.equal(await page.evaluate(()=>navigator.onLine),false)
      const ids=()=>page.locator('#results button:visible').evaluateAll(nodes=>nodes.map(b=>b.value))
      assert.deepEqual((await ids()).sort(),expected.map(s=>s.id).sort())
      assert.equal(await page.inputValue('#query'),'')
      await page.fill('#query',song.path.split('/').at(-1))
      const index=(await ids()).indexOf(song.id)
      assert.ok(index>=0)
      await page.locator('#results button:visible').nth(index).click()
      assert.equal(await page.textContent('h1'),song.title)
      assert.equal(await page.textContent('#reset'),'0')
      assert.equal(await page.textContent('#play'),'Avvia')
      await page.click('#up')
      assert.equal(await page.textContent('#reset'),'+1')
      if(song===original){
        await page.click('#play')
        await page.waitForFunction(()=>scrollY>0)
        await page.click('#play')
      } else {
        assert.match(await page.textContent('article'),/<em>Testo letterale<\/em>/)
        assert.equal(await page.textContent('article b'),'C#')
      }
      await page.close()
      assert.deepEqual(requests.splice(0),[url])
    }
    console.log(width,'RF13 · avvio offline, sostituzione e ripristino OK')
  } finally {
    await context.close()
    fs.rmSync(dir,{recursive:true,force:true})
  }
}
