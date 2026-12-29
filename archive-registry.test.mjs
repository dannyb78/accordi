import assert from 'node:assert/strict'
import { test } from 'node:test'
import fs from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { createHash } from 'node:crypto'
import { validateArchiveRegistries as validate } from './archive-registry.mjs'
import { archiveFixture, writeArchiveFixture, scoutFixture } from './archive-fixture.mjs'
import { loadCollections, loadHierarchicalCollections as load } from './collections.mjs'
import { resolveSong } from './collections.ts'

const id = n => '00000000-0000-4000-8000-' + String(n).padStart(12,'0')
const pkg = (n,status='active') => ({packageId:id(n),label:'Pacchetto '+n,status})
const col = (n,p,status='active') => ({collectionId:id(n),packageId:id(p),label:'Raccolta '+n,status,root:'songs/fixture/'+n})
const regs = packages => ({version:1,packages})
const read = file => JSON.parse(fs.readFileSync(file,'utf8'))
const hash = (file) => {const b=fs.readFileSync(file);return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')}
function fixture(t) {
  const dir=fs.mkdtempSync(join(tmpdir(),'accordi-p01-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  const f=writeArchiveFixture(dir)
  const write=(name,value)=>fs.writeFileSync(join(dir,name),JSON.stringify(value))
  const config=()=>{write('packages.json',f.packages);write('collections.json',f.collections)}
  const reg=c=>join(c.root,'song-ids.json')
  return {dir,f,write,config,reg,load:()=>load(dir,{readOnly:true})}
}

test('P01-T01: version, registri, UUID, etichette e stati', () => {
  for (const p of [null,{...pkg(1),packageId:'x'},{...pkg(1),label:' '},{...pkg(1),status:'unknown'}])
    assert.throws(()=>validate(regs([p]),[]))
  assert.throws(()=>validate(regs([pkg(1),pkg(1)]),[]))
  assert.throws(()=>validate({version:2,packages:[]},[]))
  assert.throws(()=>validate(regs([]),{}))
  assert.throws(()=>validate(regs([pkg(1)]),[col(3,1),col(3,1)]))
  for (const c of [null,{...col(3,1),collectionId:'x'},{...col(3,1),label:' '},{...col(3,1),status:'bad'}])
    assert.throws(()=>validate(regs([pkg(1)]),[c]))
})
test('P01-T02: appartenenza univoca', () => {
  assert.throws(()=>validate(regs([pkg(1)]),[col(3,2)]))
  assert.throws(()=>validate(regs([pkg(1),pkg(2)]),[col(3,1),col(3,2)]))
  assert.throws(()=>validate(regs([pkg(1,'retired')]),[col(3,1)]))
})
test('P01-T03: ordine pacchetti, raccolte e catalogo; stessa fixture P02', t => {
  const x=fixture(t), before=x.load()
  assert.deepEqual(before.packages.map(p=>p.packageId),[id(1),id(2)])
  assert.deepEqual(before.collections.map(c=>c.collectionId),[id(11),id(21),id(22),id(23)])
  assert.deepEqual(before.collections[0].catalog.map(s=>s.path),['songs/Altro.crd','songs/Esercizio.crd'])
  assert.deepEqual(before.collections[0].catalog,before.collections[0].catalog.slice().sort((a,b)=>a.path<b.path?-1:1))
  assert.equal(before.collections.flatMap(c=>c.catalog).length,6)
  x.f.packages.packages.reverse();x.config()
  assert.deepEqual(x.load().packages.map(p=>p.packageId),[id(2),id(1)])
  assert.deepEqual(x.load().collections.map(c=>c.collectionId),[id(11),id(21),id(22),id(23)])
  x.f.collections.reverse();x.config()
  assert.deepEqual(x.load().collections.map(c=>c.collectionId),[id(23),id(22),id(21),id(11)])
  assert.deepEqual(x.load(),x.load())
})
test('P01-T04: pacchetto vuoto escluso, raccolta vuota inclusa, archivio vuoto ammesso', t => {
  const x=fixture(t)
  x.f.packages.packages.push(pkg(30));x.config()
  assert.deepEqual(x.load().packages.map(p=>p.packageId),[id(1),id(2)])
  assert.deepEqual(x.load().collections.at(-1).catalog,[])
  assert.deepEqual(Object.keys(x.load().collections.at(-1).sources),[])
  x.f.collections=[];x.config()
  assert.deepEqual(x.load(),{packages:[],collections:[]})
})
test('P01-T05: ritirati esclusi, tombstone conservato, nessun riuso UUID', t => {
  const x=fixture(t), c=x.f.collections[0], file=join(x.dir,c.root,'Esercizio.crd')
  x.f.collections[1].status='retired';x.f.collections[2].status='retired';x.f.collections[3].status='retired'
  x.f.packages.packages[1].status='retired';x.config()
  const b=fs.readFileSync(join(x.dir,'collections.json'))
  const p=fs.readFileSync(join(x.dir,'packages.json'))
  const rows=read(join(x.dir,x.reg(c)))
  rows[0][1]=null;fs.unlinkSync(file);x.write(x.reg(c),rows)
  const projected=x.load()
  assert.equal(projected.packages.length,1);assert.equal(projected.collections.length,1)
  assert.equal(resolveSong(projected.collections,{collectionId:c.collectionId,songId:id(100)}),undefined)
  fs.writeFileSync(file,'{title:Nuovo esercizio}\nTest sintetico\n')
  assert.throws(x.load,/UUID mancante/)
  const fresh=load(x.dir).collections[0].catalog.find(s=>s.path==='songs/Esercizio.crd')
  assert.notEqual(fresh.id,id(100))
  assert.deepEqual(read(join(x.dir,x.reg(c))).slice(0,rows.length),rows)
  assert.deepEqual(fs.readFileSync(join(x.dir,'collections.json')),b)
  assert.deepEqual(fs.readFileSync(join(x.dir,'packages.json')),p)
  x.f.collections.push({...x.f.collections[1],status:'active',packageId:id(1)});x.config()
  assert.throws(x.load,/duplicato/)
})
test('P01-T06: SongRef, omonimi, spostamento fisico, rinomina e cambio pacchetto', t => {
  const x=fixture(t), c=x.f.collections[1], ref={collectionId:c.collectionId,songId:id(100)}
  const previous=x.load(), old=resolveSong(previous.collections,ref)
  assert.notEqual(old.raw,resolveSong(previous.collections,{...ref,collectionId:id(11)}).raw)
  const target='archivio/nuova raccolta'
  fs.mkdirSync(join(x.dir,'archivio'));fs.renameSync(join(x.dir,c.root),join(x.dir,target))
  c.root=target;c.label='Raccolta rinominata';c.packageId=id(1);x.config()
  assert.deepEqual(resolveSong(x.load().collections,ref),old)
  const r=read(join(x.dir,x.reg(c)));r[0][1]='songs/Cambio.crd'
  const from=join(x.dir,c.root,'Esercizio.crd'), to=join(x.dir,c.root,'Cambio.crd')
  fs.renameSync(from,to);x.write(x.reg(c),r)
  assert.equal(resolveSong(x.load().collections,ref).raw,old.raw)
  assert.equal(resolveSong(x.load().collections,ref).song.id,old.song.id)
  assert.equal(resolveSong(x.load().collections,ref).song.path,'songs/Cambio.crd')
})
test('P01-T07: migrazione fisica conservativa sintetica, blob e registro byte-identici', t => {
  const x=fixture(t), c=x.f.collections[0]
  const origin=join(x.dir,c.root);const target=join(x.dir,'songs','nuova','raccolta')
  const rows=read(join(origin,'song-ids.json'));rows.push([id(888),null])
  x.write(x.reg(c),rows)
  fs.writeFileSync(join(origin,'Esercizio.crd'),'{title:Esercizio}\r\nProva sintetica è\r\n')
  const names=['song-ids.json','Esercizio.crd','Altro.crd']
  const before=names.map(n=>hash(join(origin,n)))
  const data=x.load();fs.mkdirSync(join(target,'..'),{recursive:true});fs.renameSync(origin,target)
  c.root='songs/nuova/raccolta';x.config()
  assert.deepEqual(names.map(n=>hash(join(target,n))),before)
  assert.deepEqual(x.load(),data)
  assert.deepEqual(loadCollections(x.dir,{readOnly:true}),data.collections.map(({packageId,...c})=>c))
})
test('P01-T08: readOnly, ripetibilità, UUID mancanti e registrazioni differite', t => {
  const x=fixture(t), [a,b]=x.f.collections
  const registry=join(x.dir,x.reg(a)), old=fs.readFileSync(registry)
  assert.deepEqual(x.load(),x.load());assert.deepEqual(fs.readFileSync(registry),old)
  fs.writeFileSync(join(x.dir,a.root,'Nuovo.crd'),'Nuovo sintetico')
  assert.throws(x.load,/UUID mancante/);assert.deepEqual(fs.readFileSync(registry),old)
  const br=read(join(x.dir,x.reg(b)));br.push([id(999),'songs/assente.crd']);x.write(x.reg(b),br)
  assert.throws(()=>load(x.dir),/Percorsi mancanti/);assert.deepEqual(fs.readFileSync(registry),old)
  br.pop();x.write(x.reg(b),br)
  const generated=load(x.dir), after=fs.readFileSync(registry)
  assert.deepEqual(generated,x.load());assert.deepEqual(after,fs.readFileSync(registry))
  assert.notDeepEqual(after,old)
  // Una configurazione gerarchica incompleta non deve ricadere nel legacy.
  fs.unlinkSync(join(x.dir,'packages.json'));assert.throws(()=>loadCollections(x.dir))
})
test('P01-T09: radici, percorsi, collisioni e link', t => {
  const x=fixture(t),[a,b]=x.f.collections, old=b.root
  for(const root of ['', '.', '../fuori','songs/../altro','C:/x','/tmp','songs\\x','./dist/foo','node_modules/x','assente',a.root,a.root+'/./',a.root+'/sotto']){
    if(root===a.root+'/sotto'){
      fs.mkdirSync(join(x.dir,root));fs.writeFileSync(join(x.dir,root,'song-ids.json'),'[]')
    }
    b.root=root;x.config();assert.throws(x.load)
  }
  fs.rmSync(join(x.dir,a.root,'sotto'),{recursive:true})
  b.root=old;x.config()
  const registry=join(x.dir,x.reg(a)), rows=read(registry)
  for(const extra of [[rows[0][0],null],[id(555),rows[0][1]],[id(555),'songs/../x.crd']]){
    x.write(x.reg(a),[...rows,extra]);assert.throws(x.load)
  }
  x.write(x.reg(a),rows)
  if(process.platform!=='win32'){
    fs.symlinkSync(join(x.dir,a.root),join(x.dir,'linked'));b.root='linked';x.config()
    assert.throws(x.load,/Cartella non valida/)
    b.root=old;x.config()
    fs.symlinkSync(join(x.dir,a.root,'Esercizio.crd'),join(x.dir,a.root,'link.crd'))
    assert.throws(x.load,/Link non supportato/)
  }
})
test('P01-T10: solo raccolte esplicitamente registrate, Scout sintetico isolato', t => {
  const x=fixture(t), scout=scoutFixture(), before=x.load()
  const privateDir=join(x.dir,'privato')
  writeArchiveFixture(privateDir,scout)
  // Copia in una directory non registrata accanto all'archivio ufficiale simulato.
  fs.cpSync(join(privateDir,'songs','scout'),join(x.dir,'songs','scout'),{recursive:true})
  assert.deepEqual(x.load(),before)
  assert.deepEqual(loadCollections(x.dir,{readOnly:true}),before.collections.map(({packageId,...c})=>c))
  assert.equal(load(privateDir,{readOnly:true}).collections.length,3)
  assert.equal(load(privateDir,{readOnly:true}).packages.length,1)
  assert.doesNotMatch(JSON.stringify(before),/Scout|song-ids\.json|fixture\//)
})
test('Palazzaccio: registri ratificati, solo repertorio ufficiale configurato', () => {
  const p=read(new URL('./packages.json',import.meta.url)), c=read(new URL('./collections.json',import.meta.url))
  const x=validate(p,c)
  const scope=read(new URL('./repertoire-scope.json',import.meta.url))
  assert.equal(x.packages[0].packageId,'e1e5c56e-8d4a-4659-bce3-55fc64b788ea')
  assert.equal(x.collections[0].collectionId,'e30de93f-54af-498e-9038-b7e550426937')
  assert.equal(x.collections[0].packageId,x.packages[0].packageId)
  assert.deepEqual(x.collections.map(c=>c.collectionId),scope.collections)
  assert.deepEqual(x.packages.map(p=>p.packageId),[...new Set(x.collections.map(c=>c.packageId))])
})
