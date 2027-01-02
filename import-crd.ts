// #76 v0.8.5 — Importazione singola; nessuna scrittura finché l'utente non conferma.
// La verifica usa soltanto una revisione Git coerente e l'inventario ricorsivo completo.
import {metadata} from './metadata.ts'
import {originalCrd} from './editor-source.ts'
import type {GitRequest} from './editor-github'

const titleCache=new Map<string,string>() // Cache esclusivamente volatile per blob immutabili.
const SHA=/^[a-f0-9]{40}$/
const UUID=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/
const EXT=/\.(crd|cho|chopro|chordpro)$/i
const BAD=/[<>:"/\\|?*\u0000-\u001f\u007f]/
const RESERVED=/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?$/i
const safePath=(s:unknown):s is string=>typeof s==='string' && !!s &&
  !s.includes('\\') && !/[\u0000-\u001f\u007f:]/.test(s) &&
  s.split('/').every(part=>!!part&&part!=='.'&&part!=='..')
const fail=(reason:string):never=>{throw Error(reason)}
const encoded=(path:string)=>path.split('/').map(encodeURIComponent).join('/')
const lower=(s:string)=>s.toLocaleLowerCase('en-US')
export function canonicalImportName(name:string):string {
  if(typeof name!=='string'||!name.trim()||name!==name.trim()||BAD.test(name)||
    name==='.'||name==='..'||name.endsWith('.')||name.endsWith(' ')||RESERVED.test(name))
    return fail('Nome file non sicuro')
  const ext=name.match(EXT)
  if(name.includes('.')&&!ext)return fail('Formato non supportato: CRD, CHO, CHOPRO o CHORDPRO')
  const stem=ext?name.slice(0,-ext[0].length):name
  if(!stem||stem==='.'||stem==='..'||/[. ]$/.test(stem)||RESERVED.test(stem)||stem.length>180)
    return fail('Nome file non sicuro o troppo lungo')
  return stem+'.crd'
}
export type ImportFile=Readonly<{sourceName:string;bytes:Uint8Array;text:string;title:string;artist?:string;key?:string}>
export function inspectImport(bytes:Uint8Array,sourceName:string):ImportFile {
  if(!EXT.test(sourceName))return fail('Formato non supportato: CRD, CHO, CHOPRO o CHORDPRO')
  canonicalImportName(sourceName)
  if(bytes.length===0||bytes.length>1024*1024)return fail('File vuoto o superiore a 1 MiB')
  const original=originalCrd(bytes)
  if(!original.text.trim())return fail('File privo di contenuto musicale')
  if(original.lines.length>1600)return fail('Superato il limite di 1.600 righe')
  const m=metadata('songs/'+canonicalImportName(sourceName),original.text)
  return {sourceName,bytes:new Uint8Array(bytes),text:original.text,title:m.title,artist:m.artist,key:m.key}
}
export async function blobSha(bytes:Uint8Array):Promise<string> {
  const header=new TextEncoder().encode('blob '+bytes.length+'\0')
  const data=new Uint8Array(header.length+bytes.length)
  data.set(header);data.set(bytes,header.length)
  const digest=await crypto.subtle.digest('SHA-1',data)
  return [...new Uint8Array(digest)].map(n=>n.toString(16).padStart(2,'0')).join('')
}
type TreeEntry={path:string;type:string;mode:string;sha:string;size?:number}
type Collection={collectionId:string;packageId:string;status:string;root:string;label?:string}
type Package={packageId:string;status:string;label?:string}
type Registry=[string,string|null][]
export type Inventory=Readonly<{
  commit:string;collectionId:string;root:string;label:string;configuration:string;
  entries:readonly TreeEntry[];others:readonly TreeEntry[];registered:readonly [string,string|null][];
}>
function readFile(data:any,path:string):{sha:string;bytes:Uint8Array} {
  if(data?.type!=='file'||data.path!==path||data.encoding!=='base64'||!SHA.test(data.sha)||
    typeof data.content!=='string'||!Number.isInteger(data.size)||data.size>1024*1024)
    return fail('Risposta Git inattesa: '+path)
  let bytes:Uint8Array
  try {bytes=Uint8Array.from(atob(data.content.replace(/\s/g,'')),char=>char.charCodeAt(0))}
  catch{return fail('Documento Git non decodificabile')}
  if(data.size!==bytes.length)return fail('Dimensione Git incoerente')
  return {sha:data.sha,bytes}
}
async function documentAt(request:GitRequest,path:string,commit:string){
  const result=readFile(await request('contents/'+encoded(path)+'?ref='+commit),path)
  let doc:any
  try{doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(result.bytes))}
  catch{return fail('Registro Git non decodificabile: '+path)}
  return {...result,doc}
}
export async function acquireImportInventory(request:GitRequest,collectionId:string):Promise<Inventory> {
  if(!UUID.test(collectionId))return fail('Identificativo raccolta non valido')
  const head=await request('git/ref/heads/main')
  const commit=head?.object?.sha
  if(typeof commit!=='string'||!SHA.test(commit))return fail('Revisione main non verificabile')
  const p=await documentAt(request,'packages.json',commit)
  const c=await documentAt(request,'collections.json',commit)
  const s=await documentAt(request,'repertoire-scope.json',commit)
  const packages=p.doc?.packages as Package[],collections=c.doc as Collection[],scope=s.doc?.collections as string[]
  if(p.doc?.version!==1||!Array.isArray(packages)||!Array.isArray(collections)||
    s.doc?.version!==1||!Array.isArray(scope)||
    new Set(packages.map(x=>x.packageId)).size!==packages.length||
    new Set(collections.map(x=>x.collectionId)).size!==collections.length||
    new Set(scope).size!==scope.length)return fail('Configurazione archivio incoerente')
  const collection=collections.find(x=>x.collectionId===collectionId)
  if(!collection||collection.status!=='active'||!scope.includes(collectionId)||
    !packages.some(x=>x.packageId===collection.packageId&&x.status==='active')||
    !safePath(collection.root)||!collection.root.startsWith('songs/')||
    !collections.every(x=>safePath(x.root)))
    return fail('Raccolta inattiva o non autorizzata')
  const active=collections.filter(x=>x.status==='active').map(x=>x.root)
  if(active.some((x,i)=>active.some((y,j)=>j!==i&&(x===y||x.startsWith(y+'/')||y.startsWith(x+'/')))))
    return fail('Radici delle raccolte sovrapposte')
  const registryPath=collection.root+'/song-ids.json'
  const registry=await documentAt(request,registryPath,commit)
  const rows=registry.doc as Registry
  if(!Array.isArray(rows)||rows.some(row=>!Array.isArray(row)||row.length!==2||
    !UUID.test(row[0])||(row[1]!==null&&
      (typeof row[1]!=='string'||!safePath(row[1])||!row[1].startsWith('songs/')||!/\.crd$/i.test(row[1]))))||
    new Set(rows.map(row=>row[0])).size!==rows.length||
    new Set(rows.filter(row=>row[1]!==null).map(row=>row[1])).size!==rows.filter(row=>row[1]!==null).length)
    return fail('Registro UUID incoerente')
  const tree=await request('git/trees/'+commit+'?recursive=1')
  if(tree?.truncated!==false||!Array.isArray(tree.tree)||!SHA.test(tree.sha))
    return fail('Inventario Git ricorsivo incompleto')
  const all=tree.tree as TreeEntry[]
  if(all.some(x=>!safePath(x.path)||!SHA.test(x.sha)||!['blob','tree','commit'].includes(x.type)))
    return fail('Inventario Git non valido')
  const entries=all.filter(x=>x.path.startsWith(collection.root+'/'))
  if(!entries.some(x=>x.path===registryPath&&x.type==='blob'&&x.mode==='100644'&&x.sha===registry.sha))
    return fail('Registro non corrispondente all’inventario')
  const crds=entries.filter(x=>/\.crd$/i.test(x.path))
  if(crds.some(x=>x.type!=='blob'||x.mode!=='100644'||!Number.isInteger(x.size)))
    return fail('CRD con tipo, collegamento o dimensione incompatibili')
  const byPath=new Map(crds.map(x=>[x.path,x]))
  for(const [,logical] of rows){
    if(logical===null)continue
    const path=collection.root+'/'+logical.slice('songs/'.length)
    if(!safePath(path)||!path.startsWith(collection.root+'/')||!byPath.has(path))
      return fail('UUID attivo associato a percorso assente o non sicuro')
  }
  const others=all.filter(x=>active.some(root=>root!==collection.root&&x.path.startsWith(root+'/')&&/\.crd$/i.test(x.path)))
  if(others.some(x=>x.type!=='blob'||x.mode!=='100644'||!Number.isInteger(x.size)))
    return fail('Inventario di altre raccolte non sicuro')
  return {commit,collectionId,root:collection.root,label:collection.label??collectionId,
    configuration:[p.sha,c.sha,s.sha,registry.sha].join('/'),entries:crds,others,registered:rows}
}
export type ImportCheck=Readonly<{
  inventory:Inventory;name:string;path:string;sha:string;warnings:readonly string[];file:ImportFile
}>
export async function checkImport(request:GitRequest,file:ImportFile,collectionId:string,
    suggestedName:string,previous?:Inventory):Promise<ImportCheck>{
  const name=canonicalImportName(suggestedName)
  const inventory=await acquireImportInventory(request,collectionId)
  if(previous&&(previous.root!==inventory.root||previous.configuration!==inventory.configuration))
    return fail('Raccolta o registri variati: nuova verifica necessaria')
  const path=inventory.root+'/'+name
  if(!safePath(path))return fail('Percorso CRD non valido')
  if(inventory.entries.some(x=>lower(x.path)===lower(path)))
    return fail('Il percorso esiste già, anche con diversa maiuscola')
  // La verifica byte-identica comprende anche CRD nuovi, non ancora registrati.
  const hash=await blobSha(file.bytes)
  if(inventory.entries.some(x=>x.sha===hash))
    return fail('CRD byte-identico già presente nella raccolta')
  if(inventory.registered.some(([,logical])=>logical!==null&&
      lower(inventory.root+'/'+logical.slice('songs/'.length))===lower(path)))
    return fail('Percorso già assegnato a un UUID')
  const warnings:string[]=[]
  if(inventory.others.some(x=>x.sha===hash))warnings.push('Copia byte-identica in un’altra raccolta')
  if(inventory.others.some(x=>lower(x.path.split('/').pop()??'')===lower(name)))
    warnings.push('Nome presente in un’altra raccolta')
  // I titoli nei CRD possono non corrispondere al nome: lettura dei blob Git
  // identificati dall'inventario completo, inclusi i file non registrati.
  for(const entry of [...inventory.entries,...inventory.others]){
    const titleKey=entry.sha+'/'+entry.path.split('/').pop()
    let title=titleCache.get(titleKey)
    if(title===undefined){
      let raw:string
      try {
        const response=readFile(
          await request('contents/'+encoded(entry.path)+'?ref='+inventory.commit),entry.path)
        if(response.sha!==entry.sha||response.bytes.length!==entry.size)
          return fail('Inventario titoli Git incoerente')
        raw=new TextDecoder('utf-8',{fatal:true}).decode(response.bytes)
      }catch{return fail('Titolo di un CRD remoto non acquisibile')}
      title=metadata('songs/'+entry.path.split('/').pop(),raw).title
      titleCache.set(titleKey,title)
    }
    if(lower(title)===lower(metadata('songs/'+name,file.text).title)){
      warnings.push((inventory.entries.includes(entry)?'Titolo già presente nella raccolta: ':'Titolo presente in un’altra raccolta: ')+title)
      break
    }
  }
  return {inventory,name,path,sha:hash,warnings,file}
}
function base64(bytes:Uint8Array):string {
  let out=''
  for(let i=0;i<bytes.length;i+=8192)out+=String.fromCharCode(...bytes.subarray(i,i+8192))
  return btoa(out)
}
export type ImportOutcome=
  | {status:'created';path:string;sha:string;commit:string}
  | {status:'uncertain';path:string;reason:string;present:boolean}
