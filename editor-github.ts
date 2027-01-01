import type { SongRef } from './collections'
import { originalCrd, rebuildCrd, sameCrd, type OriginalCrd } from './editor-source.ts'

export type GitRequest = (endpoint:string,body?:string)=>Promise<any>
export type GitCrd = Readonly<{
  ref:SongRef; path:string; blobSha:string; bytes:Uint8Array; original:OriginalCrd;
  commit:string; configuration:string; sourceRevision:string; snapshotDiffers:boolean
}>
const sha=/^[0-9a-f]{40}$/
const uuid=/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/
const properPath=(value:unknown)=>typeof value==='string' && value.length>0 &&
  !value.includes('\\') && !/[\u0000-\u001f\u007f:]/.test(value) &&
  value.split('/').every(part=>part && part!=='.' && part!=='..')
const encoded=(path:string)=>path.split('/').map(encodeURIComponent).join('/')
const fail=(message:string):never=>{throw Error(message)}
function decodeFile(data:any,path:string):{sha:string,bytes:Uint8Array} {
  if(data?.type!=='file'||data.path!==path||!sha.test(data.sha)||data.encoding!=='base64'||
      typeof data.content!=='string'||data.size>1024*1024)
    return fail('Documento Git inatteso o troppo grande: '+path)
  let bytes:Uint8Array
  try {bytes=Uint8Array.from(atob(data.content.replace(/\s/g,'')),char=>char.charCodeAt(0))}
  catch {return fail('Contenuto Git non decodificabile')}
  if(data.size!==bytes.length) return fail('Dimensione sorgente Git incoerente')
  return {sha:data.sha,bytes}
}
function json<T>(bytes:Uint8Array):T {
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)) as T
}
type Package = {packageId:string;status:string}
type Collection = {collectionId:string;packageId:string;root:string;status:string}
type Entries = [string,string|null][]
async function gitHead(request:GitRequest):Promise<string> {
  const result=await request('git/ref/heads/main')
  if(!sha.test(result?.object?.sha))return fail('Revisione main non valida')
  return result.object.sha
}
async function file(request:GitRequest,path:string,commit:string){
  return decodeFile(await request('contents/'+encoded(path)+'?ref='+commit),path)
}
export async function acquireGitCrd(request:GitRequest,ref:SongRef,snapshotRaw:string):Promise<GitCrd> {
  if(!uuid.test(ref.collectionId)||!uuid.test(ref.songId))return fail('SongRef non valido')
  const commit=await gitHead(request)
  const p=await file(request,'packages.json',commit)
  const c=await file(request,'collections.json',commit)
  const s=await file(request,'repertoire-scope.json',commit)
  const pkg=json<{version:number;packages:Package[]}>(p.bytes)
  const collections=json<Collection[]>(c.bytes)
  const scope=json<{version:number;collections:string[]}>(s.bytes)
  if(pkg.version!==1||!Array.isArray(pkg.packages)||!Array.isArray(collections)||
      scope.version!==1||!Array.isArray(scope.collections))
    return fail('Registri archivio invalidi')
  if(new Set(pkg.packages.map(row=>row.packageId)).size!==pkg.packages.length ||
      new Set(collections.map(row=>row.collectionId)).size!==collections.length||
      new Set(scope.collections).size!==scope.collections.length)
    return fail('Identificativi duplicati nei registri')
  const collection=collections.find(row=>row.collectionId===ref.collectionId)
  if(!collection||collection.status!=='active'||!scope.collections.includes(ref.collectionId)||
      !pkg.packages.some(row=>row.packageId===collection.packageId&&row.status==='active')||
      !properPath(collection.root)||!collection.root.startsWith('songs/'))
    return fail('Raccolta non attiva o fuori dallo scope ufficiale')
  const roots=collections.filter(row=>row.status==='active').map(row=>row.root)
  if(roots.some(root=>!properPath(root))||new Set(roots).size!==roots.length ||
      roots.some(root=>root!==collection.root && (root.startsWith(collection.root+'/')||collection.root.startsWith(root+'/'))))
    return fail('Radici archivio non sicure')
  const registryPath=collection.root+'/song-ids.json'
  const registry=await file(request,registryPath,commit)
  const rows=json<Entries>(registry.bytes)
  if(!Array.isArray(rows)||rows.some(row=>!Array.isArray(row)||row.length!==2||
      !uuid.test(row[0])||(row[1]!==null && (typeof row[1]!=='string'||!row[1].startsWith('songs/')||
      !properPath(row[1])||!(/\.crd$/i.test(row[1]))))))
    return fail('Registro song-ids non valido')
  const ids=new Set<string>(),paths=new Set<string>()
  for(const [id,path] of rows){
    if(ids.has(id)||(path!==null&&paths.has(path)))return fail('UUID o percorsi duplicati')
    ids.add(id);if(path!==null)paths.add(path)
  }
  const logical=rows.find(([id])=>id===ref.songId)?.[1]
  if(!logical||!logical.startsWith('songs/'))return fail('Brano ritirato o non registrato')
  const path=collection.root+'/'+logical.slice('songs/'.length)
  if(!properPath(path)||!path.startsWith(collection.root+'/'))return fail('Percorso CRD non valido')
  const git=await file(request,path,commit)
  const original=originalCrd(git.bytes)
  const configuration=[p.sha,c.sha,s.sha,registry.sha].join('/')
  return {ref:{...ref},path,blobSha:git.sha,bytes:git.bytes,original,commit,configuration,
    sourceRevision:commit,snapshotDiffers:new TextDecoder('utf-8',{fatal:true}).decode(git.bytes)!==snapshotRaw}
}
export type GitSaveResult =
  | {status:'saved';current:GitCrd}
  | {status:'unchanged';current:GitCrd}
  | {status:'uncertain';message:string;remote?:GitCrd}
