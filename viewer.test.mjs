import fs from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {compileFixture,openOffline} from './pwa-test-fixture.mjs'
import {loadCollections} from './collections.mjs'
export {compileFixture}

const key = s=>s.toUpperCase().normalize('NFD').replace(/\p{M}/gu,'')
const file = song=>song.path.split('/').at(-1)

async function search(page,catalog,term){
  await page.fill('#query',term)
  const expected=catalog.filter(song=>[song.title,file(song),song.artist||'']
    .some(field=>key(field).includes(key(term)))).map(s=>s.id)
  const found=await page.locator('#results button:visible').evaluateAll(nodes=>nodes.map(b=>b.value))
  assert.deepEqual(found.sort(),expected.sort())
}

export async function checkCatalog(page,catalog,root){
  const buttons=page.locator('#results button')
  const rows=await buttons.evaluateAll(nodes=>nodes.map(b=>[b.value,b.innerText]))
  assert.deepEqual(rows.map(([id])=>id).sort(),catalog.map(s=>s.id).sort())
  assert.equal(new Set(rows.map(([,text])=>text)).size,rows.length)
  const queries=new Set()
  for(const song of catalog){
    if(song.artist)queries.add(key(song.artist))
    if(key(song.title)!==song.title.toUpperCase())queries.add(key(song.title))
  }
  if(catalog.length)queries.add(key(file(catalog[0])))
  for(const term of queries)await search(page,catalog,term)
  const missing='assente-'+crypto.randomUUID()
  await search(page,catalog,missing)
  assert.match(await page.innerText('#count'),/Nessun risultato/)
  await page.click('#clear')
  assert.equal(await page.inputValue('#query'),'')
  assert.equal(await page.locator('#results button:visible').count(),catalog.length)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  // Osserva solo nel test la sorgente consegnata al lettore prima della divisione in righe.
  const opened=await page.evaluate(async()=>{
    const back=document.querySelector('#library')
    const opened=[]
    for(const button of document.querySelectorAll('#results button')){
      let raw
      const split=String.prototype.split
      try {
        String.prototype.split=function(separator,...args){
          if(separator?.source===/\r\n?|\n/.source && raw===undefined)raw=String(this)
          return split.call(this,separator,...args)
        }
        button.click()
      } finally {String.prototype.split=split}
      const title=document.querySelector('h1').textContent
      const overflow=document.documentElement.scrollWidth>innerWidth
      if(document.querySelector('main').hidden)throw Error('Apertura fallita')
      const returned=new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>reject(Error('Ritorno alla libreria non completato')),5000)
        window.addEventListener('popstate',()=>{clearTimeout(timer);resolve()},{once:true})
      })
      back.click()
      await returned
      opened.push([button.value,{raw,title,overflow}])
    }
    return opened
  })
  const byId=new Map(opened)
  for(const song of catalog){
    const {raw,title,overflow}=byId.get(song.id)
    assert.equal(raw,fs.readFileSync(join(root,song.path.slice('songs/'.length)),'utf8'),song.path)
    assert.equal(title,song.title)
    assert.ok(!overflow,'Overflow '+song.path)
  }
  console.log('Sorgenti verificate',opened.length)
  if(rows.length){
    await page.evaluate(()=>scrollTo(0,350))
    const offset=await page.evaluate(()=>scrollY)
    await page.evaluate(()=>document.querySelector('#results button').click())
    await page.click('#library')
    assert.equal(await page.evaluate(()=>scrollY),offset)
    await page.evaluate(()=>{
      const button=document.querySelector('#results button')
      const id=button.value
      button.value=crypto.randomUUID()
      button.click()
      button.value=id
    })
    assert.match(await page.innerText('#count'),/Riferimento mancante/)
    assert.equal(await page.isVisible('main'),false)
    await page.fill('#query','x'); await page.click('#clear')
  }
}

// Seconda build isolata, senza sample.json né dati del repertorio reale.
const root='dist/fixture'
export function buildFixture(){
  fs.mkdirSync(root+'/songs/a',{recursive:true})
  fs.mkdirSync(root+'/songs/b',{recursive:true})
  fs.writeFileSync(root+'/collections.json',JSON.stringify([{collectionId:crypto.randomUUID(),label:'Prova',root:'.'}]))
  fs.writeFileSync(root+'/song-ids.json','[]')
  fs.writeFileSync(root+'/songs/a/Prova.CRD',`{title:Pròva di lettura}
{start_of_verse: label="Strofa"}
[D/F#]Una [G/B]nota sul sen[B7/D#]tiero
[F6/9]due  [B7/4]passi nel [A]blu.
{end_of_verse}

{soc}
[G]Ri[Am]torna il [D]sole, [G]qui con me
[C][D][Em]   [D/F#]   [G]
{eoc}`)
  fs.writeFileSync(root+'/songs/b/Prova.CRD','{t:Pròva di lettura}\n{artist:Renée}\n[C]<em>Testo letterale</em>')
  compileFixture(root)
}

export async function checkFixture(page,width,url){
  await openOffline(page,url)
  const songs=loadCollections(root,{readOnly:true})[0].catalog
  await search(page,songs,'RENEE')
  await page.click('#results button:visible')
  assert.equal(await page.locator('article em').count(),0)
  assert.match(await page.textContent('article'),/<em>Testo letterale<\/em>/)
  await page.click('#library')
  assert.equal(await page.inputValue('#query'),'RENEE')
  await search(page,songs,'pROVA di')
  await page.getByText('songs/a/Prova.CRD',{exact:true}).click()
  assert.equal(await page.locator('.note').innerText(),'Strofa')
  for(const n of [0,2,-2,0]){
    await page.click('#reset')
    for(let i=0;i<Math.abs(n);i++)await page.click(n>0?'#up':'#down')
    const notes=await page.locator('.chorus b').allTextContents()
    assert.deepEqual(notes.slice(-5),n===2?['D','E','F#m','E/G#','A']:
      n===-2?['Bb','C','Dm','C/E','F']:['C','D','Em','D/F#','G'])
    if(n===2)await page.screenshot({path:'dist/prova-'+width+'.png'})
  }
}
