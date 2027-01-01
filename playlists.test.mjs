import { test } from 'node:test'
import assert from 'node:assert/strict'
import { resolveSong } from './collections.ts'
import {
  createPlaylist, playlistRows, playlistTarget, preparePlaylistUpdate,
  readPlaylists, readPlaylistRevision, serializePlaylists
} from './playlists.ts'

const empty = '{"version":1,"playlists":[]}'
const songId = crypto.randomUUID()
const path = "songs/L'alba.crd"
const collections = ['A','B'].map(label => ({
  collectionId: crypto.randomUUID(), label,
  catalog: [{ id:songId, title:'Alba', path }],
  sources: { [path]:label }
}))
const [a,b] = collections.map(({collectionId})=>({collectionId,songId}))
const missing = { ...a, songId:crypto.randomUUID() }
const stale = { ...b, collectionId:crypto.randomUUID() }
const rows = (list, data=collections) => playlistRows(list, ref=>resolveSong(data,ref))

test('liste vuote e omonime, modifica per posizione, rinomina e rimozione', () => {
  const doc = readPlaylists(empty)
  const first = createPlaylist('È già sera 🎵')
  const second = createPlaylist(first.title)
  doc.playlists.push(first,second)
  assert.notEqual(first.id,second.id)
  assert.deepEqual(rows(second),[])
  const id = first.id
  first.songs.push(a,b,a)
  first.title = 'Seconda prova'
  first.songs.unshift(first.songs.splice(1,1)[0])
  first.songs.splice(2,1)
  doc.playlists.reverse()
  const copy = readPlaylists(serializePlaylists(doc))
  assert.deepEqual(copy,doc)
  assert.deepEqual(copy.playlists[1],{id,title:first.title,songs:[b,a]})
  copy.playlists.splice(1,1)
  assert.deepEqual(copy.playlists,[second])
})

test('snapshot offline, collisioni complete, ripetizioni e voci obsolete conservate', () => {
  const list = createPlaylist('Prova')
  list.songs = [b,missing,a,stale,b]
  const snapshot = serializePlaylists({version:1,playlists:[list]})
  const [copy] = readPlaylists(snapshot).playlists
  assert.deepEqual(rows(copy).map(r=>r.resolved?.raw),['B',undefined,'A',undefined,'B'])
  const moved = structuredClone(collections[0])
  moved.label = 'Nuova'
  moved.catalog[0].title = 'Nuovo'
  moved.catalog[0].path = 'songs/cambio.crd'
  moved.sources = { 'songs/cambio.crd':'A2' }
  assert.deepEqual(rows(copy,[moved]).map(r=>r.resolved?.raw),[undefined,undefined,'A2',undefined,undefined])
  assert.deepEqual(rows(copy,[]).map(r=>r.index),[0,1,2,3,4])
  assert.equal(serializePlaylists({version:1,playlists:[copy]}),snapshot)
})

test('rifiuta dati imprevisti, dimensioni e versioni incompatibili', () => {
  const list = createPlaylist('Prova')
  const doc = {version:1, playlists:[list]}
  for (const bad of [null,{},[],{...doc,version:2},{...doc,extra:true},{...doc,playlists:{}},
    {...doc,playlists:[list,list]},
    ...[{id:'x'},{title:' '},{title:'a'.repeat(201)},{songs:null},{extra:1},
      ...[null,{},a.songId,{...a,songId:2},{...a,collectionId:' '},{...a,songId:'x'.repeat(129)},
        {...b,speed:1},{...a,path}].map(ref=>({songs:[ref]}))]
      .map(change=>({...doc,playlists:[{...list,...change}]}))]) {
    assert.throws(()=>readPlaylists(JSON.stringify(bad)))
    assert.throws(()=>serializePlaylists(bad))
  }
  assert.throws(()=>readPlaylists('{'))
  assert.throws(()=>createPlaylist(''))
  assert.throws(()=>readPlaylists(' '.repeat(524288)+empty),/512/)
  list.songs = Array(6000).fill(a)
  assert.throws(()=>serializePlaylists(doc),/512/)
})

