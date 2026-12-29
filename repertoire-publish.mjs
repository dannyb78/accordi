// I05.2 — preparazione locale: nessun comando Git di scrittura/remoto.
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import * as generators from './collections.mjs'
import { readScope, assertScope, officialCollection as official } from './repertoire-scope.mjs'
import { normalizeRepertoire } from './repertoire-model.ts'
import { validateArchiveRegistries } from './archive-registry.mjs'
import { encodeRepertoireV2, readSupportedManifest, verifySupportedSnapshot } from './repertoire-v2.ts'
import { validateSnapshot } from './repertoire.ts'

const hex = /^[0-9a-f]{40}$/
const decode = b => new TextDecoder('utf-8', { fatal: true }).decode(b)
const git = (cwd, ...args) => execFileSync('git', args, { cwd, maxBuffer: 32 * 1024 * 1024 })
function need(ok, message) { if (!ok) throw Error(message) }
function sha(s) { need(typeof s === 'string' && hex.test(s), 'SHA Git non valido'); return s }
function rootOf(dir) {
  const root = fs.realpathSync(dir)
  need(fs.realpathSync(decode(git(root, 'rev-parse', '--show-toplevel')).trim()) === root, 'Radice checkout non valida')
  return root
}
function ancestor(root, old, current) {
  git(root, 'merge-base', '--is-ancestor', sha(old), sha(current))
}
function head(root, expected) {
  need(decode(git(root, 'rev-parse', 'HEAD')).trim() === sha(expected), 'HEAD diverso dallo SHA selezionato')
}
function file(root, name) {
  let p = root
  for (const [i, part] of name.split('/').entries()) {
    need(part && part !== '.' && part !== '..' && !part.includes('\\'), 'Percorso non valido')
    p = path.join(p, part)
    const stat = fs.lstatSync(p)
    need(!stat.isSymbolicLink() && (i === name.split('/').length - 1 ? stat.isFile() : stat.isDirectory()), 'File non regolare: ' + name)
  }
  return fs.readFileSync(p)
}
function tree(root, expected, paths = []) {
  head(root, expected)
  const rows = decode(git(root, 'ls-tree', '-r', '-z', expected, '--', ...paths)).split('\0').filter(Boolean)
  const result = new Map()
  for (const row of rows) {
    const m = /^(100644|100755) blob ([0-9a-f]{40})\t([^\0]+)$/.exec(row)
    need(m, 'Elemento Git non regolare')
    const bytes = file(root, m[3])
    const blob = createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex')
    need(blob === m[2], 'Byte checkout diversi dal commit: ' + m[3])
    result.set(m[3], bytes)
  }
  // Anche file ignorati non possono entrare nei dati generati.
  for (const ignored of [false, true]) {
    const args = ['ls-files', '-z', '--others', '--exclude-standard', ...(ignored ? ['--ignored'] : []), '--', ...paths]
    need(!git(root, ...args).length, 'File non tracciati o ignorati negli input')
  }
  head(root, expected)
  return result
}
function scopeAt(root, mainSha) {
  const entry=decode(git(root,'ls-tree',sha(mainSha),'--','repertoire-scope.json')).trim()
  if (!entry) return {ids:[official],explicit:false}
  const m=/^100644 blob ([0-9a-f]{40})\trepertoire-scope\.json$/.exec(entry)
  need(m,'Scope Git non regolare')
  return {ids:readScope(decode(git(root,'cat-file','blob',m[1]))),explicit:true}
}
function sourceTree(source, sourceSha, mainSha=sourceSha, schema=1, rollback=false) {
  const root = rootOf(source)
  const scope=scopeAt(root,mainSha)
  const metadata=tree(root,sourceSha,['collections.json','packages.json'])
  need(metadata.has('collections.json'),'Input sorgente incompleti')
  const config=JSON.parse(decode(metadata.get('collections.json')))
  const hierarchical=metadata.has('packages.json')
  const allowed=schema===1?[official]:scope.ids
  if (!hierarchical) {
    // Solo sorgenti storiche legacy; non interpretare una gerarchia incompleta.
    need(Array.isArray(config) && config.length===1 && config[0]?.root==='.' &&
      config[0]?.collectionId===official && !Object.hasOwn(config[0],'packageId') && !Object.hasOwn(config[0],'status'),
      'Raccolta non autorizzata')
    need(schema===1 || rollback,'Attivazione schema 2 richiede la gerarchia P01')
    const files=tree(root,sourceSha,['collections.json','song-ids.json','songs'])
    need(files.has('song-ids.json'),'Input sorgente incompleti')
    for (const name of files.keys()) need(name==='collections.json' || name==='song-ids.json' || /^songs\/.+\.crd$/i.test(name),'File sorgente non ammesso')
    return {root,files,registries:['song-ids.json'],hierarchical:false,allowed}
  }
  need(scope.explicit,'Scope gerarchico esplicito mancante')
  const packages=JSON.parse(decode(metadata.get('packages.json')))
  // Validazione completa dei registri P01, senza scansione delle raccolte escluse.
  need(typeof generators.loadHierarchicalCollections==='function','Generatore P01 mancante')
  validateArchiveRegistries(packages,config)
  const roots=[]
  for(const c of config) {
    need(typeof c.root==='string' && c.root.startsWith('songs/') &&
      c.root.split('/').every(p=>p && p!=='.' && p!=='..' && !/[\\:*?\x00-\x1f]/.test(p)), 'Radice sorgente non valida')
    const normalized=c.root.toLowerCase()
    need(!roots.some(r=>r===normalized || r.startsWith(normalized+'/') || normalized.startsWith(r+'/')),'Radici sovrapposte')
    roots.push(normalized)
  }
  const selected=config.filter(c=>c.status==='active' && allowed.includes(c.collectionId))
  need(selected.length>0 && (rollback || selected.length===allowed.length),'Raccolta autorizzata mancante o ritirata')
  const used=new Set(selected.map(c=>c.packageId))
  const files=new Map([
    ['packages.json',Buffer.from(JSON.stringify({version:1,packages:packages.packages.filter(p=>used.has(p.packageId))}))],
    ['collections.json',Buffer.from(JSON.stringify(selected))]
  ])
  const registries=[]
  for(const c of selected) {
    const registry=c.root+'/song-ids.json';registries.push(registry)
    const inputs=tree(root,sourceSha,[c.root])
    need(inputs.has(registry),'Registro raccolta mancante')
    for(const [name,bytes] of inputs) {
      need(name===registry || (name.startsWith(c.root+'/') && /\.crd$/i.test(name)),'File sorgente non ammesso')
      files.set(name,bytes)
    }
  }
  return {root,files,registries,hierarchical:true,allowed}
}
function outside(output, roots) {
  const out = path.resolve(output)
  const parent = fs.realpathSync(path.dirname(out))
  const target = path.join(parent, path.basename(out))
  for (const root of roots) {
    const rel = path.relative(root, target)
    need(rel.startsWith('..' + path.sep) || path.isAbsolute(rel) || rel === '..', 'Destinazione interna al checkout')
  }
  need(!fs.existsSync(target), 'Destinazione già esistente')
  return target
}
function copySource(files, dir) {
  fs.mkdirSync(path.join(dir, 'songs'))
  for (const [name, bytes] of files) {
    const dest = path.join(dir, name)
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.writeFileSync(dest, bytes, { flag: 'wx' })
  }
}
function withSource(files, parent, fn) {
  const tmp = fs.mkdtempSync(path.join(parent, '.repertoire-input-'))
  try { copySource(files, tmp); return fn(tmp) }
  finally { fs.rmSync(tmp, { recursive: true, force: true }) }
}
export function prepareRegistry({ source, sourceSha, output, schema=1 }) {
  const {root,files,registries,hierarchical,allowed}=sourceTree(source,sourceSha,sourceSha,schema)
  const target=outside(output,[root])
  const next=withSource(files,path.dirname(target),tmp=>{
    const model=hierarchical ? generators.loadHierarchicalCollections(tmp) : {collections:generators.loadCollections(tmp)}
    const collections=model.collections.map(({packageId,...c})=>c)
    const snapshot={schemaVersion:1,repertoireRevision:1,sourceRevision:sourceSha,collections}
    validateSnapshot(snapshot)
    if(schema===1)assertScope(snapshot,allowed)
    if(hierarchical)assertScope({schemaVersion:2,collections:model.collections},allowed)
    const changes=[]
    for(const name of registries) {
      const before=JSON.parse(decode(files.get(name))), bytes=file(tmp,name),after=JSON.parse(decode(bytes))
      need(after.length>=before.length && JSON.stringify(after.slice(0,before.length))===JSON.stringify(before),'Registro esistente modificato')
      if(after.length>before.length) changes.push({name,bytes,added:after.length-before.length})
    }
    return changes
  })
  const added=next.reduce((n,r)=>n+r.added,0)
  if(!added)return {status:'unchanged',added:0,sourceSha}
  if(!hierarchical)fs.writeFileSync(target,next[0].bytes,{flag:'wx'})
  else for(const change of next) {
    const dest=path.join(target,change.name)
    fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,change.bytes,{flag:'wx'})
  }
  return {status:'prepared',added,sourceSha,...(hierarchical?{paths:next.map(c=>c.name)}:{})}
}
async function currentData(data, dataSha, allowed) {
  const root = rootOf(data)
  const files = tree(root, dataSha)
  need(files.has('manifest.json'), 'Manifest dati mancante')
  const manifest = readSupportedManifest(decode(files.get('manifest.json')))
  need(files.size === manifest.repertoireRevision + 1, 'Storico snapshot incompleto o estraneo')
  for (const name of files.keys()) {
    if (name === 'manifest.json') continue
    const m = /^snapshots\/([1-9][0-9]*)\/repertoire\.json$/.exec(name)
    need(m && Number.isSafeInteger(Number(m[1])) && Number(m[1]) <= manifest.repertoireRevision, 'Percorso storico non ammesso')
  }
  const bytes = files.get(manifest.snapshot.path)
  need(bytes, 'Snapshot corrente mancante')
  const snapshot = await verifySupportedSnapshot(bytes, manifest)
  assertScope(snapshot,allowed)
  return { root, manifest, snapshot }
}
export async function preparePublication({source,sourceSha,mainSha,data,dataSha,output,rollback=false,activateSchema2=false}) {
  const root=rootOf(source)
  head(root,sourceSha);sha(mainSha)
  if(rollback)need(data&&dataSha,'Rollback senza storico')
  else need(sourceSha===mainSha,'Sorgente obsoleta rispetto alla selezione main')
  ancestor(root,sourceSha,mainSha)
  need(Boolean(data)===Boolean(dataSha),'Selezione dati incompleta')
  const scope=scopeAt(root,mainSha)
  const current=data?await currentData(data,dataSha,scope.ids):null
  need(!activateSchema2 || (!rollback && current?.manifest.schemaVersion===1),'Attivazione schema 2 non ammessa')
  if(current)ancestor(root,current.manifest.sourceRevision,mainSha)
  const schema=activateSchema2?2:(current?.manifest.schemaVersion??1)
  const {files,hierarchical,allowed}=sourceTree(source,sourceSha,mainSha,schema,rollback)
  const target=outside(output,[root,...(current?[current.root]:[])])
  const model=withSource(files,path.dirname(target),tmp=>{
    if(hierarchical)return generators.loadHierarchicalCollections(tmp,{readOnly:true})
    const collections=generators.loadCollections(tmp,{readOnly:true})
    return normalizeRepertoire({schemaVersion:1,repertoireRevision:1,sourceRevision:sourceSha,collections})
  })
  assertScope({schemaVersion:2,collections:model.collections},allowed)
  const collections=schema===1?model.collections.map(({packageId,...c})=>c):model.collections
  const unchanged=current && current.manifest.schemaVersion===schema &&
    JSON.stringify(collections)===JSON.stringify(current.snapshot.collections) &&
    (schema===1 || JSON.stringify(model.packages)===JSON.stringify(current.snapshot.packages))
  if(unchanged&&!rollback&&!activateSchema2)
    return {status:'unchanged',revision:current.manifest.repertoireRevision,dataSha,sourceSha}
  const revision=(current?.manifest.repertoireRevision??0)+1
  need(Number.isSafeInteger(revision),'Revisioni esaurite')
  if(schema===1) {
    // Stesso generatore I02, anche per la proiezione Palazzaccio gerarchica.
    withSource(files,path.dirname(target),tmp=>{
      execFileSync(process.execPath,[fileURLToPath(new URL('./build-repertoire.mjs',import.meta.url)),tmp,String(revision),sourceSha,target],{stdio:'pipe'})
    })
  } else {
    const snapshot={schemaVersion:2,repertoireRevision:revision,sourceRevision:sourceSha,packages:model.packages,collections}
    assertScope(snapshot,allowed)
    const {manifest,bytes}=await encodeRepertoireV2(snapshot,revision-1,collections.map(c=>c.collectionId))
    fs.mkdirSync(target);fs.mkdirSync(path.dirname(path.join(target,manifest.snapshot.path)),{recursive:true})
    fs.writeFileSync(path.join(target,manifest.snapshot.path),bytes,{flag:'wx'})
    fs.writeFileSync(path.join(target,'manifest.json'),JSON.stringify(manifest),{flag:'wx'})
  }
  const manifest=readSupportedManifest(decode(file(target,'manifest.json')))
  const snapshot=await verifySupportedSnapshot(file(target,manifest.snapshot.path),manifest)
  assertScope(snapshot,allowed)
  need(manifest.sourceRevision===sourceSha && manifest.repertoireRevision===revision && manifest.schemaVersion===schema,'Generazione non coerente')
  return {status:'prepared',revision,dataSha:dataSha??null,sourceSha,sha256:manifest.snapshot.sha256}
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [mode, source, sourceSha, ...rest] = process.argv.slice(2)
  let result
  if (mode === 'registry' && rest.length === 1)
    result = prepareRegistry({ source, sourceSha, output: rest[0] })
  else if (['prepare', 'rollback'].includes(mode) && rest.length === 4) {
    const [mainSha, data, dataSha, output] = rest
    result = await preparePublication({ source, sourceSha, mainSha, data: data === '-' ? null : data, dataSha: dataSha === '-' ? null : dataSha, output, rollback: mode === 'rollback' })
  } else throw Error('Uso: registry SOURCE SOURCE_SHA OUTPUT oppure prepare|rollback SOURCE SOURCE_SHA MAIN_SHA DATA|- DATA_SHA|- OUTPUT')
  console.log(JSON.stringify(result))
}
