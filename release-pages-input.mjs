// I05.3: selection is an explicit, approved set of immutable Git objects and hashes.
// No writes to Git refs, no network except read-only fetch from the configured origin.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { readSupportedManifest as readManifest } from './repertoire-v2.ts'
import assert from 'node:assert/strict'
import { readReleaseInput, sha256 } from './release-input.mjs'

const MAIN='refs/heads/main', DATA='refs/heads/repertoire-data'
const BASE='https://raw.githubusercontent.com/dannyb78/accordi/repertoire-data/'
const hex=(s,n)=>typeof s==='string' && s.length===n && /^[a-f0-9]+$/.test(s)
const decode=b=>new TextDecoder('utf-8',{fatal:true}).decode(b)
function need(ok,msg){if(!ok)throw Error(msg)}
function git(root,...args){return execFileSync('git',args,{cwd:root,maxBuffer:32*1024*1024,stdio:['ignore','pipe','pipe']})}
const text=(root,...args)=>decode(git(root,...args)).trim()
export function readSelection(value){
  const s=typeof value==='string'?JSON.parse(value):value
  const keys=['version','appRevision','dataCommit','sharedCommit','sourceRevision','snapshotSha256','playlistsSha256','preferencesSha256']
  need(s && typeof s==='object' && !Array.isArray(s) && Object.keys(s).length===keys.length && keys.every(k=>Object.hasOwn(s,k)), 'Selezione release non valida')
  for(const k of ['appRevision','dataCommit','sharedCommit','sourceRevision'])need(hex(s[k],40),'SHA Git non valido: '+k)
  for(const k of ['snapshotSha256','playlistsSha256','preferencesSha256'])need(hex(s[k],64),'SHA-256 non valido: '+k)
  need(typeof s.version==='string' && /^v?\d+\.\d+(?:\.\d+)?(?:[-.][a-zA-Z0-9]+)*$/.test(s.version) && s.version.length<=60,'Versione non valida')
  return s
}
function remoteRefs(root){
  const rows=text(root,'ls-remote','--heads','origin',MAIN,DATA).split('\n')
  const refs=new Map()
  for(const row of rows){
    const [sha,ref]=row.split('\t')
    need(hex(sha,40) && [MAIN,DATA].includes(ref) && !refs.has(ref),'Riferimenti remoti non validi')
    refs.set(ref,sha)
  }
  return refs
}
export function checkCurrent(root,selection){
  const s=readSelection(selection)
  need(fs.realpathSync(root)===fs.realpathSync(text(root,'rev-parse','--show-toplevel')),'Radice Git non valida')
  need(text(root,'rev-parse','HEAD')===s.appRevision,'Candidato applicativo diverso')
  need(!text(root,'status','--porcelain','--untracked-files=no'),'Checkout applicativo modificato')
  const refs=remoteRefs(root)
  need(refs.get(MAIN)===s.appRevision && refs.get(DATA)===s.dataCommit,'Main o branch dati diverso dalla selezione approvata')
  return s
}
function blob(root,commit,name){
  const entry=text(root,'ls-tree',commit,'--',name)
  const m=/^100644 blob ([a-f0-9]{40})\t(.+)$/.exec(entry)
  need(m && m[2]===name,'Input Git non regolare: '+name)
  return git(root,'cat-file','blob',m[1])
}
function expectedConfig(root,s,buildId){
  need(typeof buildId==='string' && /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/.test(buildId),'Build ID non valido')
  return {mode:'official',version:s.version,appRevision:s.appRevision,buildId,
    builtAt:new Date(text(root,'show','-s','--format=%cI',s.appRevision)).toISOString(),
    repertoireBaseUrl:BASE,sourceRevision:s.sourceRevision,snapshotSha256:s.snapshotSha256,
    playlistsSha256:s.playlistsSha256,preferencesSha256:s.preferencesSha256}
}
export async function verifyPagesInput({root,selection,buildId,output}){
  const s=checkCurrent(root,selection)
  const {config,manifest}=await readReleaseInput(output)
  assert.deepEqual(config,expectedConfig(root,s,buildId),'Configurazione non corrispondente alla selezione')
  for(const [name,commit] of [['manifest.json',s.dataCommit],[manifest.snapshot.path,s.dataCommit],['playlists.json',s.sharedCommit],['preferences.json',s.sharedCommit]])
    need(fs.readFileSync(path.join(output,name)).equals(blob(root,commit,name)),'Byte input non corrispondenti: '+name)
  return config
}
// Read-only proposal for operator approval; never reused implicitly by a build.
export function describeSelection(root,version){
  const refs=remoteRefs(root),appRevision=refs.get(MAIN),dataCommit=refs.get(DATA)
  need(hex(appRevision,40)&&hex(dataCommit,40),'Branch dati o main assente')
  git(root,'fetch','--no-tags','origin',MAIN,DATA)
  const manifest=readManifest(decode(blob(root,dataCommit,'manifest.json')))
  const selection=readSelection({version,appRevision,dataCommit,sharedCommit:appRevision,sourceRevision:manifest.sourceRevision,
    snapshotSha256:manifest.snapshot.sha256,playlistsSha256:sha256(blob(root,appRevision,'playlists.json')),
    preferencesSha256:sha256(blob(root,appRevision,'preferences.json'))})
  checkCurrent(root,selection)
  return selection
}
export async function preparePagesInput({root,selection,buildId,output}){
  const s=checkCurrent(root,selection)
  need(typeof buildId==='string' && /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/.test(buildId),'Build ID non valido')
  git(root,'fetch','--no-tags','origin',MAIN,DATA)
  checkCurrent(root,s)
  for(const commit of [s.sourceRevision,s.sharedCommit])git(root,'merge-base','--is-ancestor',commit,s.appRevision)
  const manifestBytes=blob(root,s.dataCommit,'manifest.json')
  const manifest=readManifest(decode(manifestBytes))
  need(manifest.sourceRevision===s.sourceRevision && manifest.snapshot.sha256===s.snapshotSha256,'Manifest diverso dalla selezione approvata')
  const bytes=blob(root,s.dataCommit,manifest.snapshot.path)
  const playlists=blob(root,s.sharedCommit,'playlists.json'),preferences=blob(root,s.sharedCommit,'preferences.json')
  // An old sharedCommit is allowed only if its bytes are still current.
  need(sha256(playlists)===s.playlistsSha256 && sha256(preferences)===s.preferencesSha256,'Dati condivisi diversi dalla selezione approvata')
  need(playlists.equals(blob(root,s.appRevision,'playlists.json')) && preferences.equals(blob(root,s.appRevision,'preferences.json')),'Fallback dati condivisi obsoleto')
  const config=expectedConfig(root,s,buildId)
  const out=path.resolve(output),parent=fs.realpathSync(path.dirname(out)),dest=path.join(parent,path.basename(out))
  const rel=path.relative(fs.realpathSync(root),dest)
  need(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel),'Destinazione interna al checkout')
  need(!fs.existsSync(dest),'Destinazione già esistente')
  const stage=fs.mkdtempSync(path.join(parent,'.pages-input-'))
  try{
    for(const [name,data] of Object.entries({'release-config.json':JSON.stringify(config),'manifest.json':manifestBytes,[manifest.snapshot.path]:bytes,'playlists.json':playlists,'preferences.json':preferences})){
      const target=path.join(stage,name)
      fs.mkdirSync(path.dirname(target),{recursive:true})
      fs.writeFileSync(target,data,{flag:'wx'})
    }
    await verifyPagesInput({root,selection:s,buildId,output:stage})
    fs.renameSync(stage,dest)
  }finally{if(fs.existsSync(stage))fs.rmSync(stage,{recursive:true,force:true})}
  return {selection:s,buildId,builtAt:config.builtAt,revision:manifest.repertoireRevision}
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const [mode,output,buildId]=process.argv.slice(2)
  if(mode==='describe' && process.argv.length===4) console.log(JSON.stringify(describeSelection(process.cwd(),output)))
  else {
  const selection=readSelection(process.env.RELEASE_SELECTION)
  if(mode==='check' && process.argv.length===3) checkCurrent(process.cwd(),selection)
  else if(mode==='verify' && process.argv.length===5)
    await verifyPagesInput({root:process.cwd(),selection,buildId,output})
  else if(mode==='prepare' && process.argv.length===5)
    console.log(JSON.stringify(await preparePagesInput({root:process.cwd(),selection,buildId,output})))
  else throw Error('Uso: RELEASE_SELECTION=... node release-pages-input.mjs prepare|verify OUTPUT BUILD_ID | check | describe VERSION')
  }
}
