import test from 'node:test'
import assert from 'node:assert/strict'
import { createPackageRepertoireLoader } from './repertoire-loader-v2.ts'
import { createLibraryNavigation, bindLibraryPickers, collectionDisplayName } from './repertoire-navigation.ts'
import { fixtures as f, ids, fixtureMapping, identity } from './repertoire-p02-fixtures.mjs'
import { playlistRows } from './playlists.ts'

const loader = (s = f.F03(), mapping = fixtureMapping) => createPackageRepertoireLoader(s, identity(s), mapping)
const active = (l, s) => { assert.equal(l.stage(s, identity(s)), true); assert.equal(l.activatePending(), true) }
const keys = choices => choices.map(c => c.id)

// Deliberate DOM test double: checks the adapter contract, not browser layout.
function picker() {
  const field = {hidden:true}
  const select = { value:'', disabled:false, children:[], onchange:undefined,
    ownerDocument:{createElement(tag){assert.equal(tag,'option');return {value:'',textContent:''}}},
    replaceChildren(...options){this.children=options} }
  return {field,select}
}
function change(p,value){p.select.value=value;p.select.onchange()}
function binding(l) {
  const packages=picker(), collections=picker(), changes=[]
  const ui=bindLibraryPickers(l,packages,collections,id=>changes.push(id))
  return {packages,collections,changes,ui}
}

test('P04-T01 · schema 1 ufficiale, navigazione implicita e controlli nascosti',()=>{
  const s=f.F01(), l=createPackageRepertoireLoader(s,identity(s))
  const {ui,packages,collections,changes}=binding(l)
  assert.equal(ui.refresh().collectionId,s.collections[0].collectionId)
  for(const p of [packages,collections]) {
    assert.equal(p.field.hidden,true);assert.equal(p.select.disabled,true)
    assert.equal(p.select.children.length,1)
  }
  assert.deepEqual(changes,[])
  assert.equal(collectionDisplayName(l,s.collections[0].collectionId),s.collections[0].label)
})

test('P04-T02 · due pacchetti, quattro raccolte, ordine e selettori contestuali',()=>{
  for(const s of [f.F02(),f.F03()]) {
    const l=loader(s),{ui,packages,collections,changes}=binding(l)
    assert.equal(ui.refresh().collectionId,ids.a1)
    assert.deepEqual(packages.select.children.map(o=>o.value),[ids.a,ids.b])
    assert.equal(packages.field.hidden,false)
    assert.equal(collections.field.hidden,true)
    change(packages,ids.b)
    assert.equal(ui.selected().collectionId,ids.b1)
    assert.equal(collections.field.hidden,false)
    assert.deepEqual(collections.select.children.map(o=>o.value),[ids.b1,ids.b2,ids.b3])
    change(collections,ids.b3)
    assert.equal(ui.selected().catalog.length,0)
    assert.deepEqual(changes,[ids.b1,ids.b3])
  }
})

test('P04-T03 · ritorno al pacchetto con ultima raccolta, nessun callback nei refresh',()=>{
  const {ui,packages,collections,changes}=binding(loader())
  ui.refresh();change(packages,ids.b);change(collections,ids.b2);change(packages,ids.a)
  change(packages,ids.b);assert.equal(ui.selected().collectionId,ids.b2)
  ui.refresh();ui.selectCollection(ids.a1)
  assert.equal(packages.select.value,ids.a)
  assert.deepEqual(changes,[ids.b1,ids.b2,ids.a1,ids.b2])
})

test('P04-T04 · un pacchetto con più raccolte, primo pacchetto secondo ordine dichiarato',()=>{
  const s=f.F03();s.packages=s.packages.filter(p=>p.packageId===ids.b)
  s.collections=s.collections.filter(c=>c.packageId===ids.b).reverse()
  const {ui,packages,collections}=binding(loader(s))
  assert.equal(ui.refresh().collectionId,ids.b3)
  assert.equal(packages.field.hidden,true);assert.equal(collections.field.hidden,false)
  assert.deepEqual(collections.select.children.map(o=>o.value),[ids.b3,ids.b2,ids.b1])
  const t=f.F03();t.packages.reverse();const nav=createLibraryNavigation(loader(t))
  assert.equal(nav.refresh().collectionId,ids.b1)
})

