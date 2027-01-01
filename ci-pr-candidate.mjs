// D45: scope prudenziale, prova del candidato di merge e riferimenti correnti.
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
const sha=/^[0-9a-f]{40}$/
const prNo=/^[1-9][0-9]{0,9}$/
const need=(ok,msg)=>{if(!ok)throw Error(msg)}
export const git=(root,...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024,stdio:['ignore','pipe','pipe']}).trim()
export function scope(root,base,head){
  // Non usare trim sui nomi: spazi, newline e rinomine non devono occultare file.
  try{
    need(sha.test(base)&&sha.test(head),'SHA non validi')
    const changed=execFileSync('git',['diff','--name-only','-z','--no-renames',base+'...'+head],{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe'],maxBuffer:32*1024*1024}).split('\0').filter(Boolean)
    return changed.length===0 || changed.some(p=>!(p.startsWith('docs/')&&p.endsWith('.md')))
  }catch{return true}
}
export function mergeCheck(root,c){
  need(sha.test(c.base)&&sha.test(c.head)&&sha.test(c.merge),'SHA candidato non validi')
  need(git(root,'rev-parse','HEAD')===c.merge,'Checkout non corrispondente')
  need(git(root,'show','-s','--format=%P',c.merge)===c.base+' '+c.head,'Genitori del merge non corrispondenti')
}
export function remoteCandidate(root,pr){
  need(prNo.test(pr),'Numero PR non valido')
  const h='refs/pull/'+pr+'/head',m='refs/pull/'+pr+'/merge',b='refs/heads/main'
  const refs=new Map(git(root,'ls-remote','origin',b,h,m).split('\n').map(l=>l.split(/\s+/).reverse()))
  const c={pr,base:refs.get(b),head:refs.get(h),merge:refs.get(m)}
  need([c.base,c.head,c.merge].every(x=>sha.test(x)),'PR non integrabile o riferimenti indisponibili')
  return c
}
export function current(root,c){
  if(!c.pr){need(git(root,'rev-parse','HEAD')===c.merge,'SHA checkout cambiato');return}
  mergeCheck(root,c)
  const now=remoteCandidate(root,c.pr)
  need(['base','head','merge'].every(k=>now[k]===c[k]),'Main o candidato PR cambiato: rivalidare')
}
export function prepare(root,event,manualPR,eventSHA){
  need(sha.test(eventSHA),'SHA evento non valido')
  if(event.pull_request){
    const p=event.pull_request
    need(p.base.ref==='main' && prNo.test(String(event.number)), 'PR non valida')
    // La base del payload può essere storica: vincolare evento e checkout
    // al merge remoto corrente, senza accettare un head o merge diverso.
    need(sha.test(p.base.sha)&&sha.test(p.head.sha),'SHA evento PR non validi')
    const c=remoteCandidate(root,String(event.number))
    need(c.head===p.head.sha && c.merge===eventSHA,'Head o merge evento cambiato: rivalidare')
    current(root,c)
    return {...c,run:scope(root,c.base,c.head)}
  }
  if(manualPR){
    const c=remoteCandidate(root,manualPR)
    // Ref di merge sul repository base; se avanza, la verifica blocca il test.
    git(root,'fetch','--no-tags','origin','refs/pull/'+c.pr+'/merge')
    git(root,'checkout','--detach',c.merge)
    current(root,c)
    return {...c,run:true}
  }
  need(git(root,'rev-parse','HEAD')===eventSHA,'Checkout dispatch non corrispondente')
  return {pr:null,base:null,head:null,merge:eventSHA,run:true}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,file]=process.argv.slice(2)
  if(mode==='prepare'){
    const c=prepare(process.cwd(),JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')),process.env.MANUAL_PR||'',process.env.GITHUB_SHA)
    fs.writeFileSync(file,JSON.stringify(c)+'\n',{flag:'wx'})
    fs.appendFileSync(process.env.GITHUB_OUTPUT,'run_tests='+c.run+'\n')
    console.log('Candidato CI:',JSON.stringify(c))
  }else if(mode==='verify'){
    const c=JSON.parse(fs.readFileSync(file,'utf8'))
    current(process.cwd(),c)
    console.log('Candidato CI verificato:',JSON.stringify(c))
  }else throw Error('Uso: ci-pr-candidate.mjs prepare|verify FILE')
}
