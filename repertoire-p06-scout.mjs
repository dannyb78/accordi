// D61 P06-A. Preparazione una tantum, fuori dal checkout, senza rete né Git.
import fs from 'node:fs'
import { join, relative, resolve, isAbsolute, sep } from 'node:path'
import { tmpdir } from 'node:os'
import { randomUUID } from 'node:crypto'
import { generate } from './catalog.mjs'
import { loadHierarchicalCollections } from './collections.mjs'
import { readScope, officialCollection } from './repertoire-scope.mjs'
import { encodeRepertoireV2 } from './repertoire-v2.ts'

const inputs = [
  ['01_CANTI_SCOUT', 'Canti Scout', 23],
  ['02_CANTI_LITURGICI', 'Canti liturgici', 24],
  ['03_CANTI_VARI', 'Canti vari', 40]
]
function requireOk(ok, reason) { if (!ok) throw Error(reason) }
function directory(p) { requireOk(fs.lstatSync(p).isDirectory(), 'Cartella non valida o link: '+p) }
function outside(parent, child) {
  const rel=relative(fs.realpathSync(parent),fs.realpathSync(child))
  return isAbsolute(rel) || rel==='..' || rel.startsWith('..'+sep)
}
requireOk(process.argv.length===3,'Uso: node repertoire-p06-scout.mjs CARTELLA_SORGENTE')
const src=resolve(process.argv[2])
directory(src)
requireOk(outside('.',src) && outside('.',tmpdir()) && outside(src,tmpdir()),'Separare sorgente, checkout e TEMP')
const packages=JSON.parse(fs.readFileSync('packages.json','utf8'))
const collections=JSON.parse(fs.readFileSync('collections.json','utf8'))
const scope=readScope(fs.readFileSync('repertoire-scope.json','utf8'))
requireOk(packages.packages.length===1 && collections.length===1 && collections[0].collectionId===officialCollection &&
  scope.length===1 && !fs.existsSync('songs/scout'),'Baseline P06-A inattesa')
const original=loadHierarchicalCollections('.',{readOnly:true})
const batches=inputs.map(([dir,label,count])=>{
  const folder=join(src,dir)
  directory(folder)
  const files=[]
  for(const name of fs.readdirSync(folder).sort()){
    const file=join(folder,name)
    requireOk(fs.lstatSync(file).isFile(),'Link o sottocartella non ammessi: '+file)
    if(!/\.crd$/i.test(name)) continue
    const bytes=fs.readFileSync(file)
    requireOk(new TextDecoder('utf-8',{fatal:true}).decode(bytes).trim(),'CRD vuoto: '+file)
    files.push({name,bytes})
  }
  requireOk(files.length===count,dir+': attesi '+count+', trovati '+files.length)
  return {dir,label,files}
})
const out=fs.mkdtempSync(join(tmpdir(),'accordi-p06-'))
const write=(name,value)=>fs.writeFileSync(join(out,name),JSON.stringify(value,null,2)+'\n',{flag:'wx'})
const root=collections[0].root
requireOk(root==='songs/coro palazzaccio/coro palazzaccio','Layout Palazzaccio inatteso')
fs.cpSync(root,join(out,root),{recursive:true})
const packageId=randomUUID()
packages.packages.push({packageId,label:'Canzoniere Reparto Maestrale',status:'active'})
for(const {dir,label,files} of batches){
  const root='songs/scout/'+dir, path=join(out,root), collectionId=randomUUID()
  collections.push({collectionId,packageId,label,status:'active',root})
  scope.push(collectionId)
  fs.mkdirSync(path,{recursive:true})
  for(const {name,bytes} of files) fs.writeFileSync(join(path,name),bytes,{flag:'wx'})
  write(root+'/song-ids.json',[])
  generate(path,{direct:true})
  for(const {name,bytes} of files) requireOk(fs.readFileSync(join(path,name)).equals(bytes),'Copia alterata')
}
write('packages.json',packages)
write('collections.json',collections)
write('repertoire-scope.json',{version:1,collections:scope})
const model=loadHierarchicalCollections(out,{readOnly:true})
requireOk(JSON.stringify(model.collections[0])===JSON.stringify(original.collections[0]),'Palazzaccio alterato')
const counts=model.collections.map(c=>c.catalog.length)
requireOk(counts.join(',')==='175,23,24,40' && model.packages.length===2,'Conteggi inattesi')
// Solo in memoria, SHA sintetico e nessuna prenotazione della prossima revisione.
await encodeRepertoireV2({schemaVersion:2,repertoireRevision:7,sourceRevision:'b'.repeat(40),...model},6,scope)
console.log(JSON.stringify({out,packageId,collections:scope,counts}))