export async function createImport(request:GitRequest,check:ImportCheck):Promise<ImportOutcome> {
  // La conferma è collegata al candidato precedentemente verificato.
  const again=await checkImport(request,check.file,check.inventory.collectionId,check.name,check.inventory)
  if(again.path!==check.path||again.sha!==check.sha||
    JSON.stringify([...again.warnings].sort())!==JSON.stringify([...check.warnings].sort()))
    return fail('Candidato o avvisi modificati: nuova verifica e conferma necessarie')
  let answer:any,issue=''
  try{
    answer=await request('contents/'+encoded(check.path),JSON.stringify({
      branch:'main',message:'AC05: importa nuovo CRD (#76)',content:base64(check.file.bytes)
    }))
  }catch(error){issue=error instanceof Error?error.message:'Risposta GitHub assente'}
  // Il contenuto presente non attribuisce da solo l'operazione al PUT.
  let remote:Inventory|undefined
  try{remote=await acquireImportInventory(request,check.inventory.collectionId)}
  catch{return {status:'uncertain',path:check.path,reason:issue||'Inventario remoto non verificabile',present:false}}
  const found=remote.entries.find(x=>x.path===check.path)
  const present=found?.sha===check.sha
  if(remote.root!==check.inventory.root||
    remote.configuration!==check.inventory.configuration)
    return {status:'uncertain',path:check.path,reason:'Registri cambiati dopo la creazione',present:!!present}
  if(remote.entries.some(x=>x.path!==check.path &&
      (lower(x.path)===lower(check.path)||x.sha===check.sha)))
    return {status:'uncertain',path:check.path,
      reason:'Collisione o duplicato concorrente rilevato dopo il commit',present:!!present}
  if(answer?.content?.path===check.path&&answer?.content?.sha===check.sha&&
    SHA.test(answer?.commit?.sha)&&present)
    return {status:'created',path:check.path,sha:check.sha,commit:answer.commit.sha}
  return {status:'uncertain',path:check.path,
    reason:present?'Contenuto presente, attribuzione del commit non confermata':issue||'Creazione non verificabile',
    present:!!present}
}
export async function verifyImport(request:GitRequest,check:ImportCheck):Promise<Extract<ImportOutcome,{status:'uncertain'}>> {
  try {
    const current=await acquireImportInventory(request,check.inventory.collectionId)
    const found=current.entries.find(x=>x.path===check.path)
    if(current.root!==check.inventory.root||current.configuration!==check.inventory.configuration)
      return {status:'uncertain',path:check.path,reason:'Registri variati: riconciliazione amministrativa',present:found?.sha===check.sha}
    if(found?.sha===check.sha)return {status:'uncertain',path:check.path,
      reason:'File presente, commit non attribuibile. Non ripetere il PUT.',present:true}
    return {status:'uncertain',path:check.path,reason:found?'Contenuto remoto differente':'File non presente; non ripetere senza nuova verifica',present:false}
  } catch{return {status:'uncertain',path:check.path,reason:'Stato remoto non acquisibile',present:false}}
}