test('P04-T05 · omonimie di etichette: identificativi, testo inerte e contesto globale',()=>{
  const s=f.F03();s.packages.forEach(p=>p.label='Stesso <nome>')
  s.collections.forEach(c=>c.label='Raccolta')
  const l=loader(s),{ui,packages,collections}=binding(l)
  ui.refresh(ids.b1)
  assert.equal(new Set(packages.select.children.map(o=>o.textContent)).size,2)
  assert.ok(packages.select.children.every(o=>o.textContent.includes('<nome>')))
  assert.equal(new Set(collections.select.children.map(o=>o.textContent)).size,3)
  assert.notEqual(collectionDisplayName(l,ids.a1),collectionDisplayName(l,ids.b1))
  assert.notEqual(collectionDisplayName(l,ids.b1),collectionDisplayName(l,ids.b2))
  assert.equal(collectionDisplayName(l,ids.unknown),undefined)
})

test('P04-T06 · rinomina e cambio appartenenza: selezione per collectionId, non per nome',()=>{
  const l=loader(),nav=createLibraryNavigation(l)
  nav.refresh(ids.b1)
  active(l,f.F04());assert.equal(nav.refresh().label,'B1 rinominata')
  active(l,f.F05());assert.equal(nav.refresh().collectionId,ids.b1)
  assert.equal(nav.selected().packageId,ids.a)
  assert.deepEqual(keys(nav.collections()),[ids.a1,ids.b1])
  assert.equal(nav.selectPackage(ids.b).collectionId,ids.b2)
})

test('P04-T07 · raccolta ritirata, ritorno sicuro alla stessa famiglia e poi al primo pacchetto',()=>{
  const l=loader(),nav=createLibraryNavigation(l)
  nav.refresh(ids.b1);active(l,f.F06())
  assert.equal(nav.refresh().collectionId,ids.b2)
  assert.equal(nav.selectCollection(ids.b1),undefined)
  assert.equal(l.resolve({collectionId:ids.b1,songId:ids.song1}),undefined)
  assert.equal(nav.selected().collectionId,ids.b2)
  const s=f.F07();s.packages=s.packages.filter(p=>p.packageId===ids.a)
  s.collections=s.collections.filter(c=>c.packageId===ids.a)
  active(l,s);assert.equal(nav.refresh().collectionId,ids.a1)
  const restored=f.F03();restored.repertoireRevision=12;active(l,restored)
  assert.equal(nav.refresh().collectionId,ids.a1)
  assert.equal(nav.selectPackage(ids.b).collectionId,ids.b1)
})

test('P04-T08 · modello pending invisibile e selezione stabile dopo riordino',()=>{
  const l=loader(),{ui,collections,changes}=binding(l)
  ui.refresh(ids.b2)
  const s=f.F04();s.collections.reverse();s.packages.reverse()
  assert.equal(l.stage(s,identity(s)),true)
  ui.refresh();assert.deepEqual(collections.select.children.map(o=>o.value),[ids.b1,ids.b2,ids.b3])
  assert.equal(l.activatePending(),true);ui.refresh()
  assert.equal(ui.selected().collectionId,ids.b2)
  assert.deepEqual(collections.select.children.map(o=>o.value),[ids.b3,ids.b2,ids.b1])
  assert.deepEqual(changes,[])
})

test('P04-T09 · cambio invalido o obsoleto non apre una raccolta di altro pacchetto',()=>{
  const {ui,packages,collections,changes}=binding(loader())
  ui.refresh(ids.b1);change(packages,ids.unknown);change(collections,ids.unknown)
  change(collections,ids.a1)
  assert.equal(ui.selected().collectionId,ids.b1)
  assert.equal(packages.select.value,ids.b);assert.equal(collections.select.value,ids.b1)
  assert.deepEqual(changes,[])
  assert.equal(ui.selectCollection(ids.a1).collectionId,ids.a1) // history/programmatic
  assert.equal(packages.select.value,ids.a)
})

test('P04-T10 · riferimenti globali dalle playlist con UUID e titolo uguali',()=>{
  const l=loader(),nav=createLibraryNavigation(l);nav.refresh(ids.a1)
  const refs=[ids.a1,ids.b1,ids.b2,ids.b3].map(collectionId=>({collectionId,songId:ids.song1}))
  const rows=playlistRows({songs:refs},r=>l.resolve(r))
  assert.equal(rows.length,4)
  assert.match(rows[0].resolved.raw,/A1 uno/);assert.match(rows[1].resolved.raw,/B1 uno/)
  assert.match(rows[2].resolved.raw,/B2 uno/);assert.equal(rows[3].resolved,undefined)
  assert.equal(nav.selected().collectionId,ids.a1)
  assert.equal(l.resolve({collectionId:ids.unknown,songId:ids.song1}),undefined)
})
