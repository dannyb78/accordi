import { test } from 'node:test'
import assert from 'node:assert/strict'
import { resolveSong } from './collections.ts'
import { playlistRows, createPlaylist } from './playlists.ts'
import {
  originals, preferencesTarget, readPreferences, serializePreferences, resolvePreferences,
  updatePreference, resetPreference, hasPreferenceChanges, readPreferencesRevision, preparePreferencesUpdate
} from './preferences.ts'

const a = {collectionId:'Città-🎵',songId:'α'}
const b = {...a,collectionId:'B'}
const stale = {...a,songId:'ritirato'}
const empty = {version:1,preferences:[]}
const doc = (...preferences) => ({version:1,preferences})
const active = () => true
const both = {transpose:-2,scrollPxPerSecond:35}

test('documento vuoto, campo singolo, estremi inclusi, lettura offline',()=>{
  assert.deepEqual(readPreferences(serializePreferences(empty)),empty)
  assert.deepEqual(resolvePreferences(empty,a,active),originals)
  for(const transpose of [-12,0,12]) for(const scrollPxPerSecond of [1,2,3,4,5,15,28,60,61,90]) {
    const data = updatePreference(empty,a,{transpose,scrollPxPerSecond})
    const copy = readPreferences(serializePreferences(data))
    assert.deepEqual(resolvePreferences(copy,a,active),{transpose,scrollPxPerSecond})
  }
  assert.deepEqual(resolvePreferences(doc({...a,transpose:3}),a,active),{transpose:3,scrollPxPerSecond:15})
  assert.deepEqual(resolvePreferences(doc({...a,scrollPxPerSecond:5}),a,active),{transpose:0,scrollPxPerSecond:5})
})

test('validazione chiusa, duplicati e limiti in byte',()=>{
  const row = {...a,...both}
  for(const data of [null, [], {}, {...empty,version:2}, {...empty,other:1}, {version:1,preferences:{}},
    doc(null),doc(a),doc(row,{...a,transpose:4}),doc({...row,sourceSha256:'x'}),
    ...['',null,2,'a b','a'.repeat(129)].flatMap(id=>[doc({...row,collectionId:id}),doc({...row,songId:id})]),
    ...[-13,13,1.5,'1',true,null].map(transpose=>doc({...row,transpose})),
    ...[0,-1,91,5.1,'5',false,null].map(scrollPxPerSecond=>doc({...row,scrollPxPerSecond}))]){
    assert.throws(()=>serializePreferences(data))
    assert.throws(()=>readPreferences(JSON.stringify(data)))
  }
  assert.throws(()=>readPreferences('{'))
  assert.throws(()=>readPreferences(' '.repeat(524288)+JSON.stringify(empty)))
  assert.throws(()=>serializePreferences(doc(...Array.from({length:8000},(_,i)=>({...row,songId:String(i)})))),/512/)
  for(const patch of [{},{transpose:undefined},{transpose:NaN},{scrollPxPerSecond:Infinity},{other:1}])
    assert.throws(()=>updatePreference(empty,a,patch))
})

test('aggiornamento immutabile, differenze e reset parziale e totale',()=>{
  const data = doc({...b,transpose:2},{...a,...both},{...stale,transpose:7})
  const original = structuredClone(data)
  const base = resolvePreferences(data,a,active)
  assert.equal(hasPreferenceChanges(base,both),false)
  for(const field of Object.keys(both)){
    const reset = resetPreference(data,a,field)
    const current = resolvePreferences(reset,a,active)
    assert.equal(hasPreferenceChanges(base,current),true)
    assert.deepEqual(current,{...both,[field]:originals[field]})
    assert.ok(!Object.hasOwn(reset.preferences[1],field))
    assert.deepEqual(updatePreference(reset,a,{[field]:both[field]}),original)
  }
  assert.deepEqual(resetPreference(data,a),doc(original.preferences[0],original.preferences[2]))
  assert.deepEqual(resetPreference(empty,a),empty)
  assert.deepEqual(data,original)
})

test('collisioni, omonimi, ripetizioni, rinomina, cambio CRD e ritiro D23',()=>{
  const path = 'songs/È.crd'
  const collections = [a,b].map(ref=>({collectionId:ref.collectionId,label:'Prova',
    catalog:[{id:ref.songId,path,title:'È'}],sources:{[path]:'Prima'}}))
  const list = {...createPlaylist('Test'),songs:[a,b,a,stale]}
  const registry = [[a.songId,path],[stale.songId,null]]
  const before = structuredClone({collections,list,registry})
  const resolve = ref=>resolveSong(collections,ref)
  const data = updatePreference(doc({...b,transpose:9},{...stale,transpose:4}),a,both)
  const get = ref=>resolvePreferences(data,ref,resolve)
  assert.deepEqual(playlistRows(list,get).map(r=>r.resolved?.transpose),[-2,9,-2,undefined])
  assert.deepEqual({collections,list,registry},before)
  const first = collections[0]
  first.sources[path]='Testo corretto'
  assert.deepEqual(get(a),both)
  first.label='Nuova'
  first.catalog[0].path='songs/altro.crd'
  first.sources={'songs/altro.crd':'Testo corretto'}
  assert.deepEqual(get(a),both)
  first.catalog[0].id='nuovo'
  assert.equal(get(a),undefined)
  assert.deepEqual(get({...a,songId:'nuovo'}),originals)
  assert.deepEqual(get(b),{...originals,transpose:9})
  assert.deepEqual(data.preferences[2],{...a,...both})
})

