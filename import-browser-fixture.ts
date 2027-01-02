// Solo test browser #76. Richieste verso memoria sintetica.
import {setupCrdImport} from './import-ui'
import './style.css'
const collection='11111111-1111-1111-1111-111111111111',pkg='33333333-3333-3333-3333-333333333333'
const root='songs/test/canti',encoder=new TextEncoder()
const payload:Record<string,unknown>={
  'packages.json':{version:1,packages:[{packageId:pkg,status:'active'}]},
  'collections.json':[{collectionId:collection,packageId:pkg,label:'Archivio',root,status:'active'}],
  'repertoire-scope.json':{version:1,collections:[collection]},
  [root+'/song-ids.json']:[]
}
const docs=new Map([[root+'/Esistente.crd',encoder.encode('{title: Preesistente}\n[C]Voce')]])
const sha=async(data:Uint8Array)=>{
  const head=encoder.encode('blob '+data.length+'\0'),sum=new Uint8Array(head.length+data.length)
  sum.set(head);sum.set(data,head.length)
  return [...new Uint8Array(await crypto.subtle.digest('SHA-1',sum))].map(x=>x.toString(16).padStart(2,'0')).join('')
}
const bytes=(path:string)=>docs.get(path)??encoder.encode(JSON.stringify(payload[path]))
const b64=(value:Uint8Array)=>btoa(String.fromCharCode(...value))
let head='a'.repeat(40),puts=0,admin=false,lost=false
let catalog:{id:string;path:string;title:string}[]=[]
const request=async(endpoint:string,body?:string):Promise<any>=>{
  if(endpoint==='git/ref/heads/main')return {object:{sha:head}}
  if(endpoint.startsWith('git/trees/')){
    const paths=[...Object.keys(payload),...docs.keys()]
    const tree=await Promise.all(paths.map(async path=>{
      const data=bytes(path)
      return {path,type:'blob',mode:'100644',sha:await sha(data),size:data.length}
    }))
    return {sha:'b'.repeat(40),truncated:false,tree}
  }
  if(endpoint.startsWith('git/blobs/')){
    const wanted=endpoint.slice(10)
    for(const data of docs.values())if(await sha(data)===wanted)
      return {sha:wanted,size:data.length,encoding:'base64',content:b64(data)}
    throw Error('Blob non trovato')
  }
  const path=decodeURIComponent(endpoint.slice(9).split('?')[0])
  if(body){
    puts++
    const value=JSON.parse(body)
    if(value.sha!==undefined)throw Error('Sovrascrittura non consentita')
    if(docs.has(path))throw Error('Conflitto')
    docs.set(path,Uint8Array.from(atob(value.content),x=>x.charCodeAt(0)))
    head='c'.repeat(40)
    if(lost)throw Error('Risposta persa')
    return {content:{path,sha:await sha(docs.get(path)!)},commit:{sha:head}}
  }
  if(!(path in payload)&&!docs.has(path))throw Error('404')
  const data=bytes(path)
  return {type:'file',path,sha:await sha(data),size:data.length,encoding:'base64',content:b64(data)}
}
const anchor=document.getElementById('anchor')!
const api=setupCrdImport({
  anchor,
  repertoire:{collections:()=>[{collectionId:collection,label:'Archivio',catalog}]},
  selected:()=>collection,allowed:()=>admin&&navigator.onLine,
  request,reauthenticate:async()=>{admin=true},notation:()=> 'INTL',
  inLibrary:()=>true
})
Object.assign(window,{testImport:{
  login:()=>{admin=true;api.refresh()},logout:()=>{admin=false;api.refresh()},
  lost:()=>{lost=true},puts:()=>puts,exists:()=>docs.has(root+'/Nuovo.crd'),
  stale:()=>{catalog=[{id:'55555555-5555-4555-8555-555555555555',path:'songs/Nuovo.crd',title:'Vecchio'}];api.reconcile()},
  snapshot:()=>{catalog=[{id:'44444444-4444-4444-4444-444444444444',
     path:'songs/Nuovo.crd',title:'Nuovo'}];api.reconcile()}
}})
