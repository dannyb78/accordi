import assert from 'node:assert/strict'
import { test } from 'node:test'
import fs from 'node:fs'
import { join, resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { loadCollections } from './collections.mjs'
import { resolveSong } from './collections.ts'

const read = file => JSON.parse(fs.readFileSync(file, 'utf8'))
const path = "songs/L'alba è qui.CRD"
function fixture(t) {
  const dir = fs.mkdtempSync('dist/m01-')
  t.after(() => fs.rmSync(dir, {recursive:true, force:true}))
  const config = ['privata-a','privata-b'].map((root,i) => ({
    collectionId: crypto.randomUUID(), label: 'Prova '+i, root
  }))
  const songId = crypto.randomUUID()
  const write = (file, value) => fs.writeFileSync(join(dir,file),JSON.stringify(value))
  for (const {root} of config) {
    fs.mkdirSync(join(dir,root,'songs'),{recursive:true})
    write(root+'/song-ids.json',[[songId,path]])
    fs.writeFileSync(join(dir,root,path),'{title:Alba}\n'+root.slice(-1))
  }
  write('collections.json',config)
  return {dir,config,songId,write,load:()=>loadCollections(dir)}
}

test('manifesto, indici e compatibilità della prima raccolta', () => {
  const data = loadCollections()
  assert.equal(data.length,1)
  assert.equal(data[0].label,'coro Palazzaccio')
  assert.equal(data[0].collectionId,'e30de93f-54af-498e-9038-b7e550426937')
  assert.deepEqual(read('dist/catalog.json'),data[0].catalog)
  const manifest = read('dist/collections.json')
  assert.equal(manifest.length,data.length)
  data.forEach(({collectionId,label,catalog},i)=>{
    const index = 'collections/'+collectionId+'/catalog.json'
    assert.deepEqual(manifest[i],{collectionId,label,index})
    assert.deepEqual(read('dist/'+index),catalog)
  })
})

test('stesso UUID, percorso e titolo, sorgenti separate anche nella build', t => {
  const {dir,config,songId,load,write} = fixture(t)
  const refs = config.map(({collectionId})=>({collectionId,songId}))
  const data = load()
  assert.deepEqual(data[0].catalog,data[1].catalog)
  assert.deepEqual(load(),data)
  assert.equal(resolveSong(data,refs[0]).raw,'{title:Alba}\na')
  assert.equal(resolveSong(data,refs[1]).raw,'{title:Alba}\nb')
  assert.equal(resolveSong(data,{collectionId:'assente',songId}),undefined)
  for (const file of ['vite.config.mjs','playlists.ts','preferences.ts','catalog.mjs','collections.mjs','metadata.ts'])
    fs.copyFileSync(file,join(dir,file))
  fs.writeFileSync(join(dir,'preferences.json'),JSON.stringify({version:1,preferences:[]}))
  fs.writeFileSync(join(dir,'playlists.json'),JSON.stringify({version:1,playlists:[]}))
  fs.writeFileSync(join(dir,'index.html'),'<script type="module" src="./entry.js"></script>')
  fs.writeFileSync(join(dir,'entry.js'),'globalThis.data = SONG_COLLECTIONS')
  execFileSync(process.execPath,[resolve('node_modules/vite/bin/vite.js'),'build'],{cwd:dir})
  const manifest = read(join(dir,'dist/collections.json'))
  assert.equal(manifest.length,2)
  assert.notEqual(manifest[0].index,manifest[1].index)
  for (const [i,row] of manifest.entries()) {
    assert.equal(row.collectionId,refs[i].collectionId)
    assert.deepEqual(read(join(dir,'dist',row.index)),data[i].catalog)
  }
  const assets = join(dir,'dist/assets')
  const js = fs.readFileSync(join(assets,fs.readdirSync(assets).find(x=>x.endsWith('.js'))),'utf8')
  assert.doesNotMatch(js+JSON.stringify(manifest),/privata-/)
  for (const ref of refs) assert.ok(js.includes(ref.collectionId))

  fs.renameSync(join(dir,config[0].root),join(dir,'Nuova è'))
  config[0].root = 'Nuova è'
  config[0].label = 'Nuovo nome'
  write('collections.json',[config[1],config[0]])
  const file = 'songs/cambio.crd'
  fs.renameSync(join(dir,config[0].root,path),join(dir,config[0].root,file))
  write(config[0].root+'/song-ids.json',[[songId,file]])
  fs.writeFileSync(join(dir,config[0].root,'songs/altro.crd'),'Altro')
  const changed = load()
  assert.deepEqual(changed,load())
  assert.deepEqual(changed[0],data[1])
  assert.equal(resolveSong(changed,refs[0]).raw,'{title:Alba}\na')
  const added = changed[1].catalog.find(s=>s.id!==songId)
  assert.equal(resolveSong(changed,{...refs[1],songId:added.id}),undefined)
  fs.unlinkSync(join(dir,config[1].root,path))
  write(config[1].root+'/song-ids.json',[[songId,null]])
  assert.deepEqual(load()[0].catalog,[])
  assert.equal(resolveSong(load(),refs[1]),undefined)
})

test('configurazioni errate, uscita dalla radice e registri invalidi', t => {
  const {dir,config,songId,load,write} = fixture(t)
  const [a,b] = config
  fs.writeFileSync(join(dir,a.root,'songs/nuovo.crd'),'Nuovo')
  fs.mkdirSync(join(dir,a.root,'songs/interna/songs'),{recursive:true})
  write(a.root+'/songs/interna/song-ids.json',[])
  write('collections.json',[{...a,root:'./dist/dati'}])
  assert.throws(load,/riservata/)
  for (const entries of [[],[a,a],[a,{...b,root:a.root+'/.'}],[{...a,label:' '}],
    [{...a,collectionId:'x'}], ...['../fuori','/tmp','C:/x','assente',a.root+'/songs/interna']
      .map(root=>[a,{...b,root}])]) {
    write('collections.json',entries)
    assert.throws(load)
  }
  write('collections.json',config)
  const registry = b.root+'/song-ids.json'
  for (const rows of [[[songId,'../fuori.crd']], [['errato',path]], [[songId,null],[songId,path]]]) {
    write(registry,rows)
    assert.throws(load,/Raccolta/)
  }
  fs.unlinkSync(join(dir,registry))
  assert.throws(load,/ENOENT/)
  if (process.platform !== 'win32') {
    fs.symlinkSync(resolve(dir,a.root,'song-ids.json'),join(dir,registry))
    assert.throws(load,/registro/)
  }
  assert.deepEqual(read(join(dir,a.root,'song-ids.json')),[[songId,path]])
})