test('SHA separato dallo snapshot, conflitto e UTF-8/base64',()=>{
  const sha='a'.repeat(40)
  const revision=readPreferencesRevision(serializePreferences(empty),sha)
  const draft=updatePreference(revision.document,a,both)
  const request=preparePreferencesUpdate(draft,revision.sha,sha)
  assert.deepEqual(preferencesTarget,{repository:'dannyb78/accordi',branch:'main',path:'preferences.json'})
  assert.equal(request.sha,sha)
  assert.equal(request.branch,'main')
  assert.deepEqual(readPreferences(Buffer.from(request.content,'base64').toString('utf8')),draft)
  assert.throws(()=>preparePreferencesUpdate(draft,sha,'b'.repeat(40)),/Conflitto/)
  assert.throws(()=>readPreferencesRevision(serializePreferences(empty),'errato'),/SHA/)
  assert.throws(()=>preparePreferencesUpdate(draft,undefined,undefined),/SHA/)
  assert.throws(()=>preparePreferencesUpdate(doc(a),sha,sha))
  assert.deepEqual(draft,doc({...a,...both}))
})

import {speedAt,positionAt,readerValues,saveReaderValues,defaultSpeed,storeDefaultSpeed} from './preferences.ts'
test('D58 · cursore continuo, 60 velocità fisiche e compatibilità storica',()=>{
  const positions=Array.from({length:101},(_,i)=>speedAt(i))
  assert.deepEqual([positions[0],positions[50],positions[100]],[1,10,60])
  assert.deepEqual([...new Set(positions)],Array.from({length:60},(_,i)=>i+1))
  for(let n=1;n<=60;n++)assert.equal(speedAt(positionAt(n)),n)
  for(let n=61;n<=90;n++){
    const data=doc({...a,scrollPxPerSecond:n})
    const current=readerValues(data,a,active)
    assert.equal(current.scrollPxPerSecond,n)
    assert.equal(positionAt(n),100)
    assert.deepEqual(saveReaderValues(data,a,{...current,transpose:4}),doc({...a,transpose:4,scrollPxPerSecond:n}))
  }
})
test('D58 · velocità ereditata, 15 esplicito, reset indipendenti e totale',()=>{
  const initial=readerValues(empty,a,active)
  assert.deepEqual(initial,{transpose:0,scrollPxPerSecond:15,explicitSpeed:false})
  const transposed=saveReaderValues(empty,a,{...initial,transpose:2})
  assert.deepEqual(transposed,doc({...a,transpose:2}))
  const explicit=saveReaderValues(transposed,a,{...initial,transpose:2,explicitSpeed:true})
  assert.deepEqual(explicit,doc({...a,transpose:2,scrollPxPerSecond:15}))
  assert.equal(readerValues(explicit,a,active).explicitSpeed,true)
  assert.deepEqual(updatePreference(explicit,a,{transpose:0}),doc({...a,scrollPxPerSecond:15}))
  assert.deepEqual(resetPreference(explicit,a,'transpose'),doc({...a,scrollPxPerSecond:15}))
  assert.deepEqual(resetPreference(explicit,a,'scrollPxPerSecond'),transposed)
  assert.deepEqual(resetPreference(explicit,a),empty)
  assert.deepEqual(saveReaderValues(explicit,a,initial),empty)
})

test('v0.8.2 · default per dispositivo, validazione e storage indisponibile',()=>{
  const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  const map=new Map()
  try {
    Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}})
    assert.equal(defaultSpeed(),15)
    for(const n of [1,10,15,23,60]){
      assert.equal(storeDefaultSpeed(n),true)
      assert.equal(defaultSpeed(),n)
      assert.deepEqual(readerValues(empty,a,active),{transpose:0,scrollPxPerSecond:n,explicitSpeed:false})
    }
    for(const n of [0,61,90,1.5,NaN])assert.equal(storeDefaultSpeed(n),false)
    assert.equal(defaultSpeed(),60)
    map.set('chords-viewer:default-speed','invalid')
    assert.equal(defaultSpeed(),15)
    Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('Storage bloccato')}})
    assert.equal(defaultSpeed(),15)
    assert.equal(storeDefaultSpeed(30),false)
  } finally {
    if(previous)Object.defineProperty(globalThis,'localStorage',previous)
    else delete globalThis.localStorage
  }
})
test('v0.8.2 · eredità locale, esplicito uguale al default, storico e reset',()=>{
  const inherited=readerValues(doc({...a,transpose:3}),a,active,23)
  assert.deepEqual(inherited,{transpose:3,scrollPxPerSecond:23,explicitSpeed:false})
  const explicit=saveReaderValues(empty,a,{...inherited,explicitSpeed:true})
  assert.deepEqual(explicit,doc({...a,transpose:3,scrollPxPerSecond:23}))
  assert.equal(readerValues(explicit,a,active,42).scrollPxPerSecond,23)
  const historical=doc({...a,transpose:2,scrollPxPerSecond:90})
  const values=readerValues(historical,a,active,23)
  assert.equal(values.scrollPxPerSecond,90)
  assert.deepEqual(saveReaderValues(historical,a,{...values,transpose:3}),doc({...a,transpose:3,scrollPxPerSecond:90}))
  const reset=saveReaderValues(historical,a,inherited)
  assert.deepEqual(reset,doc({...a,transpose:3}))
  assert.equal(readerValues(reset,a,active,42).scrollPxPerSecond,42)
  assert.deepEqual(saveReaderValues(reset,a,{...inherited,transpose:0}),empty)
})