function asBase64(bytes:Uint8Array) {
  let binary=''
  for(let i=0;i<bytes.length;i+=8192) binary+=String.fromCharCode(...bytes.subarray(i,i+8192))
  return btoa(binary)
}
export async function saveGitCrd(request:GitRequest,base:GitCrd,draft:string):Promise<GitSaveResult> {
  const updated=rebuildCrd(base.original,draft)
  if(sameCrd(base.bytes,updated))return {status:'unchanged',current:base}
  const current=await acquireGitCrd(request,base.ref,base.original.text)
  if(current.path!==base.path||current.configuration!==base.configuration)
    return fail('Conflitto: percorso o registri modificati. Bozza conservata')
  if(current.blobSha!==base.blobSha||!sameCrd(current.bytes,base.bytes))
    return fail('Conflitto: CRD modificato su GitHub. Bozza conservata')
  const endpoint='contents/'+encoded(base.path)
  let response:any
  let failure=''
  try{
    response=await request(endpoint,JSON.stringify({
      message:'AC05: aggiorna CRD esistente (#164)',content:asBase64(updated),sha:base.blobSha,branch:'main'
    }))
  }catch(error){failure=error instanceof Error?error.message:'Risposta GitHub assente'}
  // Verifica remota obbligatoria anche per risposte apparentemente positive.
  let verified:GitCrd|undefined
  try{verified=await acquireGitCrd(request,base.ref,draft)}
  catch{return {status:'uncertain',message:failure||'Salvataggio non verificabile: ripetere la verifica, non il PUT'}}
  if(verified.path!==base.path||verified.configuration!==base.configuration)
    return {status:'uncertain',message:'Commit o registri divergenti dopo la scrittura',remote:verified}
  if(!sameCrd(updated,verified.bytes))
    return failure?{status:'uncertain',message:failure,remote:verified}
      :fail('Conflitto: il contenuto remoto non corrisponde al salvataggio')
  if(response?.content?.path===base.path&&response.content.sha===verified.blobSha&&
      sha.test(response?.commit?.sha))
    return {status:'saved',current:verified}
  return {status:'uncertain',message:'Contenuto presente su GitHub, attribuzione del commit non verificabile',remote:verified}
}