test('due editor simulati, SHA originale e contenuto UTF-8/base64', () => {
  const sha = 'a'.repeat(40)
  const next = 'b'.repeat(40)
  const one = readPlaylistRevision(empty,sha)
  const two = readPlaylistRevision(empty,sha)
  one.document.playlists.push(createPlaylist('È già sera 🎵'))
  const update = preparePlaylistUpdate(one.document,one.sha,sha)
  assert.deepEqual(playlistTarget,{repository:'dannyb78/accordi',branch:'main',path:'playlists.json'})
  assert.equal(update.branch,'main')
  assert.equal(update.sha,sha)
  const saved = readPlaylistRevision(Buffer.from(update.content,'base64').toString('utf8'),next)
  assert.deepEqual(saved.document,one.document)
  two.document.playlists.push(createPlaylist('Bozza'))
  assert.throws(()=>preparePlaylistUpdate(two.document,two.sha,saved.sha),/Conflitto/)
  assert.equal(two.document.playlists[0].title,'Bozza')
  assert.throws(()=>preparePlaylistUpdate(two.document,undefined,undefined),/SHA/)
  assert.throws(()=>readPlaylistRevision(empty,'errato'),/SHA/)
  assert.throws(()=>readPlaylistRevision('{}',sha))
  assert.throws(()=>preparePlaylistUpdate({version:2,playlists:[]},sha,sha))
})

import { readCompatiblePlaylists, serializeCompatiblePlaylists, migratePlaylists,
  preparePlaylistDowngrade, addSet, renameSet, removeSet, moveSet, moveSetSong } from './playlist-sets.ts'

test('D65 T01–T07: compatibilità, migrazione e backup sintetico', () => {
  const legacy = {version:1,playlists:[{...createPlaylist('Prova'),songs:[a,missing,a,stale,b]},createPlaylist('Vuota')]}
  const original = serializePlaylists(legacy)
  assert.deepEqual(readCompatiblePlaylists(original),legacy)
  const v2 = migratePlaylists(legacy)
  assert.deepEqual(readCompatiblePlaylists(serializeCompatiblePlaylists(v2)),v2)
  assert.deepEqual(v2.playlists.map(p=>p.id),legacy.playlists.map(p=>p.id))
  assert.deepEqual(v2.playlists[0].sets[0].songs,legacy.playlists[0].songs)
  assert.deepEqual(v2.playlists[1].sets[0].songs,[])
  assert.deepEqual(migratePlaylists(v2),v2)
  const rollback = preparePlaylistDowngrade(v2)
  assert.deepEqual(rollback.document,legacy)
  assert.deepEqual(readCompatiblePlaylists(rollback.backup),v2)
  assert.equal(serializePlaylists(legacy),original)
  assert.throws(()=>readPlaylists(rollback.backup))
  for (const bad of [{...v2,version:3},{...v2,extra:true},
    {...v2,playlists:[{...v2.playlists[0],sets:[v2.playlists[0].sets[0],v2.playlists[0].sets[0]]}]}])
    assert.throws(()=>readCompatiblePlaylists(JSON.stringify(bad)))
})
test('D65 T08–T12: operazioni pure, confini e Set vuoti', () => {
  const base = migratePlaylists({version:1,playlists:[{...createPlaylist('Prova'),songs:[a,b,a]}]})
  const p = base.playlists[0].id, s = base.playlists[0].sets[0].id
  const t = crypto.randomUUID()
  let doc = addSet(base,p,'Secondo',t)
  doc = renameSet(doc,p,t,'Finale')
  doc = moveSetSong(doc,p,s,0,1)
  assert.deepEqual(doc.playlists[0].sets[0].songs,[b,a,a])
  doc = moveSetSong(doc,p,s,2,1)
  assert.deepEqual(doc.playlists[0].sets[1].songs,[a])
  doc = moveSetSong(doc,p,t,0,-1)
  assert.deepEqual(doc.playlists[0].sets[0].songs,[b,a,a])
  doc = moveSet(doc,p,t,-1)
  assert.equal(doc.playlists[0].sets[0].id,t)
  assert.throws(()=>removeSet(doc,p,s))
  doc = removeSet(doc,p,s,true)
  doc = removeSet(doc,p,t)
  assert.deepEqual(doc.playlists[0].sets,[])
  assert.deepEqual(base.playlists[0].sets[0].songs,[a,b,a])
})

