// I05.5: controllo in sola lettura di un candidato di ripristino PR.
import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
const SHA=/^[a-f0-9]{40}$/
const runtime=new Set(('index.html style.css main.ts playlist-ui.ts playlists.ts playlist-store.ts preferences.ts wake.ts metadata.ts collections.ts '+
  'repertoire-loader.ts repertoire.ts repertoire-store.ts repertoire-sync.ts repertoire-session.ts music.ts build-web.mjs '+
  'web/manifest.webmanifest web/sw.js web/offline.js web/icon-192.png web/icon-512.png').split(' '))
const legacy=new Set(['.github/workflows/preview.yml'])
const need=(ok,msg)=>{if(!ok)throw Error(msg)}
function git(root,...args){return execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe'],maxBuffer:32*1024*1024})}
function commit(root,sha){
  need(typeof sha==='string' && SHA.test(sha),'SHA completo richiesto')
  need(git(root,'rev-parse',sha+'^{commit}').trim()===sha,'Commit non valido')
}
function blob(root,sha,file){
  const entry=git(root,'ls-tree','-z',sha,'--',file)
  const match=/^100644 blob ([a-f0-9]{40})\t([^\0]+)\0$/.exec(entry)
  need(match && match[2]===file,'File regolare richiesto: '+file)
  return match[1]
}
export function checkRecovery({root,mode,baseline,good,candidate,approved}){
  need(mode==='R2'||mode==='R3','Modalità non valida')
  for(const s of [baseline,good,candidate])commit(root,s)
  git(root,'merge-base','--is-ancestor',good,baseline)
  git(root,'merge-base','--is-ancestor',baseline,candidate)
  const allow=mode==='R2'?runtime:legacy
  need(Array.isArray(approved)&&approved.length>0&&approved.length===new Set(approved).size&&approved.every(n=>allow.has(n)),'Percorsi non autorizzabili dal controllo')
  const actual=git(root,'diff','--name-only','-z','--no-renames',baseline,candidate).split('\0').filter(Boolean).sort()
  need(JSON.stringify(actual)===JSON.stringify([...approved].sort()),'Differenze ulteriori, mancanti o non approvate')
  for(const n of actual){
    const b=blob(root,candidate,n)
    const old=blob(root,good,n)
    if(mode==='R2'){
      blob(root,baseline,n)
      need(b===old,'File non identico al candidato funzionante: '+n)
    } // R3 ammette il recupero del solo workflow anche dopo I07.
  }
  return {mode,baseline,good,candidate,files:actual,restoreExactRuntime:mode==='R2',workflowReviewRequired:mode==='R3'}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,baseline,good,candidate,...approved]=process.argv.slice(2)
  console.log(JSON.stringify(checkRecovery({root:process.cwd(),mode,baseline,good,candidate,approved})))
}
