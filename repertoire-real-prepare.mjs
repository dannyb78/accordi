// I02.7: private local preparation only. No GitHub operation, network or app build.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {createHash,randomUUID} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {gzipSync} from 'node:zlib'
import {performance} from 'node:perf_hooks'
import {loadCollections} from './collections.mjs'
import {verifySnapshot} from './repertoire.ts'

const repo = import.meta.dirname
const input = path.resolve(process.argv[2] || path.join(repo,'../accordi-repertorio-test'))
assert.equal(process.argv.length <= 3,true,'Usage: node repertoire-real-prepare.mjs [local test archive]')
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex')
const read = file => fs.readFileSync(file)
const json = file => JSON.parse(read(file).toString('utf8'))
const write = (file,data) => fs.writeFileSync(file,JSON.stringify(data,null,2))
const gitRead = (...args) => execFileSync('git',args,{cwd:repo,encoding:'utf8'}).trim()
assert.equal(gitRead('status','--porcelain'),'','Working tree must be clean')
const candidate = gitRead('rev-parse','HEAD')
const officialConfig = json(path.join(repo,'collections.json'))
assert.equal(officialConfig.length,1)
assert.equal(officialConfig[0].root,'.')
const registryPath = path.join(repo,'song-ids.json')
const registryBytes = read(registryPath)
const scoutRoot = path.join(input,'Canzoniere Reparto Maestrale')
const specs = [
  {root:'palazzaccio',label:officialConfig[0].label,collectionId:officialConfig[0].collectionId,from:path.join(repo,'songs')},
  ...[['scout','Canti Scout','01_CANTI_SCOUT'],['liturgici','Canti liturgici','02_CANTI_LITURGICI'],
      ['vari','Canti vari','03_CANTI_VARI']].map(([root,label,folder])=>({root,label,collectionId:randomUUID(),from:path.join(scoutRoot,folder)}))
]
const decoder = new TextDecoder('utf-8',{fatal:true})
function scan(root) {
  assert.ok(fs.lstatSync(root).isDirectory(),'Expected directory: '+root)
  const files = new Map()
  for (const entry of fs.readdirSync(root,{recursive:true,withFileTypes:true})) {
    const file = path.join(entry.parentPath,entry.name)
    assert.ok(!entry.isSymbolicLink(),'Unexpected link in source archive')
    if (entry.isDirectory() || !/\.crd$/i.test(entry.name)) continue
    assert.ok(entry.isFile(),'Unexpected non-file CRD')
    const bytes=read(file)
    decoder.decode(bytes)
    files.set(path.relative(root,file).split(path.sep).join('/'),bytes)
  }
  return files
}
const original = specs.map(s=>scan(s.from))
assert.ok(original.every(m=>m.size>0),'Empty source collection; preparation stopped')
const officialRows = JSON.parse(registryBytes.toString('utf8'))
assert.deepEqual(new Set(officialRows.filter(([,p])=>p!==null).map(([,p])=>p)),
  new Set([...original[0].keys()].map(p=>'songs/'+p)),'Official UUID registry does not match official files')
