import assert from 'node:assert/strict'
import { test } from 'node:test'
import { validateArchiveRegistries as validate } from './archive-registry.mjs'
const id = n => '00000000-0000-4000-8000-' + String(n).padStart(12,'0')
const pkg = (n,status='active') => ({packageId:id(n),label:'Pacchetto '+n,status})
const col = (n,p,status='active') => ({collectionId:id(n),packageId:id(p),label:'Raccolta '+n,status,root:'songs/fixture/'+n})
const regs = packages => ({version:1,packages})
test('P01-T01 (parziale): registri, UUID, etichette e stati', () => {
  for (const p of [null,{...pkg(1),packageId:'x'},{...pkg(1),label:' '},{...pkg(1),status:'unknown'}])
    assert.throws(()=>validate(regs([p]),[]))
  assert.throws(()=>validate(regs([pkg(1),pkg(1)]),[]))
  assert.throws(()=>validate({version:2,packages:[]},[]))
  assert.throws(()=>validate(regs([]),{}))
  assert.throws(()=>validate(regs([pkg(1)]),[col(3,1),col(3,1)]))
})
test('P01-T02: appartenenza univoca', () => {
  assert.throws(()=>validate(regs([pkg(1)]),[col(3,2)]))
  assert.throws(()=>validate(regs([pkg(1),pkg(2)]),[col(3,1),col(3,2)]))
  assert.throws(()=>validate(regs([pkg(1,'retired')]),[col(3,1)]))
})
test('P01-T03 (parziale): ordine pacchetti e raccolte', () => {
  const p = [pkg(2),pkg(1)], c = [col(3,1),col(4,2),col(5,2)]
  assert.deepEqual(validate(regs(p),c),{packages:p,collections:[c[1],c[2],c[0]]})
})
test('P01-T04 (parziale): pacchetti vuoti ammessi come sorgente', () => {
  assert.deepEqual(validate(regs([pkg(1)]),[]),{packages:[pkg(1)],collections:[]})
  assert.deepEqual(validate(regs([]),[]),{packages:[],collections:[]})
})
test('P01-T05 (parziale): esclusione dei ritirati senza mutare i registri', () => {
  const p = [pkg(1),pkg(2,'retired')], c = [col(3,1),col(4,1,'retired'),col(5,2,'retired')]
  const before = JSON.stringify([p,c])
  assert.deepEqual(validate(regs(p),c),{packages:[p[0]],collections:[c[0]]})
  assert.equal(JSON.stringify([p,c]),before)
})
test('P01-T09 (parziale): radici lessicalmente invalide', () => {
  for (const root of ['', '../fuori','songs/../altro','C:/x','/tmp','songs\\x','./dist/foo','node_modules/x'])
    assert.throws(()=>validate(regs([pkg(1)]),[{...col(3,1),root}]))
})

import { archiveFixture } from './archive-fixture.mjs'
test('Fixture condivisa sintetica: due pacchetti, quattro raccolte, sei sorgenti', () => {
  const x = archiveFixture()
  assert.deepEqual(x,archiveFixture())
  assert.equal(validate(x.packages,x.collections).collections.length,4)
  assert.equal(x.songs.flatMap(s=>s.entries).length,6)
  assert.deepEqual(x.songs.at(-1).entries,[])
  assert.equal(x.songs[0].entries[0].songId,x.songs[1].entries[0].songId)
  assert.equal(x.songs[0].entries[0].name,x.songs[1].entries[0].name)
  assert.notEqual(x.songs[0].entries[0].raw,x.songs[1].entries[0].raw)
})

import fs from 'node:fs'
test('Registri Palazzaccio: identità ratificate, nessun Scout reale', () => {
  const p = JSON.parse(fs.readFileSync(new URL('./packages.json',import.meta.url)))
  const c = JSON.parse(fs.readFileSync(new URL('./collections.json',import.meta.url)))
  const x = validate(p,c)
  assert.deepEqual(x.packages.map(p=>p.packageId),['e1e5c56e-8d4a-4659-bce3-55fc64b788ea'])
  assert.deepEqual(x.collections.map(c=>c.collectionId),['e30de93f-54af-498e-9038-b7e550426937'])
})
