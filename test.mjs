import {buildChordTest,testChords} from './add-sus.test.mjs'
import {buildMulti,testMulti} from './multi.test.mjs'
import {testOffline} from './offline.test.mjs'
import {testWake} from './wake.test.mjs'
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {readTitle} from './metadata.ts'
import {parseLine,restore,shift} from './music.ts'
import {loadCollections} from './collections.mjs'

const paths = JSON.parse(fs.readFileSync('sample.json'))
const { sources: sampleSources } = loadCollections('.',{readOnly:true})[0]
for(const [input,up,down] of [
  ['Caug','Daug','Bbaug'],['C+','D+','Bb+'],['F#m+','G#m+','Em+'],['Daug/F#','Eaug/G#','Caug/E'],
  ['D/F#','E/G#','C/E'],['G/B','A/C#','F/A'],['B7/D#','C#7/F','A7/C#'],
  ['F6/9','G6/9','Eb6/9'],['B7/4','C#7/4','A7/4'],['D/F#m',null,null]
]){
  assert.equal(shift(input,0), up === null ? null : input)
  assert.equal(shift(input,2),up)
  assert.equal(shift(input,-2),down)
}
// D56: verifica indipendente della classe di altezza e della grafia.
const naturalPitch = {C:0,D:2,E:4,F:5,G:7,A:9,B:11}
const pitch = note => {
  assert.match(note,/^[A-G][#b]?$/)
  return (naturalPitch[note[0]] + (note[1]==='#'?1:note[1]==='b'?-1:0)+12)%12
}
const forbidden = /^(B#|E#|Cb|Fb)$/
let d56Count=0
for(const letter of Object.keys(naturalPitch)){
  for(const accidental of ['','#','b']){
    const original=letter+accidental
    for(let steps=-12;steps<=12;steps++){
      const actual=shift(original,steps)
      assert.equal(pitch(actual),(pitch(original)+steps+12)%12,original+' '+steps)
      if(steps===0) assert.equal(actual,original)
      else assert.doesNotMatch(actual,forbidden)
      d56Count++
    }
  }
}
assert.equal(d56Count,525)
for(const [input,steps,expected] of [
  ['D#',-3,'C'],['F#',-1,'F'],['Bb',1,'B'],['Eb',1,'E'],
  ['D#m7',-3,'Cm7'],['F#sus4',-1,'Fsus4'],['B7/D#',2,'C#7/F'],
  ['D#/G#',-3,'C/F'],['D#add9',-3,'Cadd9'],['D#6/9',-3,'C6/9'],
  ['D/F#',-3,'B/D#'],['B#',0,'B#'],['C#7/E#',0,'C#7/E#']
]) assert.equal(shift(input,steps),expected,input+' '+steps)
console.log('D56:',d56Count,'note/trasposizioni verificate')
let count=0, fallback=0, segments=0, alternative=0
const sources = paths.map(path=>{
  assert.ok(Object.hasOwn(sampleSources,path),'Brano campione non presente: '+path)
  const lines=sampleSources[path].split(/\r\n?|\n/)
  for(const line of lines){
    const result=parseLine(line)
    assert.equal(restore(result.pairs),line)
    count++
    for(const text of line.split(/\{[^}]*\}/).filter(Boolean)){
      const part=parseLine(text)
      assert.equal(restore(part.pairs),text)
      segments++
      alternative+=Number(part.fallback)
    }
    fallback+=Number(result.fallback)
  }
  return lines.filter(l=>!l.startsWith('#') && !/^\{title:/i.test(l) && !/^\{(soc|eoc)\}\s*$/i.test(l))
    .map(l=>l.replace(/\{[^}]*\}/g,''))
})
console.log({count,fallback,segments,alternative})
import {buildFixture,checkFixture,checkCatalog} from './viewer.test.mjs'
import {compileFixture,serveFixture,openOffline} from './pwa-test-fixture.mjs'
const archiveCollections=compileFixture('dist/regression',{dataRoot:'.'})
const catalog=archiveCollections[0].catalog
const archiveRoot=JSON.parse(fs.readFileSync('collections.json','utf8')).find(c=>c.collectionId===archiveCollections[0].collectionId).root
compileFixture('dist/regression-rollback',{dataRoot:'.',releaseId:'rf13-rollback'})
buildFixture()
buildMulti()
buildChordTest()
const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium'})
const servers=await Promise.all(['regression','fixture','multi','add-sus'].map(name=>serveFixture('dist/'+name+'/dist-web')))
const [archive,fixture,multi,chords]=servers
try{
 for(const width of [360,768,1280]){
  const page=await browser.newPage({viewport:{width,height:width===768?1024:800},isMobile:width<1000,hasTouch:width<1000})
  page.on('pageerror',err=>{throw err})
  const requests=[]
  page.on('request',r=>requests.push(r.url()))
  const url=archive.url
  await openOffline(page,url)
  assert.equal(await page.isHidden('#collection'),archiveCollections.length===1)
  await checkCatalog(page,catalog,archiveRoot)
  await page.screenshot({path:'dist/catalog-'+width+'.png'})
  const open = async path=>{
    const song=catalog.find(s=>s.path===path)
    assert.ok(song)
    if(await page.isVisible('header')){await page.click('#library');await page.waitForSelector('#catalog')}
    await page.evaluate(id=>{
      Array.from(document.querySelectorAll('#results button')).find(b=>b.value===id).click()
    },song.id)
  }
  for(const [index,path] of paths.entries()){
    await open(path)
    assert.equal(await page.locator('article').getByText(/^verse:/i).count(),0)
    const original=sampleSources[path]
    for(const match of original.matchAll(/\{verse:([^}]+)\}/gi))
      assert.ok((await page.locator('.note').allTextContents()).includes(match[1].trim()))
    if(original.split(/\r\n?|\n/).some(l=>readTitle(l)?.incomplete))
      assert.match(await page.locator('aside').innerText(),/titolo incompleto/)
    for(const steps of [0,2,-2,0]){
      await page.evaluate(n=>{
        document.querySelector('#reset').click()
        for(let i=0;i<Math.abs(n);i++)document.querySelector(n>0?'#up':'#down').click()
      },steps)
      const rows=await page.evaluate(()=>{
        if(document.documentElement.scrollWidth>innerWidth)throw Error('Overflow '+document.title)
        return Array.from(document.querySelectorAll('.line'),line=>{
          let right=0,top=-1
          return Array.from(line.querySelectorAll('.part'),part=>{
            const b=part.querySelector('b'),i=part.querySelector('i')
            const rect=i.getBoundingClientRect()
            if(b){
              const chord=b.getBoundingClientRect()
              if(chord.x!==rect.x || chord.bottom>rect.y+.1 || getComputedStyle(b).color===getComputedStyle(i).color)throw Error('Allineamento')
            }
            if(top===rect.y && rect.x<right-.1)throw Error('Sovrapposizione')
            top=rect.y
            right=part.getBoundingClientRect().right
            return (b?'['+b.textContent+']':'')+i.textContent
          }).join('')
        })
      })
      assert.deepEqual(rows,sources[index].map(l=>l.replace(/\[([^\]]+)\]/g,(_,s)=>'['+(shift(s,steps)??s)+']')))
    }
  }
  const longest=paths[sources.indexOf(sources.reduce((a,b)=>a.length>b.length?a:b))]
  await open(longest)
  const distance=async()=>page.evaluate(()=>scrollY)
  await page.click('#play')
  assert.equal(await page.getAttribute('#play','data-state'),'waiting')
  await page.waitForTimeout(500)
  assert.equal(await distance(),0)
  await page.waitForSelector('#play[data-state=playing]',{timeout:8000})
  await page.waitForTimeout(500)
  const slow=await distance()
  assert.ok(slow>0)
  await page.locator('input[type=range]').fill('100')
  const start=await distance()
  await page.waitForTimeout(500)
  assert.ok(await distance()-start>slow)
  await page.click('#play')
  const paused=await distance()
  await page.waitForTimeout(200)
  assert.equal(await distance(),paused)
  await page.evaluate(()=>scrollTo(0,420))
  assert.ok(await distance()>=400)
  for(const control of ['#library','#down','#reset','#up','#play','input[type=range]']){
    assert.ok(await page.locator(control).evaluate(el=>{
      const r=el.getBoundingClientRect()
      return r.top>=0 && r.bottom<=innerHeight && r.left>=0 && r.right<=innerWidth
    }),control)
  }
  await page.click('#play')
  await page.click('#up')
  assert.equal(await page.textContent('#reset'),'+1')
  assert.equal(await page.getAttribute('#play','data-state'),'waiting')
  await page.waitForSelector('#play[data-state=playing]',{timeout:8000})
  assert.equal(await page.textContent('#play'),'Pausa')
  await page.click('#reset')
  assert.equal(await page.textContent('#reset'),'0')
  await page.click('#down')
  await open(paths.find(path=>path!==longest) ?? longest)
  await page.waitForTimeout(150)
  assert.equal(await distance(),0)
  assert.equal(await page.textContent('#play'),'Avvia')
  assert.equal(await page.textContent('#reset'),'0')
  assert.ok(requests.every(request=>request.startsWith(url)))
  await checkFixture(page,width,fixture.url)
  await testChords(page,chords.url)
  await page.close()
  await testMulti(browser,width,multi.url)
  await testOffline(browser,width,catalog,longest)
  await testWake(browser,width,catalog.find(s=>s.path===longest).id,archive.url)
  console.log(width,'OK')
 }
} finally {await browser.close();for(const server of servers)server.close()}
