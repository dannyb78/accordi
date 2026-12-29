// Fixture sintetica P01/P02: nessun brano o dato Scout reale.
// Le sorgenti sono volutamente omonime nel contesto di raccolte diverse.
export function archiveFixture() {
  const id = n => '00000000-0000-4000-8000-' + String(n).padStart(12,'0')
  const pkg = (n,label) => ({packageId:id(n),label,status:'active'})
  const col = (n,p,label) => ({collectionId:id(n),packageId:id(p),label,status:'active',root:'songs/fixture/'+label})
  const collections = [col(11,1,'A1'),col(21,2,'B1'),col(22,2,'B2'),col(23,2,'B3')]
  const songs = collections.map((c,i) => ({collectionId:c.collectionId,
    entries:i===3?[]:[
      {songId:id(100),name:'Esercizio.crd',raw:'{title:Esercizio}\nTest sintetico '+c.label+' uno.\n'},
      {songId:id(101+i),name:'Altro.crd',raw:'{title:Altro}\nTest sintetico '+c.label+' due.\n'}
    ]}))
  return {packages:{version:1,packages:[pkg(1,'A'),pkg(2,'B')]},collections,songs}
}

// Materializzazione soltanto in una directory di test separata.
import fs from 'node:fs'
import { join, dirname } from 'node:path'
export function writeArchiveFixture(base, fixture = archiveFixture()) {
  const write = (name, value) => fs.writeFileSync(join(base, name), JSON.stringify(value))
  fs.mkdirSync(base, { recursive: true })
  write('packages.json', fixture.packages)
  write('collections.json', fixture.collections)
  for (const c of fixture.collections) {
    const dir = join(base, c.root)
    const entries = fixture.songs.find(s => s.collectionId === c.collectionId)?.entries ?? []
    fs.mkdirSync(dir, { recursive: true })
    for (const s of entries) {
      fs.mkdirSync(dirname(join(dir, s.name)), { recursive: true })
      fs.writeFileSync(join(dir, s.name), s.raw)
    }
    write(join(c.root, 'song-ids.json'), entries.map(s => [s.songId, 'songs/' + s.name]))
  }
  return fixture
}

// Scout: solo topologia sintetica, UUID di prova, nessun materiale reale.
export function scoutFixture() {
  const packageId = '00000000-0000-4000-8000-000000000090'
  const collections = ['01_CANTI_SCOUT','02_CANTI_LITURGICI','03_CANTI_VARI'].map((name,i) => ({
    packageId, collectionId: '00000000-0000-4000-8000-00000000009'+(i+1),
    label: name, status: 'active', root: 'songs/scout/'+name
  }))
  return { packages: { version: 1, packages: [{packageId,label:'Scout sintetico',status:'active'}] },
    collections, songs: collections.map((c,i) => ({collectionId:c.collectionId,
      entries:[{songId:'00000000-0000-4000-8000-00000000009'+(i+4),name:'Prova.crd',
        raw:'{title:Prova sintetica}\nSolo fixture Scout '+(i+1)+'\n'}]})) }
}
