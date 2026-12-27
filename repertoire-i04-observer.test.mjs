// Simulated observer test only: no Chromium or actual IndexedDB claimed.
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import assert from 'node:assert/strict'
import test from 'node:test'
import { createHash, webcrypto, randomUUID } from 'node:crypto'

const code=readFileSync(new URL('./repertoire-i04-observer.js',import.meta.url),'utf8')
function setup({bad=false,playing=true,reading=true}={}) {
  const panel={style:{},setAttribute(){},textContent:''}
  const bytes=new TextEncoder().encode('probe')
  const good=createHash('sha256').update(bytes).digest('hex')
  const digest=bad?'0'.repeat(64):good
  const records={active:{manifest:{repertoireRevision:1}},previous:undefined,
    pending:{manifest:{repertoireRevision:2,snapshot:{sha256:digest,bytes:bytes.length}},bytes}}
  let reads=0,closes=0,timeout
  const tx={objectStore(name){return {get(key){reads++;return {result:name==='state'?{revision:2,sha256:digest}:records[key]}}}}}
  const db={transaction(stores,mode){
    assert.deepEqual(Array.from(stores),['snapshots','state'])
    assert.equal(mode,'readonly')
    queueMicrotask(()=>tx.oncomplete())
    return tx
  },close(){closes++}}
  const env={document:{hidden:false,body:{append(el){assert.equal(el,panel)}},createElement(){return panel},
    querySelector(selector){return ({
      main:{hidden:!reading,querySelector(){return {textContent:'synthetic reader'}}},
      '#catalog':{hidden:reading},'#play':{dataset:{active:String(playing)}},'#reset':{textContent:'+3'},
      'input[type=range]':{value:'35'}
    })[selector]}},
    history:{state:{chordsViewerSong:{collectionId:'fixture',songId:'song-12345678'}}},
    indexedDB:{open(name){assert.equal(name,'chords-repertoire');const request={result:db};queueMicrotask(()=>request.onsuccess());return request}},
    window:{addEventListener(){}},crypto:{subtle:webcrypto.subtle,randomUUID},Uint8Array,TextEncoder,scrollY:50,
    setTimeout(cb){timeout=cb},clearTimeout(){}
  }
  // Reproduce the actual append boundary: offline.js ends in prepare() without a semicolon.
  runInNewContext('async function prepare() {}\nprepare()\n'+code,env)
  return {panel,stats:()=>({reads,closes}),next:()=>timeout()}
}
async function waitPanel(panel, predicate) {
  for(let i=0;i<100;i++){if(predicate(panel.textContent))return;await new Promise(r=>setTimeout(r,5))}
  throw Error('Observer did not render: '+panel.textContent)
}
test('T01 diagnostic witness only for valid pending and active reading/play',async()=>{
  const x=setup()
  await waitPanel(x.panel,text=>text.includes('STAGING LETTORE OK'))
  assert.match(x.panel.textContent,/IDB A=1 Prev=— P=2✓ HW=2/)
  assert.match(x.panel.textContent,/T=\+3 V=35 PLAY/)
  assert.deepEqual(x.stats(),{reads:4,closes:1})
  const page=x.panel.textContent.split('\n')[0]
  x.next()
  await waitPanel(x.panel,text=>text.includes('Δ0'))
  assert.equal(x.panel.textContent.split('\n')[0],page)
})
for(const [name,opts] of [['corrupt hash',{bad:true}],['paused reader',{playing:false}],['library',{reading:false}]]){
  test('T01 diagnostic no witness for '+name,async()=>{
    const x=setup(opts)
    await waitPanel(x.panel,text=>text.includes('HW=2'))
    assert.doesNotMatch(x.panel.textContent,/STAGING LETTORE OK/)
    assert.deepEqual(x.stats(),{reads:4,closes:1})
  })
}
