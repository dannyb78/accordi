import fs from 'node:fs'
import assert from 'node:assert/strict'
import {compileFixture} from './viewer.test.mjs'
import {fake} from './wake.test.mjs'

const root='dist/multi'
const html=new URL('./dist/multi/dist/ChordsViewer.html',import.meta.url)
const config=['Mare','Montagna','Da riempire'].map((label,i)=>({
  label,root:'set-'+i,collectionId:'ab71cb23-4aea-41f0-b938-1583b515402'+i
}))
const songId='d214bd1d-f4e2-4595-986b-277af0181386'
const path='songs/Prima luce.crd'

export function buildMulti(){
  const titles=['Vento','Sentiero','Ombre','Pioggia','Riflessi','Brezza']
  const keys=['C','D','G','A','Em','Am']
  const progressions=['C G/B Am F','D A/C# Bm G','G D/F# Em C','A E/G# F#m D','Em C G D','Am F C G']
  for(const [i,set] of config.entries()){
    const dir=root+'/'+set.root
    fs.mkdirSync(dir+'/songs',{recursive:true})
    const ids=[]
    if(i<2){
      const artist=i?'Coro delle Vette':'Coro del Porto'
      const verse=i?
        '[D]Prima luce sul [A/C#]crinale\n[Bm]Sopra i pini il [G]sole sale':
        '[C]Prima luce sul [G/B]pontile\n[Am]Sotto il faro il [F]mare tace'
      const refrain=i?'[G]Passo a passo [A]salirò\n[D]Tra le nuvole [D]canterò':
        '[F]Onda dopo [G]onda andrò\n[C]Dove il vento [C]seguirò'
      const exercise=Array.from({length:6},(_,n)=>
        `{Verse:Strofa ${n+1}}\n${verse}\n{soc}\n${refrain}\n{eoc}`).join('\n\n')
      ids.push([songId,path])
      fs.writeFileSync(dir+'/'+path,`{title:Prima luce}\n{artist:${artist}}\n{key:${i?'D':'C'}}\n${exercise}`)
      for(let j=0;j<20;j++){
        const key=(j+i)%keys.length
        const title='Studio '+String(j+1).padStart(2,'0')+' · '+titles[(j+i*3)%titles.length]
        const file='songs/studio-'+(j+1)+'.crd'
        ids.push(['7c81f512-559a-4212-848d-'+String(j+1).padStart(12,'0'),file])
        const chords=progressions[key].split(' ').map(c=>'['+c+']    ').join('')
        const lines=Array.from({length:12},(_,n)=>`{c:Giro ${n+1}}\n${chords}`).join('\n')
        fs.writeFileSync(dir+'/'+file,`{title:${title}}\n{artist:${artist}}\n{key:${keys[key]}}\n${lines}`)
      }
    }
    fs.writeFileSync(dir+'/song-ids.json',JSON.stringify(ids))
  }
  fs.writeFileSync(root+'/collections.json',JSON.stringify(config))
  compileFixture(root)
}

export async function testMulti(browser,width){
  const [sea,hill,empty]=config.map(s=>s.collectionId)
  for(const web of [false,true]){
    const page=await browser.newPage({viewport:{width,height:800},offline:true,isMobile:width<1000,hasTouch:width<1000})
    page.setDefaultTimeout(5000)
    page.on('pageerror',err=>{throw err})
    await page.addInitScript(fake)
    // Stesso HTML intercettato in locale per provare History senza server.
    const url=web?'http://localhost/accordi/':html.href
    if(web)await page.route(url,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(html)}))
    const requests=[]
    page.on('request',req=>requests.push(req.url()))
    await page.goto(url)
    assert.equal(await page.locator('#collection option').count(),3)
    const pick=id=>page.selectOption('#collection',id)
    const search=term=>page.fill('#query',term)
    const pos=()=>page.evaluate(()=>scrollY)
    const open=()=>page.locator('#results button:visible').first().click()
    const back=async()=>{
      await page.click('#library')
      await page.waitForSelector('#catalog')
    }
    async function check(id,term,y){
      assert.equal(await page.inputValue('#collection'),id)
      assert.equal(await page.inputValue('#query'),term)
      assert.equal(await pos(),y)
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await page.click('#wake')
    await search('porto')
    await page.evaluate(()=>scrollTo(0,320))
    await pick(hill)
    await check(hill,'',0)
    await search('porto')
    assert.match(await page.textContent('#count'),/Nessun risultato/)
    await search('vette')
    await page.evaluate(()=>scrollTo(0,210))
    await pick(empty)
    assert.equal(await page.locator('#results button').count(),0)
    assert.equal(await page.textContent('#count'),'Raccolta vuota')
    await pick(sea)
    await check(sea,'porto',320)
    await pick(hill)
    await check(hill,'vette',210)
    await search('prima')
    await open()
    assert.equal(await page.locator('#back:visible').count(),0)
    assert.equal(await page.locator('#links #wake:visible').count(),1)
    assert.equal(await page.locator('#library:visible').count(),1)
    assert.match(await page.textContent('article'),/crinale/)
    assert.doesNotMatch(await page.textContent('article'),/artist:|key:/)
    assert.match(await page.textContent('main small'),/Montagna/)
    await page.click('#up')
    await page.click('#play')
    await page.waitForFunction(()=>scrollY>0)
    if(web){
      assert.deepEqual(await page.evaluate(()=>history.state.chordsViewerSong),{collectionId:hill,songId})
      await page.goBack()
      await page.waitForSelector('#catalog')
    } else await back()
    await check(hill,'prima',0)
    assert.equal(await page.textContent('#play'),'Avvia')
    await pick(sea)
    await check(sea,'porto',320)
    if(web){
      await page.goForward()
      await page.waitForSelector('main')
      assert.match(await page.textContent('article'),/crinale/)
      assert.equal(await page.textContent('#reset'),'0')
      await back()
      await check(hill,'prima',0)
      await pick(sea)
    }
    await search('prima')
    await open()
    assert.match(await page.textContent('article'),/pontile/)
    assert.equal(await page.textContent('#reset'),'0')
    assert.equal(await page.textContent('#wakeState'),'Attivo')
    assert.equal(await page.evaluate(()=>window.calls),1)
    await back()
    if(web){
      for(const stale of [songId,{collectionId:empty,songId},{collectionId:'ignota',songId}]){
        await page.evaluate(ref=>{
          history.pushState({chordsViewerSong:ref},'')
        },stale)
        await page.goBack()
        await page.goForward()
        await page.waitForFunction(()=>history.state===null)
        assert.ok(await page.isHidden('main'))
        assert.match(await page.textContent('#count'),/non più disponibile/)
        assert.equal(await page.evaluate(()=>history.state),null)
      }
    }
    assert.deepEqual(requests,[url])
    await page.close()
  }
  console.log(width,'M02 · raccolte offline e cronologia OK')
}
