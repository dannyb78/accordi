// Synthetic only: no CRD from the official archive or Scout.
import { createHash } from 'node:crypto'
import { LEGACY_PACKAGES } from './repertoire-legacy.ts'

// IDs/labels/CRD strings aligned with AC01 archiveFixture() (PR #204).
// F01 is separate: the real legacy identifiers with synthetic song content.
const id = n => '00000000-0000-4000-8000-' + String(n).padStart(12,'0')
export const ids = Object.freeze({
  a: id(1), a1: id(11), b: id(2), b1: id(21), b2: id(22), b3: id(23),
  song1: id(100), song2: id(102), unknown: id(999)
})
export const fixtureMapping = Object.freeze([
  Object.freeze({ packageId: ids.a, label: 'A', collectionIds: Object.freeze([ids.a1]) }),
  Object.freeze({ packageId: ids.b, label: 'B', collectionIds: Object.freeze([ids.b1, ids.b2, ids.b3]) })
])
export const reference = Object.freeze({ collectionId: ids.b1, songId: ids.song1 })
const source = 'a'.repeat(40)
const collection = (collectionId, label, i, empty = false) => {
  const catalog = empty ? [] : [
    { id: id(101+i), path: 'songs/Altro.crd', title: 'Altro' },
    { id: ids.song1, path: 'songs/Esercizio.crd', title: 'Esercizio' }
  ]
  return { collectionId, label, catalog, sources: Object.fromEntries(catalog.map(song =>
    [song.path, '{title:'+song.title+'}\nTest sintetico '+label+' '+(song.id===ids.song1?'uno.':'due.')+'\n'])) }
}
export function legacy(revision = 6, multi = true) {
  const official = LEGACY_PACKAGES[0]
  const a = collection(multi?ids.a1:official.collectionIds[0], multi?'A1':'coro Palazzaccio',0)
  return { schemaVersion: 1, repertoireRevision: revision, sourceRevision: source,
    collections: multi ? [a, collection(ids.b1,'B1',1), collection(ids.b2,'B2',2), collection(ids.b3,'B3',3,true)] : [a] }
}
export function version2(revision = 7) {
  const s = legacy(revision)
  return { schemaVersion: 2, repertoireRevision: revision, sourceRevision: source,
    packages: fixtureMapping.map(({packageId,label})=>({packageId,label})),
    collections: s.collections.map(c => ({...c,packageId:c.collectionId===ids.a1?ids.a:ids.b})) }
}
export function encoded(snapshot) {
  const bytes = new TextEncoder().encode(JSON.stringify(snapshot))
  return { bytes, manifest: { schemaVersion: snapshot.schemaVersion, repertoireRevision: snapshot.repertoireRevision,
    sourceRevision:snapshot.sourceRevision, snapshot:{path:'snapshots/'+snapshot.repertoireRevision+'/repertoire.json',
    sha256:createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length} } }
}
export function identity(snapshot) {
  const {manifest}=encoded(snapshot)
  return { revision:manifest.repertoireRevision, sha256:manifest.snapshot.sha256 }
}
// F01–F15 correspond to ratified shared scenarios; each call returns fresh data.
export const fixtures = Object.freeze({
  F01: () => legacy(6,false),
  F02: () => legacy(),
  F03: () => version2(),
  F04: () => {const s=version2(8);s.packages[1].label='B rinominato';const c=s.collections[1];c.label='B1 rinominata';const song=c.catalog.find(s=>s.id===ids.song1),raw=c.sources[song.path];delete c.sources[song.path];song.path='songs/renamed.crd';c.sources[song.path]=raw;return s},
  F05: () => {const s=version2(9);s.collections[1].packageId=ids.a;return s},
  F06: () => {const s=version2(10);s.collections=s.collections.filter(c=>c.collectionId!==ids.b1);return s},
  F07: () => version2(11),
  F08: () => {const s=version2();s.collections.push(structuredClone(s.collections[0]));return s},
  F09: () => {const s=version2();s.collections[0].packageId=ids.unknown;return s},
  F10: () => {const s=legacy();s.collections[0].collectionId=ids.unknown;return s},
  F11: () => {const s=encoded(version2());s.bytes[0]^=1;return s},
  F12: () => {const s=encoded(version2());s.manifest.sourceRevision='b'.repeat(40);return s},
  F13: () => {const s=version2();s.packages.push({packageId:ids.unknown,label:'Vuoto'});return s},
  F14: () => {const s=version2();s.collections[0].status='retired';return s},
  F15: () => ({snapshot:version2(),allowed:[ids.a1]})
})
