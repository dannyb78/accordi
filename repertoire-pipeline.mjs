// I05.2b: orchestration of the already validated local preparation.
// Only explicit --write may push; origin is fixed and only two refs are allowed.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { prepareRegistry, preparePublication } from './repertoire-publish.mjs'
import { readSupportedManifest as readManifest, verifySupportedSnapshot as verifySnapshot } from './repertoire-v2.ts'

const MAIN = 'refs/heads/main'
const DATA = 'refs/heads/repertoire-data'
const SHA = /^[a-f0-9]{40}$/
const identity = ['-c','user.name=github-actions[bot]','-c','user.email=41898282+github-actions[bot]@users.noreply.github.com']
const inputs = ['repertoire-pipeline.mjs','repertoire-publish.mjs','build-repertoire.mjs','catalog.mjs','collections.mjs','metadata.ts','repertoire.ts','collections.ts','archive-registry.mjs','repertoire-v2.ts','repertoire-legacy.ts','repertoire-model.ts','repertoire-scope.mjs']
function need(ok, message) { if (!ok) throw Error(message) }
function git(cwd, args, options = {}) {
  return execFileSync('git', args, { cwd, stdio: ['pipe','pipe','pipe'], maxBuffer: 32*1024*1024, ...options }).toString().trim()
}
function own(root) {
  need(fs.realpathSync(git(root,['rev-parse','--show-toplevel'])) === fs.realpathSync(root),'Radice Git non valida')
}
function remoteHeads(root) {
  const values = new Map()
  // An absent data branch is not an error, but any transport error is.
  const text = git(root,['ls-remote','--heads','origin',MAIN,DATA])
  if (text) for (const line of text.split('\n')) {
    const [sha,ref] = line.split('\t')
    need(SHA.test(sha) && [MAIN,DATA].includes(ref) && !values.has(ref),'Risposta Git remota non valida')
    values.set(ref,sha)
  }
  need(values.has(MAIN),'Main remoto assente')
  return { main:values.get(MAIN), data:values.get(DATA) ?? null }
}
function sameHeads(a,b) { return a.main === b.main && a.data === b.data }
class HeadChanged extends Error {}
function stable(root, refs) { if (!sameHeads(refs,remoteHeads(root))) throw new HeadChanged('Riferimenti remoti avanzati; ripetere') }
function fetchExact(root, refs) {
  const wanted = [refs.main,...(refs.data ? [refs.data] : [])]
  // Fetch by named, trusted ref; confirm the selected object exists afterward.
  git(root,['fetch','--no-tags','origin',MAIN,...(refs.data ? [DATA] : [])])
  for (const sha of wanted) git(root,['cat-file','-e',sha+'^{commit}'])
}
function worktree(root, dest, sha) { git(root,['worktree','add','--detach',dest,sha]) }
function clean(root) { need(git(root,['status','--porcelain','--untracked-files=all']) === '','Checkout non pulito') }
function readAt(dir, relative) { return fs.readFileSync(path.join(dir,relative)) }
function makeDataCommit(root, temp, parent, stage, revision, operation, observedMain) {
  const env = {...process.env,GIT_INDEX_FILE:path.join(temp,'data.index')}
  const run = (args, opts={}) => git(root,args,{env,...opts})
  run(['read-tree',parent ?? '--empty'])
  const manifest = readManifest(readAt(stage,'manifest.json').toString('utf8'))
  need(manifest.repertoireRevision === revision,'Revisione stage diversa')
  // Only these two regular files enter the new tree. No broad git add.
  for (const name of ['manifest.json',manifest.snapshot.path]) {
    const content = readAt(stage,name)
    const blob = run(['hash-object','-w','--stdin'],{input:content})
    run(['update-index','--add','--cacheinfo','100644,'+blob+','+name])
  }
  const tree = run(['write-tree'])
  const commit = run([...identity,'commit-tree',tree,...(parent ? ['-p',parent] : []),'-m','AC02: repertorio revisione '+revision,'-m','Operation: '+operation+'\nObserved-main: '+observedMain])
  const names = git(root,['diff-tree','--root','--no-commit-id','--name-status','-r',commit]).split('\n').sort()
  need(JSON.stringify(names) === JSON.stringify([(parent?'M':'A')+'\tmanifest.json','A\t'+manifest.snapshot.path].sort()),'Commit dati contiene modifiche inattese')
  return commit
}
function codeMatches(root, appSha, sourceSha) {
  if (!appSha) return
  need(SHA.test(appSha),'SHA applicativo non valido')
  git(root,['merge-base','--is-ancestor',appSha,sourceSha])
  git(root,['diff','--quiet',appSha,sourceSha,'--',...inputs])
}
function rollbackCovered(root, dataSha, appSha) {
  const message = git(root,['show','-s','--format=%B',dataSha])
  if (!message.split('\n').includes('Operation: rollback')) return false
  const lines=message.split('\n').filter(line=>line.startsWith('Observed-main: '))
  const watermark=lines[0]?.slice('Observed-main: '.length)
  need(lines.length===1 && SHA.test(watermark),'Watermark rollback mancante o non valido')
  git(root,['cat-file','-e',watermark+'^{commit}'])
  try { git(root,['merge-base','--is-ancestor',appSha,watermark]);return true }
  catch(error) { if(error.status===1)return false;throw error }
}
// Gate di una sola transizione: prova della release realmente pubblicata,
// selezionata esplicitamente dall'operatore. CLI legge esclusivamente Pages ufficiale.
export function checkSchema2Client(root,main,clientSha,release) {
  need(SHA.test(clientSha) && release?.schemaVersion===1 && release.config?.mode==='official' &&
    release.config.appRevision===clientSha && release.config.version==='v0.8.0' &&
    release.clientSchemaVersion===2 && release.manifest?.schemaVersion===1,
    'Client schema 2 ufficiale non verificato')
  const m=readManifest(JSON.stringify(release.manifest))
  need(release.config.sourceRevision===m.sourceRevision && release.config.snapshotSha256===m.snapshot.sha256,'Manifest fallback client incoerente')
  git(root,['merge-base','--is-ancestor',m.sourceRevision,clientSha])
  git(root,['merge-base','--is-ancestor',clientSha,main])
}
async function liveClient() {
  const r=await fetch('https://dannyb78.github.io/accordi/release.json',{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000)})
  need(r.ok,'Release ufficiale non disponibile')
  return r.json()
}
async function attempt({ root, operation='sync', historicalSha='', write=false, appSha='', automatic=false, beforePush,
  clientSha='', readClient=liveClient } = {}) {
  own(root)
  need(['sync','bootstrap','rollback','activate-schema2'].includes(operation),'Operazione non valida')
  need(operation === 'rollback' ? SHA.test(historicalSha) : historicalSha === '', 'SHA storico non ammesso')
  need(!automatic || (operation==='sync' && SHA.test(appSha)), 'Evento automatico non valido')
  need(operation==='activate-schema2' ? SHA.test(clientSha) : clientSha==='', 'SHA client non ammesso')
  clean(root)
  const refs = remoteHeads(root)
  need(operation === 'bootstrap' ? !refs.data : refs.data, operation === 'bootstrap' ? 'Branch dati già presente' : 'Branch dati assente: bootstrap esplicito richiesto')
  fetchExact(root,refs)
  codeMatches(root,appSha,refs.main)
  if(operation==='activate-schema2')checkSchema2Client(root,refs.main,clientSha,await readClient())
  if (automatic && rollbackCovered(root,refs.data,appSha)) {
    stable(root,refs)
    return {status:'covered-by-rollback',dataSha:refs.data,write:false}
  }
  const temp = fs.mkdtempSync(path.join(os.tmpdir(),'accordi-pipeline-'))
  const source = path.join(temp,'source'), data = path.join(temp,'data'), stage = path.join(temp,'stage')
  const worktrees = []
  let failure
  try {
    let sourceSha = operation === 'rollback' ? historicalSha : refs.main
    if (operation === 'rollback') git(root,['merge-base','--is-ancestor',historicalSha,refs.main])
    worktree(root,source,sourceSha);worktrees.push(source)
    if (refs.data) { worktree(root,data,refs.data);worktrees.push(data) }
    const schema=operation==='activate-schema2'?2:refs.data?readManifest(readAt(data,'manifest.json').toString('utf8')).schemaVersion:1
    if(operation==='activate-schema2')need(readManifest(readAt(data,'manifest.json').toString('utf8')).schemaVersion===1,'Schema 2 già attivo')
    let registered = 0
    if (operation !== 'rollback') {
      const proposed = path.join(temp,'registry.json')
      const registry = prepareRegistry({source,sourceSha,output:proposed,schema})
      registered = registry.added
      if (registered) {
        const paths=registry.paths??['song-ids.json']
        need(paths.length && new Set(paths).size===paths.length && paths.every(n=>n==='song-ids.json' || /^songs\/.+\/song-ids\.json$/.test(n)),'Percorsi registri non validi')
        for(const name of paths)fs.copyFileSync(registry.paths?path.join(proposed,name):proposed,path.join(source,name))
        // Git -z evita quoting e ambiguità con spazi e Unicode.
        const changed=git(source,['diff','--name-only','-z']).split('\0').filter(Boolean).sort()
        need(JSON.stringify(changed)===JSON.stringify([...paths].sort()) && !git(source,['ls-files','--others','--exclude-standard']),'Modifica inattesa durante registrazione')
        git(source,['add','--',...paths])
        git(source,[...identity,'commit','-m','AC01: registra nuovi UUID repertorio (#57)'])
        const registeredSha = git(source,['rev-parse','HEAD'])
        need(git(source,['rev-parse','HEAD^'])===sourceSha &&
          JSON.stringify(git(source,['diff-tree','--no-commit-id','--name-only','-r','-z','HEAD']).split('\0').filter(Boolean).sort())===JSON.stringify([...paths].sort()),'Commit UUID non valido')
        sourceSha = registeredSha
      }
    }
    const prepared = await preparePublication({
      source,sourceSha,mainSha:operation === 'rollback' ? refs.main : sourceSha,
      data:refs.data ? data : null,dataSha:refs.data,output:stage,rollback:operation === 'rollback',activateSchema2:operation==='activate-schema2'
    })
    if (prepared.status === 'unchanged') {
      need(!registered,'Registrazione senza aggiornamento repertorio')
      stable(root,refs)
      return {...prepared,registered,write:false}
    }
    const manifest = readManifest(readAt(stage,'manifest.json').toString('utf8'))
    await verifySnapshot(readAt(stage,manifest.snapshot.path),manifest)
    const commit = makeDataCommit(root,temp,refs.data,stage,prepared.revision,operation,refs.main)
    // If UUID registration was necessary, main and data are pushed together.
    // No push when dry run; both commits exist locally only.
    if (!write) return {...prepared,status:'validated',registered,commit,write:false}
    if (beforePush) await beforePush({refs,sourceSha,commit})
    if(operation==='activate-schema2')checkSchema2Client(root,refs.main,clientSha,await readClient())
    stable(root,refs)
    const refspecs = [...(registered ? [sourceSha+':'+MAIN] : []),commit+':'+DATA]
    git(root,['push','--atomic','--no-follow-tags','origin',...refspecs])
    // No success claim until real refs are checked; a subsequent advance is reported.
    const observed = remoteHeads(root)
    need(observed.data === commit && (!registered || observed.main === sourceSha),'Riferimenti avanzati dopo push; verificare stato remoto')
    return {...prepared,status:'published',registered,commit,write:true}
  } catch (error) { failure = error; throw error }
  finally {
    const errors=[]
    for (const dir of worktrees.reverse()) {
      try { git(root,['worktree','remove','--force',dir]) } catch(e) {errors.push(e)}
    }
    if (!errors.length) fs.rmSync(temp,{recursive:true,force:true})
    else {
      console.error('Cleanup pipeline incompleto; directory conservata: '+temp)
      if (!failure) throw new AggregateError(errors,'Cleanup pipeline incompleto')
    }
  }
}

// Retry only a known pre-push change, and only for an ordinary sync.
// An ambiguous transport/push error or explicit historical operation is not retried.
export async function runPipeline(options = {}) {
  for (let n=1; ; n++) {
    try { return await attempt(options) }
    catch (error) {
      if (!(error instanceof HeadChanged) || (options.operation ?? 'sync') !== 'sync' || n>=3) throw error
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const [operation,historicalSha='',mode='--dry-run',appSha='',trigger='--manual',clientSha='']=process.argv.slice(2)
  need(['--dry-run','--write'].includes(mode) && ['--auto','--manual'].includes(trigger) && process.argv.length <= 8,'Uso: sync|bootstrap|rollback|activate-schema2 SHA_STORICO --dry-run|--write APP_SHA --auto|--manual [CLIENT_SHA]')
  console.log(JSON.stringify(await runPipeline({root:process.cwd(),operation,historicalSha,write:mode==='--write',appSha,automatic:trigger==='--auto',clientSha})))
}
