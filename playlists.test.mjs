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