const tempBase=fs.realpathSync(os.tmpdir())
for(const protectedRoot of [fs.realpathSync(repo),fs.realpathSync(input)]) {
  const relative=path.relative(protectedRoot,tempBase)
  assert.ok(relative==='..'||relative.startsWith('..'+path.sep)||path.isAbsolute(relative),
    'Temporary directory must be outside original archives')
}
const root = fs.mkdtempSync(path.join(tempBase,'accordi-i027-'))
const source=path.join(root,'source')
fs.mkdirSync(source)
console.log('PRIVATE_LOCAL_ROOT='+root)
try {
  for (let i=0;i<specs.length;i++) {
    const spec=specs[i], dir=path.join(source,spec.root)
    fs.mkdirSync(path.join(dir,'songs'),{recursive:true})
    for (const [rel,bytes] of original[i]) {
      const file=path.join(dir,'songs',rel)
      fs.mkdirSync(path.dirname(file),{recursive:true})
      fs.writeFileSync(file,bytes,{flag:'wx'})
      assert.equal(sha256(read(file)),sha256(bytes),'Copy mismatch')
    }
    fs.writeFileSync(path.join(dir,'song-ids.json'),i===0?registryBytes:'[]')
  }
  write(path.join(source,'collections.json'),specs.map(({root,label,collectionId})=>({root,label,collectionId})))
  loadCollections(source) // writes missing UUIDs only in the private copy
  const baseline=loadCollections(source,{readOnly:true})
  const initialIds=baseline.map(c=>new Map(c.catalog.map(s=>[s.path,s.id])))
  assert.ok(read(path.join(source,'palazzaccio','song-ids.json')).equals(registryBytes))
  console.log('Collections:',baseline.map((c,i)=>({label:c.label,songs:c.catalog.length,
    crdBytes:[...original[i].values()].reduce((sum,b)=>sum+b.length,0)})))
  // Actual Git source SHAs, but from a private repository with no remotes or hooks.
  const emptyConfig=path.join(root,'empty-git-config')
  fs.writeFileSync(emptyConfig,'')
  const env=Object.fromEntries(Object.entries(process.env).filter(([k])=>!/^GIT_/i.test(k)))
  Object.assign(env,{GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:emptyConfig})
  const git=(...args)=>execFileSync('git',args,{cwd:source,env,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim()
  git('init','--template=','--object-format=sha1')
  git('config','core.autocrlf','false')
  git('config','core.attributesFile',emptyConfig)
  assert.equal(git('remote'), '')
  const controlId=randomUUID()
  const controlRegistry=path.join(source,'scout','song-ids.json')
  let controlPath='songs/__i027_control__/probe.crd'
  function controlFile(p) {return path.join(source,'scout',p)}
  function setControl(p) {
    const rows=json(controlRegistry).filter(([id])=>id!==controlId)
    rows.push([controlId,p])
    write(controlRegistry,rows)
  }
  function newControl(p,raw) {
    fs.mkdirSync(path.dirname(controlFile(p)),{recursive:true})
    fs.writeFileSync(controlFile(p),raw,{flag:'wx'})
  }
  const metrics=[]
  for(let revision=1;revision<=5;revision++) {
    if(revision===2) {
      newControl(controlPath,'{title: Controllo I02.7}\n[C]Prova locale\n')
      setControl(controlPath)
    }
    if(revision===3) {
      fs.appendFileSync(controlFile(controlPath),'[G]Seconda riga di prova\n')
      const next='songs/__i027_control__/probe-renamed.crd'
      assert.ok(!fs.existsSync(controlFile(next)))
      fs.renameSync(controlFile(controlPath),controlFile(next))
      controlPath=next
      setControl(controlPath)
    }
    if(revision===4) {
      const next='songs/__i027_control__/nested/probe-renamed.crd'
      fs.mkdirSync(path.dirname(controlFile(next)),{recursive:true})
      assert.ok(!fs.existsSync(controlFile(next)))
      fs.renameSync(controlFile(controlPath),controlFile(next))
      controlPath=next
      setControl(controlPath)
    }
    if(revision===5) {
      fs.unlinkSync(controlFile(controlPath))
      setControl(null)
    }
    git('add','--all')
    git('-c','user.name=I02.7 private fixture','-c','user.email=i027@localhost','commit','--no-gpg-sign','-m','Local fixture revision '+revision)
    const sourceSha=git('rev-parse','HEAD')
    const destination=path.join(root,'revision-'+revision)
    const start=performance.now()
    execFileSync(process.execPath,[path.join(repo,'build-repertoire.mjs'),source,String(revision),sourceSha,destination],{stdio:['ignore','pipe','pipe']})
    const generationMs=performance.now()-start
    const manifest=json(path.join(destination,'manifest.json'))
    const bytes=read(path.join(destination,manifest.snapshot.path))
    const timings=[]
    let snap
    for(let n=0;n<5;n++) {
      const t=performance.now()
      snap=await verifySnapshot(bytes,manifest)
      timings.push(performance.now()-t)
    }
    assert.equal(snap.sourceRevision,sourceSha)
    assert.equal(snap.repertoireRevision,revision)
    assert.equal(snap.collections.length,4)
    for(let i=0;i<specs.length;i++) {
      const c=snap.collections[i]
      assert.equal(c.collectionId,specs[i].collectionId)
      assert.equal(c.catalog.length,original[i].size+(i===1&&revision>=2&&revision<=4?1:0))
      const byPath=new Map(c.catalog.map(s=>[s.path,s]))
      for(const [rel,raw] of original[i]) {
        const p='songs/'+rel
        assert.equal(byPath.get(p)?.id,initialIds[i].get(p),'Original UUID changed')
        assert.ok(c.sources[p]===decoder.decode(raw),'Original source changed')
      }
    }
    const testSong=snap.collections[1].catalog.find(s=>s.id===controlId)
    if(revision>=2&&revision<=4) assert.equal(testSong?.path,controlPath)
    else assert.equal(testSong,undefined)
    const controlRow=json(controlRegistry).find(([id])=>id===controlId)
    if(revision===5) assert.deepEqual(controlRow,[controlId,null])
    if(revision===1) {
      const repeat=path.join(root,'repeat')
      execFileSync(process.execPath,[path.join(repo,'build-repertoire.mjs'),source,'1',sourceSha,repeat],{stdio:['ignore','pipe','pipe']})
      assert.ok(read(path.join(repeat,'manifest.json')).equals(read(path.join(destination,'manifest.json'))))
      assert.ok(read(path.join(repeat,manifest.snapshot.path)).equals(bytes))
      fs.rmSync(repeat,{recursive:true})
    }
    const metric={revision,sourceSha,songs:snap.collections.reduce((n,c)=>n+c.catalog.length,0),
      snapshotBytes:bytes.length,gzipBytes:gzipSync(bytes).length,
      generationMs:+generationMs.toFixed(1),validationMs:timings.map(t=>+t.toFixed(2))}
    metrics.push(metric)
    console.log(JSON.stringify(metric))
  }
  for(let i=0;i<specs.length;i++) {
    const after=scan(specs[i].from)
    assert.equal(after.size,original[i].size,'Source count changed')
    for(const [p,bytes] of original[i]) assert.ok(after.get(p)?.equals(bytes),'Original file changed')
  }
  assert.ok(read(registryPath).equals(registryBytes),'Official registry changed')
  assert.equal(gitRead('status','--porcelain'),'','Official working tree changed')
  assert.equal(git('remote'),'')
  write(path.join(root,'report.json'),{candidate,metrics,realSongs:original.reduce((n,m)=>n+m.size,0),controlId,
    controlCollectionId:specs[1].collectionId})
  console.log('I02.7a OK: five local snapshots, reproducibility, original UUIDs and bytes preserved; no remotes')
} catch(error) {
  console.error('Preparation stopped. Private files remain in:',root)
  throw error
}
