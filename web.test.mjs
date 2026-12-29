import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createServer } from 'node:http'
import { chromium } from 'playwright-core'

async function verifyBack(page,filter) {
  const url = page.url()
  assert.deepEqual(await page.evaluate(()=>history.state.chordsViewerSong),{collectionId:"5bd965e1-67ca-4944-ae2f-77edfcbee8a8",songId:"demo-02"})
  await page.goBack()
  await page.waitForSelector('#catalog')
  assert.equal(page.url(),url)
  assert.equal(await page.inputValue('#query'),filter)
  assert.equal(await page.textContent('#play'),'Avvia')
  assert.equal(await page.evaluate(()=>history.state?.chordsViewerSong),undefined)
  await page.goForward()
  await page.waitForSelector('main:visible')
  assert.equal(await page.innerText('h1'),'Città di vetro')
  await page.click('#back')
  await page.waitForSelector('#catalog')
  assert.equal(await page.evaluate(()=>history.state?.chordsViewerSong),undefined)
}

const root = 'dist-web/'
const types = {html:'text/html', js:'text/javascript', css:'text/css', png:'image/png', webmanifest:'application/manifest+json'}
const assets = new Map()
const html = fs.readFileSync(root+'index.html','utf8')
const refs = [...html.matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g)].map(m=>m[1])
assert.deepEqual(refs.map(p=>p.split('.').pop()).sort(), ['css','js'])
refs.push('offline.js','sw.js','manifest.webmanifest','icon-192.png','icon-512.png')
for (const path of ['index.html', ...refs]) {
  const data = fs.readFileSync(root+path)
  assets.set('/accordi/'+path, [types[path.split('.').pop()],data])
}
const entries = fs.readdirSync(root,{recursive:true}).map(path=>path.replaceAll('\\','/')).sort()
assert.deepEqual(entries, ['assets','index.html',...refs].sort())
for (const path of entries) assert(!fs.lstatSync(root+path).isSymbolicLink())
const js = fs.readFileSync(root+refs.find(p=>p.endsWith('.js')),'utf8')
assert.deepEqual([...new Set(js.match(/songs\/[^"'$\x60\n]*?\.crd/g))].sort(),
  ['songs/prova-breve.crd','songs/prova-lunga.crd'])

let fault = ''
const server = createServer((req,res)=>{
  if (fault && req.url === '/accordi/icon-512.png') {
    if (fault === 'interruzione') return res.destroy()
    return res.writeHead(200,{'Content-Type':'image/png'}).end('corrotto')
  }
  const asset = assets.get(req.url === '/accordi/' ? '/accordi/index.html' : req.url)
  if (!asset) return res.writeHead(404).end()
  res.writeHead(200,{'Content-Type':asset[0]+'; charset=utf-8'}).end(asset[1])
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url = 'http://127.0.0.1:'+server.address().port+'/accordi/'
let browser
try {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium'})
  for (const width of [320,360,390,480,600,768,899,900,901,1024,1280,1440]) {
    const page = await browser.newPage({viewport:{width,height:720}})
    const errors = []
    page.on('pageerror', e=>errors.push(e.message))
    await page.addInitScript(()=>{
      window.__updateChecks = 0
      window.__updateIntervals = []
      const nativeInterval = window.setInterval.bind(window)
      window.setInterval = (callback,delay,...args)=>{
        window.__updateIntervals.push(delay)
        return nativeInterval(callback,delay,...args)
      }
      if (window.ServiceWorkerRegistration?.prototype?.update) {
        const original = window.ServiceWorkerRegistration.prototype.update
        window.ServiceWorkerRegistration.prototype.update = function(...args){
          window.__updateChecks++
          return original.apply(this,args)
        }
      }
    })
    const previous = 'data:text/html,Prima'
    await page.goto(previous)
    await page.route('**/*', route=>{
      const target = route.request().url()
      if (target === url || refs.some(path=>target === url+path)) return route.continue()
      errors.push(target)
      return route.abort()
    })
    await page.goto(url)
    await page.locator('#connectionState[data-state=online]').waitFor({timeout:8000})
    assert.equal(await page.locator('#connectionOnline').isVisible(),true)
    assert.equal(await page.locator('#updateState').getAttribute('data-available'),'false')
    assert.equal(await page.locator('#offline').evaluate(el=>el.classList.contains('visually-hidden')),true)
    assert.ok(await page.evaluate(()=>window.__updateIntervals.includes(60000)))
    const checksBeforeForeground = await page.evaluate(()=>window.__updateChecks)
    await page.evaluate(()=>{
      Object.defineProperty(document,'visibilityState',{configurable:true,value:'visible'})
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await page.waitForFunction(before=>window.__updateChecks>before,checksBeforeForeground,{timeout:4000})
    await page.evaluate(()=>window.dispatchEvent(new CustomEvent('accordi:data-sync',{detail:{state:'syncing'}})))
    assert.equal(await page.locator('#connectionState').getAttribute('data-state'),'syncing')
    assert.match(await page.locator('#connectionSync').evaluate(el=>getComputedStyle(el).animationName),/connection-spin/)
    await page.evaluate(()=>window.dispatchEvent(new CustomEvent('accordi:data-sync',{detail:{state:'synced'}})))
    assert.equal(await page.locator('#connectionState').getAttribute('data-state'),'online')
    await page.context().setOffline(true)
    await page.waitForFunction(()=>document.querySelector('#connectionState').dataset.state==='offline-ready')
    assert.equal(await page.locator('#connectionOffline').isVisible(),true)
    await page.evaluate(()=>window.dispatchEvent(new CustomEvent('accordi:offline-cache',{detail:{ready:false}})))
    assert.equal(await page.locator('#connectionState').getAttribute('data-state'),'offline-unavailable')
    assert.equal(await page.locator('#connectionUnavailable').isVisible(),true)
    await page.evaluate(()=>window.dispatchEvent(new CustomEvent('accordi:offline-cache',{detail:{ready:true}})))
    assert.equal(await page.locator('#connectionState').getAttribute('data-state'),'offline-ready')
    await page.context().setOffline(false)
    await page.waitForFunction(()=>document.querySelector('#connectionState').dataset.state==='online')
    const session = await page.context().newCDPSession(page)
    const manifest = await session.send('Page.getAppManifest')
    assert.equal(manifest.url, url+'manifest.webmanifest')
    assert.deepEqual(manifest.errors, [])
    const app = JSON.parse(manifest.data)
    assert.equal(app.name,'Chords Viewer')
    assert.equal(app.short_name,'Accordi')
    assert.equal(app.display,'standalone')
    assert.equal(app.lang,'it')
    for (const key of ['start_url','scope','id'])
      assert.equal(new URL(app[key],manifest.url).href,url)
    assert.equal(await page.locator('meta[name=theme-color]').getAttribute('content'),app.theme_color)
    assert.equal(app.icons.length,2)
    for (const size of [192,512]) {
      const icon = app.icons.find(i=>i.sizes===size+'x'+size)
      assert.equal(icon.src,'./icon-'+size+'.png')
      assert.equal(icon.type,'image/png')
      assert.deepEqual(await page.evaluate(async src=>{
        const image = new Image()
        image.src = src
        await image.decode()
        return [image.naturalWidth,image.naturalHeight]
      },icon.src), [size,size])
    }
    assert.deepEqual(await page.locator('#results button').evaluateAll(bs=>bs.map(b=>b.value).sort()),
      ['demo-01','demo-02'])
    assert.equal(await page.locator('#collection option').count(),1)
    assert.ok(await page.isHidden('#collection'))
    await page.fill('#query','breve')
    assert.equal(await page.locator('#results button:visible').count(),1)
    await page.click('#results button:visible')
    assert.match(await page.innerText('article'), /D\/F#/)
    assert.equal(await page.getAttribute('#notation','data-notation'),'INTL')
    await page.click('#notation')
    assert.match(await page.innerText('article'), /Re\/Fa#/)
    await page.click('#notation')
    assert.match(await page.innerText('article'), /D\/F#/)
    if (width===320 || width===768 || width===1440) {
      // Simulated monotonic clock, running the actual play/pause handlers.
      const probe = await page.evaluate(()=>{
        const get=id=>document.getElementById(id)
        const play=get('play'), callbacks=new Map()
        const raf=window.requestAnimationFrame, cancel=window.cancelAnimationFrame
        const base=performance.now(), initialY=scrollY
        let seq=0
        window.requestAnimationFrame=fn=>{callbacks.set(++seq,fn);return seq}
        window.cancelAnimationFrame=id=>callbacks.delete(id)
        const result=[]
        const step=ms=>{
          const queue=[...callbacks.values()]
          callbacks.clear()
          queue.forEach(fn=>fn(base+ms))
          result.push([play.textContent,callbacks.size,scrollY])
        }
        try {
          play.click()
          step(100)
          get('up').click();get('fontUp').click();get('fontDown').click()
          get('notation').click();get('notation').click();get('reset').click()
          step(1100);step(2100);step(3100);step(4100)
          play.click();step(5100)
          play.click();play.click();play.click()
          window.dispatchEvent(new Event('pagehide'))
          step(6100)
          play.click();get('toggleChords').click();get('toggleChords').click()
          step(7100)
          play.click()
          Object.defineProperty(document,'hidden',{configurable:true,value:true})
          document.dispatchEvent(new Event('visibilitychange'))
          delete document.hidden
          step(8100)
          return {result,initialY}
        } finally {
          window.requestAnimationFrame=raf
          window.cancelAnimationFrame=cancel
        }
      })
      assert.deepEqual(probe.result,['5','4','3','2','1','Avvia','Avvia','Avvia','Avvia']
        .map((label,i)=>[label,i<5?1:0,probe.initialY]))
    }
    const controlLayout = await page.locator('.controls').evaluate(el => {
      const reset = el.querySelector('#speedReset')
      // Simula lo stato in cui il ripristino viene mostrato dopo il caricamento delle preferenze.
      reset.hidden = false
      const resetBox = reset.getBoundingClientRect(), controlsBox = el.getBoundingClientRect()
      const resetVisible = !reset.hidden && getComputedStyle(reset).display !== 'none'
      const visible = [...el.children].filter(node => getComputedStyle(node).display !== 'none' && getComputedStyle(node).position !== 'absolute')
        .map(node => node.getBoundingClientRect()).filter(box => box.width && box.height)
        .sort((a,b) => a.top-b.top)
      const rowBands = []
      for (const box of visible) {
        const band = rowBands.find(item => box.top < item.bottom && box.bottom > item.top)
        if (band) {
          band.top = Math.min(band.top,box.top)
          band.bottom = Math.max(band.bottom,box.bottom)
        } else rowBands.push({top:box.top,bottom:box.bottom})
      }
      return {
        rows:rowBands.length,
        speedWidth:el.querySelector('label').getBoundingClientRect().width,
        resetVisible,
        resetInside:!resetVisible || (resetBox.left >= controlsBox.left && resetBox.right <= controlsBox.right && resetBox.bottom <= controlsBox.bottom + 1)
      }
    })
    assert.ok(controlLayout.rows === (width<=615?2:1), `Comandi su più di due righe a ${width}px: ${JSON.stringify(controlLayout)}`)
    if (width<=900) {
      assert.ok(controlLayout.speedWidth <= 150, `Barra velocità troppo larga a ${width}px: ${JSON.stringify(controlLayout)}`)
      assert.ok(controlLayout.resetInside, `Ripristino velocità fuori dal layout a ${width}px: ${JSON.stringify(controlLayout)}`)
    }
    for (const selector of ['#connectionState','#updateState','#wake']) {
      const box = await page.locator(selector).boundingBox()
      const icon = await page.locator(selector+' svg:visible').first().boundingBox()
      assert.ok(box && icon, `Indicatore o icona non visibile: ${selector}`)
      assert.ok(Math.abs((icon.x+icon.width/2)-(box.x+box.width/2))<1, `Icona non centrata: ${selector}`)
      assert.ok(Math.abs((icon.y+icon.height/2)-(box.y+box.height/2))<1, `Icona non centrata verticalmente: ${selector}`)
    }
    assert.ok(await page.locator('article b:visible').count()>0)
    assert.equal(await page.locator('#chordIconNote').isVisible(),true)
    assert.equal(await page.locator('main small').innerText(),'Raccolta test · Demo · D')
    assert.equal(await page.getByText('Traspositore',{exact:true}).isVisible(),true)
    assert.equal(await page.locator('.controls').evaluate(el=>getComputedStyle(el).columnGap),width<=900?'10px':'16px')
    assert.equal(await page.locator('article').evaluate(el=>el.style.fontSize),'1em')
    const titleBase = await page.locator('h1').evaluate(el=>parseFloat(getComputedStyle(el).fontSize))
    const singButton = await page.locator('#toggleChords').boundingBox()
    const playButton = await page.locator('#play').boundingBox()
    assert.ok(singButton && playButton)
    assert.deepEqual(await page.locator('.controls > [role=group]').evaluateAll(groups=>groups.map(g=>g.getAttribute('aria-label'))),
      ['Traspositore','Dimensione caratteri','Autoscroll','Visualizzazione'])
    assert.equal(await page.locator('.display-buttons > :last-child').getAttribute('id'),'toggleChords')
    assert.equal(await page.locator('.display-buttons > :first-child').getAttribute('id'),'notation')
    assert.equal(await page.textContent('#notation'),'Do/C')
    assert.equal(await page.locator('.scroll-control .control-caption').textContent(),'Autoscroll')
    assert.deepEqual(await page.locator('.scroll-buttons').evaluate(e=>[...e.querySelectorAll('button,input')].map(c=>c.id)),['play','readerSpeed','speedReset'])

    const measureControls = () => page.locator('.controls').evaluate(el=>{
      const buttons = [...el.querySelectorAll('button,input[type=range]')]
        .map(node=>({id:node.id || 'speed',box:node.getBoundingClientRect()}))
        .filter(item=>item.box.width && item.box.height)
      const overlaps = []
      const outside = []
      for (let i=0;i<buttons.length;i++) {
        const a = buttons[i]
        if (a.box.left < -1 || a.box.right > innerWidth+1)
          outside.push(a.id)
        for (let j=i+1;j<buttons.length;j++) {
          const b = buttons[j]
          if (a.box.left < b.box.right-1 &&
              a.box.right > b.box.left+1 &&
              a.box.top < b.box.bottom-1 &&
              a.box.bottom > b.box.top+1)
            overlaps.push([a.id,b.id])
        }
      }
      return {overlaps,outside}
    })
    const before = await page.locator('.controls').boundingBox()
    await page.click('#notation')
    assert.equal(await page.getAttribute('#notation','data-notation'),'IT')
    assert.equal(await page.locator('#notation [data-name=IT]').evaluate(e=>getComputedStyle(e).textDecorationLine),'underline')
    assert.deepEqual(await page.locator('.controls').boundingBox(),before)
    await page.click('#notation')
    await page.click('#play')
    assert.equal(await page.textContent('#play'),'5')
    assert.deepEqual(await page.locator('.controls').boundingBox(),before)
    await page.click('#play')
    const geometry = await measureControls()
    assert.deepEqual(geometry.overlaps,[],`Controlli sovrapposti a ${width}px`)
    assert.deepEqual(geometry.outside,[],`Controlli fuori viewport a ${width}px`)
    if ([320,360,600,768,1024,1440].includes(width)) {
      const portrait = page.viewportSize()
      await page.setViewportSize({width:portrait.height,height:portrait.width})
      const rotated = await measureControls()
      assert.deepEqual(rotated,{overlaps:[],outside:[]})
      await page.setViewportSize(portrait)
    }
    if (width<=900) {
      assert.ok(playButton.width<=100,`Avvia troppo largo a ${width}px`)
      assert.ok(singButton.x>playButton.x)
      assert.ok(Math.abs(singButton.y-playButton.y)<1)
    } else {
      const fontButton = await page.locator('#fontUp').boundingBox()
      assert.ok(Math.abs(singButton.y+singButton.height-fontButton.y-fontButton.height)<1)
    }
    assert.equal(await page.locator('#fontDown').isDisabled(),false)
    assert.equal(await page.locator('#fontUp').isDisabled(),false)
    const baseFonts = await page.locator('article').evaluate(el=>({
      lyric:parseFloat(getComputedStyle(el.querySelector('i')).fontSize),
      chord:parseFloat(getComputedStyle(el.querySelector('b')).fontSize)
    }))
    await page.click('#fontDown')
    assert.equal(await page.locator('article').evaluate(el=>el.style.fontSize),'0.9em')
    const titleScaled = await page.locator('h1').evaluate(el=>parseFloat(getComputedStyle(el).fontSize))
    assert.ok(Math.abs(titleScaled/titleBase-0.9)<0.02)
    const scaledFonts = await page.locator('article').evaluate(el=>({
      lyric:parseFloat(getComputedStyle(el.querySelector('i')).fontSize),
      chord:parseFloat(getComputedStyle(el.querySelector('b')).fontSize)
    }))
    assert.ok(Math.abs(scaledFonts.lyric/baseFonts.lyric-0.9)<0.02)
    assert.ok(Math.abs(scaledFonts.chord/baseFonts.chord-0.9)<0.02)
    await page.click('#fontDown')
    await page.click('#fontDown')
    assert.equal(await page.locator('article').evaluate(el=>el.style.fontSize),'0.7em')
    assert.equal(await page.locator('#fontDown').isDisabled(),true)
    await page.click('#fontUp')
    assert.equal(await page.locator('article').evaluate(el=>el.style.fontSize),'0.8em')
    for(let i=0;i<7;i++) await page.click('#fontUp')
    assert.equal(await page.locator('article').evaluate(el=>el.style.fontSize),'1.5em')
    assert.equal(await page.locator('#fontUp').isDisabled(),true)
    const titleBeforeLongText = await page.locator('h1').textContent()
    await page.locator('h1').evaluate(el=>{
      el.textContent = 'TitoloDiProvaMoltoLungoSenzaSpaziPerVerificareIlRitornoACapoSuSchermiStretti'.repeat(2)
    })
    const longTitleBox = await page.locator('h1').evaluate(el=>({scrollWidth:el.scrollWidth,clientWidth:el.clientWidth}))
    assert.ok(longTitleBox.scrollWidth<=longTitleBox.clientWidth+1,
      `Titolo lungo fuori viewport a ${width}px e scala 150%: ${JSON.stringify(longTitleBox)}`)
    await page.locator('h1').evaluate((el,title)=>{el.textContent=title},titleBeforeLongText)
    await page.click('#fontDown')
    for(let i=0;i<3;i++) await page.click('#fontDown')
    assert.equal(await page.locator('article').evaluate(el=>el.style.fontSize),'1.1em')
    assert.equal(await page.evaluate(()=>sessionStorage.getItem('chords-viewer:font-scale')),'11')
    assert.equal(await page.locator('#chordIconMicrophone').isVisible(),false)
    assert.equal(await page.getAttribute('#toggleChords','aria-label'),'Modalità canta')
    assert.equal(await page.getAttribute('#toggleChords','title'),'Nascondi accordi')
    await page.click('#up')
    assert.equal(await page.innerText('#reset'),'+1')
    await page.click('#reset')
    assert.match(await page.innerText('article'), /D\/F#/)
    // La fixture breve può non produrre overflow a 768 px: crea spazio di scorrimento controllato.
    await page.evaluate(()=>{document.body.style.paddingBottom='2000px'})
    await page.click('#play')
    await page.waitForFunction(()=>scrollY>0,undefined,{timeout:10000})
    assert.equal(await page.getAttribute('#play','aria-pressed'),'true')
    await page.click('#toggleChords')
    assert.equal(await page.getAttribute('#toggleChords','aria-pressed'),'true')
    assert.equal(await page.locator('#notation').isVisible(),false)
    assert.equal(await page.locator('#play').isVisible(),false)
    assert.equal(await page.locator('.transpose-control').isVisible(),false)
    assert.equal(await page.locator('.controls label').isVisible(),false)
    assert.equal(await page.locator('#speedReset').isVisible(),false)
    assert.equal(await page.getAttribute('#play','aria-pressed'),'false')
    assert.equal(await page.getAttribute('#toggleChords','title'),'Mostra accordi')
    assert.equal(await page.evaluate(()=>sessionStorage.getItem('chords-viewer:show-chords')),'hidden')
    assert.equal(await page.locator('article b:visible').count(),0)
    assert.equal(await page.locator('#chordIconNote').isVisible(),false)
    assert.equal(await page.locator('#chordIconMicrophone').isVisible(),true)
    const singLayout = await page.locator('.controls').evaluate(el=>{
      const down = el.querySelector('#fontDown').getBoundingClientRect()
      const up = el.querySelector('#fontUp').getBoundingClientRect()
      const sing = el.querySelector('#toggleChords').getBoundingClientRect()
      return {
        sameRow:Math.abs(down.bottom-sing.bottom)<1 &&
                Math.abs(up.bottom-sing.bottom)<1,
        separated:down.right<=up.left && up.right<=sing.left,
        inside:down.left>=0 && sing.right<=innerWidth+1,
        visible:down.width>0 && up.width>0 && sing.width>0
      }
    })
    assert.ok(singLayout.sameRow,`Canta su piu righe a ${width}px`)
    assert.ok(singLayout.separated,`Controlli Canta sovrapposti a ${width}px`)
    assert.ok(singLayout.inside,`Controlli Canta fuori viewport a ${width}px`)
    assert.ok(singLayout.visible,`Controlli Canta mancanti a ${width}px`)
    assert.ok(await page.locator('article i:visible').count()>0)
    // Verifica il riconoscimento dal CRD reale della fixture, non da HTML costruito a mano.
    const chordOnly = page.locator('article .line.chord-only')
    assert.equal(await chordOnly.count(),1)
    assert.equal(await chordOnly.isVisible(),false)
    const lyricRow = page.locator('article .line').filter({hasText:'Parole'})
    assert.equal(await lyricRow.count(),1)
    assert.equal(await lyricRow.isVisible(),true)
    assert.match((await lyricRow.innerText()).replace(/\s+/g,' ').trim(),/Parole in chiaro/)
    const rows = await page.locator('article .line').evaluateAll(nodes =>
      nodes.map(node => ({
        text: node.textContent,
        chordOnly: node.classList.contains('chord-only'),
        note: !!node.querySelector('.note')
      }))
    )
    assert.ok(rows.some(row => row.text === '' && !row.chordOnly))
    assert.ok(rows.some(row => row.note && row.text.includes('Nota di prova') && !row.chordOnly))
    await page.click('#back')
    await page.click('#clear')
    await page.click('button[value="demo-02"]')
    assert.equal(await page.innerText('h1'),'Città di vetro')
    assert.equal(await page.locator('main small').innerText(),'Raccolta test')
    assert.equal(await page.locator('article').evaluate(el=>el.style.fontSize),'1.1em')
    assert.match(await page.innerText('article'), /Finestra\s+80/)
    assert.equal(await page.getAttribute('#toggleChords','aria-pressed'),'true')
    assert.equal(await page.locator('article b:visible').count(),0)
    assert.equal(await page.locator('#up').isVisible(),false)
    assert.equal(await page.locator('#reset').isVisible(),false)
    await page.reload()
    await page.waitForSelector('main:visible')
    assert.equal(await page.innerText('h1'),'Città di vetro')
    assert.equal(await page.getAttribute('#toggleChords','aria-pressed'),'true')
    assert.equal(await page.locator('article b:visible').count(),0)
    await page.click('#toggleChords')
    assert.equal(await page.getAttribute('#toggleChords','aria-pressed'),'false')
    assert.equal(await page.locator('#up').isVisible(),true)
    await page.click('#up')
    assert.equal(await page.innerText('#reset'),'+1')
    assert.ok(await page.locator('article b:visible').count()>0)
    await page.click('#reset')
    assert.equal(await page.locator('#play').isVisible(),true)
    assert.equal(await page.locator('.transpose-control').isVisible(),true)
    assert.equal(await page.locator('.controls label').isVisible(),true)
    assert.ok(await page.locator('article b:visible').count()>0)
    assert.equal(await page.locator('#chordIconNote').isVisible(),true)
    assert.equal(await page.locator('#chordIconMicrophone').isVisible(),false)
    assert.equal(await page.evaluate(()=>sessionStorage.getItem('chords-viewer:show-chords')),'visible')
    assert.equal(await page.getAttribute('#play','aria-pressed'),'false')
    assert.equal(await page.locator('#play').getAttribute('data-active'),'false')
    assert.equal(await page.locator('#play').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(34, 70, 76)')
    await page.click('#play')
    assert.equal(await page.getAttribute('#play','aria-pressed'),'true')
    assert.equal(await page.locator('#play').getAttribute('data-active'),'true')
    assert.equal(await page.locator('#play').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(172, 230, 206)')
    await page.click('#play')
    assert.equal(await page.getAttribute('#play','aria-pressed'),'false')
    assert.equal(await page.locator('#play').getAttribute('data-active'),'false')
    assert.equal(await page.locator('#play').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(34, 70, 76)')
    await page.click('#play')
    await page.waitForFunction(()=>scrollY>0,undefined,{timeout:10000})
    assert.equal(await page.getAttribute('#play','aria-pressed'),'true')
    const y = await page.evaluate(()=>scrollY)
    await page.click('#notation')
    assert.equal(await page.getAttribute('#play','data-state'),'playing')
    assert.ok(await page.evaluate(()=>scrollY)>=y-1)
    await verifyBack(page,'')
    assert.equal(await page.getAttribute('#notation','data-notation'),'IT')
    await page.goBack()
    assert.equal(page.url(),previous)
    assert.deepEqual(errors,[])
    await page.close()
    console.log('Demo web verificata a',width,'px')
  }
  const fresh = await browser.newPage({viewport:{width:360,height:720}})
  await fresh.goto(url)
  await fresh.waitForSelector('#results button')
  assert.equal(await fresh.evaluate(()=>sessionStorage.getItem('chords-viewer:show-chords')),null)
  await fresh.click('button[value="demo-01"]')
  assert.equal(await fresh.innerText('h1'),'Passi di carta')
  assert.equal(await fresh.getAttribute('#toggleChords','aria-pressed'),'false')
  assert.equal(await fresh.locator('article').evaluate(el=>el.style.fontSize),'1em')
  assert.equal(await fresh.evaluate(()=>sessionStorage.getItem('chords-viewer:font-scale')),null)
  assert.ok(await fresh.locator('article b:visible').count()>0)
  assert.equal(await fresh.locator('#chordIconNote').isVisible(),true)
  assert.equal(await fresh.locator('#chordIconMicrophone').isVisible(),false)
  await fresh.close()
  console.log('Nuova sessione: accordi visibili')

  for (const kind of ['interruzione','corruzione']) {
    fault = kind
    const page = await browser.newPage()
    await page.goto(url)
    await page.getByText('Offline non disponibile',{exact:true}).waitFor({timeout:18000})
    assert.deepEqual(await page.evaluate(()=>caches.keys()),[])
    assert.equal(await page.locator('#results button').count(),2)
    fault = ''
    await page.reload()
    await page.getByText('Disponibile offline',{exact:true}).waitFor({timeout:8000})
    await page.close()
    console.log(kind, 'rilevata, ripristino OK')
  }
  const profile = fs.mkdtempSync(join(tmpdir(),'accordi-web-'))
  let context
  try {
    const launch = offline=>chromium.launchPersistentContext(profile,{
      executablePath:process.env.CHROMIUM || '/usr/bin/chromium',offline,
      viewport:{width:360,height:720}
    })
    context = await launch(false)
    const online = context.pages()[0]
    await online.goto(url)
    await online.getByText('Disponibile offline',{exact:true}).waitFor({timeout:8000})
    await context.close()
    await new Promise(resolve=>server.close(resolve))
    context = await launch(true)
    const page = context.pages()[0]
    for (const [width,suffix] of [[360,''],[768,'index.html'],[1280,'']]) {
      await page.setViewportSize({width,height:720})
      const response = await page.goto(url+suffix)
      assert(response.fromServiceWorker())
      await page.getByText('Disponibile offline',{exact:true}).waitFor({timeout:8000})
      await page.fill('#query','lunga')
      await page.click('#results button:visible')
      assert.match(await page.innerText('article'), /Finestra\s+80/)
      await page.click('#up')
      assert.equal(await page.innerText('#reset'),'+1')
      await page.click('#reset')
      await page.click('#play')
      await page.waitForFunction(()=>scrollY>0,undefined,{timeout:10000})
      await verifyBack(page,'lunga')
    }
    assert.equal(await page.evaluate(async()=>{
      try { await fetch('./estraneo.txt'); return true } catch { return false }
    }),false)
    console.log('Riavvio Chromium offline con server spento OK')
  } finally {
    await context?.close()
    fs.rmSync(profile,{recursive:true,force:true})
  }
} finally {
  await browser?.close()
  if (server.listening) server.close()
}
