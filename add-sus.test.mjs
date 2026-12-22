import assert from 'node:assert/strict'
import fs from 'node:fs'
import {parseLine,restore,shift} from './music.ts'
import {compileFixture} from './viewer.test.mjs'

const root='dist/add-sus'
// Attesi indipendenti dall'adattatore: originale, +2, −2.
const cases=[
  ['Dadd9','Eadd9','Cadd9'],
  ['Cadd2','Dadd2','Bbadd2'],
  ['Cadd11','Dadd11','Bbadd11'],
  ['Dsus','Esus','Csus'],
  ['Dsus2','Esus2','Csus2'],
  ['Dsus4','Esus4','Csus4'],
  ['D7sus4','E7sus4','C7sus4'],
  ['Dadd9/F#','Eadd9/G#','Cadd9/E'],
  ['Dsus4/F#','Esus4/G#','Csus4/E'],
  ['G7sus4/B','A7sus4/C#','F7sus4/A'],
  ['Cadd11/E','Dadd11/F#','Bbadd11/D'],
  ['Bbadd9/D','Cadd9/E','Abadd9/C'],
  ['Amadd9','Bmadd9','Gmadd9'],
  ['Dmaj7sus4','Emaj7sus4','Cmaj7sus4'],
  ['D6sus4','E6sus4','C6sus4'],
  ['Dsus4/7','Esus4/7','Csus4/7']
]
const unknown=['Dadd','Dadd99','Dsussus','Dadd9/F#m','Dsus4/H','Dadd9/','D/F#m']
const lyric='La [Dadd9]luce  sul [Dsus4/F#]mare'
export function buildChordTest(){
  for(const [chord,up,down] of cases){
    assert.equal(shift(chord,0),chord)
    assert.equal(shift(chord,2),up)
    assert.equal(shift(chord,-2),down)
    const source='['+chord+']nota  '
    const {pairs}=parseLine(source)
    assert.equal(restore(pairs),source)
    assert.ok(pairs.some(pair=>pair.chord===chord))
  }
  for(const chord of unknown)
    for(const n of [0,2,-2])assert.equal(shift(chord,n),null)
  fs.mkdirSync(root+'/songs',{recursive:true})
  fs.writeFileSync(root+'/collections.json',JSON.stringify([{collectionId:crypto.randomUUID(),label:'Prova accordi',root:'.'}]))
  fs.writeFileSync(root+'/song-ids.json','[]')
  const rows=cases.map(([chord])=>{
    const label=chord.endsWith('/7') ? 'Suffisso numerico' :
      chord.includes('/') ? 'Basso alternativo' : chord.includes('sus') ? 'Sospeso' : 'Nota aggiunta'
    return '['+chord+']'+label
  })
  fs.writeFileSync(root+'/songs/01.crd',['{title:01 · Accordi add e sus}',lyric,'',...rows].join('\n'))
  fs.writeFileSync(root+'/songs/02.crd',['{title:02 · Sigle da verificare}',...unknown.map(c=>'['+c+']Invariato')].join('\n'))
  compileFixture(root)
}

export async function testChords(page){
  await page.goto(new URL('./dist/add-sus/dist/ChordsViewer.html',import.meta.url).href)
  for(const index of [0,1]){
    await page.locator('#results button').nth(index).click()
    const original=await page.locator('article').innerHTML()
    for(const [steps,column] of [[0,0],[2,1],[0,0],[-2,2],[0,0]]){
      if(!steps)await page.click('#reset')
      else for(let j=0;j<2;j++)await page.click(steps>0?'#up':'#down')
      const expected=cases.map(c=>c[column])
      assert.deepEqual(await page.locator('article b').allTextContents(),
        index ? unknown : [expected[0],expected[8],...expected])
      const warning=await page.textContent('aside')
      if(index)for(const c of unknown)assert.ok(warning.includes(c))
      else {
        assert.equal(warning,'')
        assert.equal((await page.locator('.line').first().locator('i').allTextContents()).join(''),'La luce  sul mare')
      }
      if(!steps)assert.equal(await page.locator('article').innerHTML(),original)
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    }
    await page.click('#library')
  }
}
