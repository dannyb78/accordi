import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {fixture} from './release-fixture.mjs'
import {readReleaseInput} from './release-input.mjs'
import {applicationFiles} from './build-release.mjs'
import {packageRuntimeFiles} from './repertoire-p04-files.mjs'
import {createPersistentPackageRepertoireLoader} from './repertoire-session-v2.ts'
import {createLibraryNavigation,collectionDisplayName} from './repertoire-navigation.ts'
import {encoded,fixtures,ids,reference} from './repertoire-p02-fixtures.mjs'
import {resolvePreferences,readPreferences} from './preferences.ts'
import {playlistRows} from './playlists.ts'

test('P04-B01 · sorgenti runtime presenti nel pacchetto e nelle copie di prova',()=>{
  const sources=fs.readFileSync(new URL('./prepare-official.py',import.meta.url),'utf8')
    .split('SOURCES = """')[1].split('"""')[0].split(/\s+/)
  assert.deepEqual(applicationFiles,sources)
  for(const name of packageRuntimeFiles) assert.ok(sources.includes(name),name)
})

// Node has no native IndexedDB. Exercise the verified fallback through P05
// and P03 with no remote requests, including the legacy mapping of v0.8.0.
for(const [schema,make] of [[1,fixtures.F01],[2,fixtures.F03]]) {
  test('P04-B0'+(schema+1)+' · fallback v0.8.0 schema '+schema+' → libreria',async t=>{
    const dir=fs.mkdtempSync(join(tmpdir(),'p04-'))
    t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
    const config=fixture(dir), snapshot=make()
    snapshot.collections[0].label='Città · prova'
    const {manifest,bytes}=encoded(snapshot)
    const file=join(dir,manifest.snapshot.path)
    fs.mkdirSync(join(file,'..'),{recursive:true})
    fs.writeFileSync(file,bytes)
    fs.writeFileSync(join(dir,'manifest.json'),JSON.stringify(manifest))
    fs.writeFileSync(join(dir,'release-config.json'),JSON.stringify({...config,version:'v0.8.0',
      sourceRevision:manifest.sourceRevision,snapshotSha256:manifest.snapshot.sha256}))
    const {input}=await readReleaseInput(dir)
    assert.equal(input.packageRepertoire,true)
    const original=new TextEncoder().encode(input.repertoireInitialText)
    assert.deepEqual(original,bytes)
    const loader=await createPersistentPackageRepertoireLoader(original,input.repertoireInitialManifest)
    const nav=createLibraryNavigation(loader)
    assert.equal(nav.refresh().label,'Città · prova')
    assert.equal(loader.identity().sha256,manifest.snapshot.sha256)
    assert.equal(nav.packages().length,schema)
    assert.equal(nav.collections().length,1)
    if(schema===1) return
    const refs=[reference,{...reference,collectionId:ids.b3},{...reference,collectionId:ids.a1}]
    const rows=playlistRows({songs:refs},loader.resolve)
    assert.match(rows[0].resolved.raw,/B1 uno/)
    assert.equal(rows[1].resolved,undefined)
    assert.match(rows[2].resolved.raw,/A1 uno/)
    const prefs=readPreferences(JSON.stringify({version:1,preferences:[{...reference,transpose:3}]}))
    assert.equal(resolvePreferences(prefs,reference,loader.resolve).transpose,3)
    assert.equal(resolvePreferences(prefs,refs[2],loader.resolve).transpose,0)
    assert.equal(nav.selected().collectionId,ids.a1)
    assert.equal(collectionDisplayName(loader,ids.b1),'B · B1')
    assert.equal(nav.selectPackage(ids.b).collectionId,ids.b1)
    assert.equal(nav.collections().length,3)
    assert.equal(nav.selectCollection(ids.b3).catalog.length,0)
    assert.equal(nav.selectPackage(ids.a).collectionId,ids.a1)
    assert.equal(nav.selectPackage(ids.b).collectionId,ids.b3)
  })
}
