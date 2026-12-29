import assert from 'node:assert/strict'
import fs from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { generate } from './catalog.mjs'
import { loadCollections } from './collections.mjs'
import { metadata, readTitle } from './metadata.ts'
// P01 continua a essere eseguito dalla suite npm test esistente, senza modificare package.json (P02).
import './archive-registry.test.mjs'

test('catalogo PWA completo e ripetibile', () => {
  const built = loadCollections('.',{readOnly:true})[0].catalog
  const root = JSON.parse(fs.readFileSync('collections.json','utf8'))[0].root
  const registryPath = join(root,'song-ids.json')
  const registry = fs.readFileSync(registryPath)
  assert.deepEqual(generate(root,{readOnly:true,direct:true}), built)
  assert.deepEqual(fs.readFileSync(registryPath), registry)
  const paths = fs.readdirSync(root, {recursive:true})
    .filter(p => /\.crd$/i.test(p) && fs.statSync(join(root,p)).isFile())
    .map(p => 'songs/' + p.replaceAll('\\','/')).sort()
  assert.deepEqual(built.map(song => song.path), paths)
  const lookup = new Map(JSON.parse(registry))
  assert.equal(new Set(built.map(song => song.id)).size, paths.length)
  for (const song of built) {
    assert.equal(lookup.get(song.id), song.path)
    assert.ok(song.title.trim())
    assert.deepEqual(song, {id:song.id, ...metadata(song.path, fs.readFileSync(join(root,song.path.slice('songs/'.length)),'utf8'))})
  }
})

test('titoli, commenti, metadati facoltativi e fine riga', () => {
  const path = "songs/L'alba.CRD"
  assert.deepEqual(metadata(path,'# {title:no}\n{title:   }'), {path,title:"L'alba"})
  assert.deepEqual(metadata(path,'{Title: Uno\r{artist: A }\r\n{key: F#m}\n{artist: }'),
    {path,title:'Uno',artist:'A',key:'F#m'})
  assert.equal(readTitle('{title:Uno').incomplete,true)
  assert.equal(readTitle('{title:Uno} {c:Due}').rest,'{c:Due}')
  assert.equal(metadata(path,'{t:Tre} {c:Due}').title,'Tre')
})

test('aggiunta, copie, modifica, rinomina e ritiro senza riuso', t => {
  const root = fs.mkdtempSync(join(tmpdir(), 'catalog-'))
  t.after(() => fs.rmSync(root,{recursive:true,force:true}))
  const registry = join(root,'song-ids.json')
  const save = rows => fs.writeFileSync(registry,JSON.stringify(rows))
  const build = () => generate(root)
  const a = "songs/È l'ora.CRD", b = 'songs/sub/B.crd', c = 'songs/C.crd'
  const write = (path, title) => fs.writeFileSync(join(root,path),'{title:'+title+'}')
  fs.mkdirSync(join(root,'songs/sub'),{recursive:true})
  save([])
  write(a,'Uno')
  const [{id}] = build()
  const playlist = [id], preferences = new Map([[id,2]])
  write(b,'Uno')
  const copies = build()
  assert.equal(copies.length,2)
  assert.equal(copies[0].title,copies[1].title)
  const other = copies.find(s => s.path === b).id
  assert.notEqual(other,id)
  write(a,'Due')
  assert.equal(build().find(s => s.id === id).title,'Due')
  fs.renameSync(join(root,a),join(root,c))
  const before = fs.readFileSync(registry)
  assert.throws(build,/mancanti/)
  assert.deepEqual(fs.readFileSync(registry),before)
  save([[id,c],[other,b]])
  const selected = build().find(s => s.id === playlist[0])
  assert.equal(selected.path,c)
  assert.equal(preferences.get(selected.id),2)
  fs.unlinkSync(join(root,c))
  assert.throws(build,/mancanti/)
  save([[id,null],[other,b]])
  assert.equal(build().find(s => s.id === playlist[0]),undefined)
  write(c,'Due')
  assert.notEqual(build().find(s => s.path === c).id,id)
  save([[id,null],[id,b]])
  assert.throws(build,/ID/)
  save([[id,b],[other,b]])
  assert.throws(build,/Percorso/)
})