import {readCompatiblePlaylistRevision,prepareCompatiblePlaylistUpdate,createPlaylistV2} from './playlist-sets.ts'
test('D65: SHA, UTF-8 e conflitto v2',()=>{
 const doc={version:2,playlists:[createPlaylistV2('È già sera')]}
 const sha='a'.repeat(40), next='b'.repeat(40)
 const update=prepareCompatiblePlaylistUpdate(doc,sha,sha)
 assert.equal(update.sha,sha)
 assert.deepEqual(readCompatiblePlaylistRevision(Buffer.from(update.content,'base64').toString('utf8'),next),{document:doc,sha:next})
 assert.throws(()=>prepareCompatiblePlaylistUpdate(doc,sha,next),/Conflitto/)
 assert.throws(()=>prepareCompatiblePlaylistUpdate(doc,undefined,undefined),/SHA/)
})

import {playlistCache} from './playlist-sets.ts'
test('D65: cache separate, fallback e rollback esplicito',()=>{
 const map=new Map()
 const cache=playlistCache({getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)},'legacy')
 const v1={version:1,playlists:[createPlaylist('Prova')]}
 const v2=migratePlaylists(v1)
 cache.write(v1)
 const before=cache.fingerprint()
 cache.write(v2)
 assert.notEqual(cache.fingerprint(),before)
 assert.deepEqual(cache.read(),v2)
 assert.deepEqual(readPlaylists(map.get('legacy')),v1)
 map.set('legacy:v2','invalid')
 assert.deepEqual(cache.read(),v1)
 cache.write(v2)
 cache.write(v1)
 assert.deepEqual(cache.read(),v1)
 assert.deepEqual(readCompatiblePlaylists(map.get('legacy:v2')),v2)
})

test('D65 T02: validazione chiusa v2, UUID globali e limite UTF-8',()=>{
  const doc={version:2,playlists:[createPlaylistV2('Prova'),createPlaylistV2('Prova')]}
  const p=doc.playlists[0], s=p.sets[0]
  for(const bad of [
    {...doc,version:3},{...doc,extra:true},{...doc,playlists:[p,p]},
    {...doc,playlists:[p,{...doc.playlists[1],sets:[s]}]},
    ...[{id:'x'},{title:' '},{sets:null},{extra:true}].map(x=>({...doc,playlists:[{...p,...x}]})),
    ...[{id:'x'},{title:' '},{title:'a'.repeat(201)},{songs:null},{extra:true},
      {songs:[{...a,extra:true}]},{songs:[{...a,songId:' '}]},{songs:[null]}].map(x=>({...doc,playlists:[{...p,sets:[{...s,...x}]}]}))
  ]){
    assert.throws(()=>readCompatiblePlaylists(JSON.stringify(bad)))
    assert.throws(()=>serializeCompatiblePlaylists(bad))
  }
  assert.throws(()=>readCompatiblePlaylists(' '.repeat(524288)+JSON.stringify(doc)),/512/)
  s.songs=Array(6000).fill(a)
  assert.throws(()=>serializeCompatiblePlaylists(doc),/512/)
})
test('D65 T07: backup multi-Set preserva struttura non rappresentabile in v1',()=>{
  const doc={version:2,playlists:[createPlaylistV2('Prova')]}
  const p=doc.playlists[0]
  p.sets[0].songs=[a,missing,a]
  p.sets.push({id:crypto.randomUUID(),title:'Vuoto',songs:[]},{id:crypto.randomUUID(),title:'Finale',songs:[stale,b]})
  const original=serializeCompatiblePlaylists(doc)
  const rollback=preparePlaylistDowngrade(doc)
  assert.equal(rollback.backup,original)
  assert.deepEqual(readCompatiblePlaylists(rollback.backup),doc)
  assert.deepEqual(rollback.document.playlists[0].songs,[a,missing,a,stale,b])
  assert.equal(rollback.document.playlists[0].id,p.id)
  assert.equal(serializeCompatiblePlaylists(doc),original)
})
