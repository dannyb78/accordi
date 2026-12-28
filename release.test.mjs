import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { readReleaseInput,sha256 } from './release-input.mjs'
import { buildRelease } from './build-release.mjs'

import {fixture} from './release-fixture.mjs'
function change(root, edits) {
  const name=path.join(root,'release-config.json'), c=JSON.parse(fs.readFileSync(name,'utf8'))
  fs.writeFileSync(name,JSON.stringify({...c,...edits}))
}
function withFixture(fn,mode,id) { return async()=>{const tmp=fs.mkdtempSync(path.join(process.cwd(),'.pk-'))
  try{fixture(tmp,mode,id);await fn(tmp)}finally{fs.rmSync(tmp,{recursive:true,force:true})}} }

test('PK input validated, fixture with no live writes',withFixture(async root=>{
  const {input,config}=await readReleaseInput(root)
  assert.equal(config.mode,'fixture');assert.equal(input.persistentRepertoire,true)
  assert.equal(input.playlistAdmin,false);assert.equal(input.liveSharedData,false)
}))
test('PK official accepts authorized collection only, live data enabled',withFixture(async root=>{
  const {config,input}=await readReleaseInput(root);assert.equal(config.mode,'official')
  assert.equal(input.liveSharedData,true);assert.equal(input.playlistAdmin,true)
},'official'))
test('PK rejects unapproved collection',withFixture(async root=>{
  await assert.rejects(readReleaseInput(root),/Raccolta non ammessa/)
},'official','12345678-0000-0000-0000-000000000002'))
for(const [name,edits,match] of [
  ['unapproved digest',{snapshotSha256:'c'.repeat(64)},/Snapshot diverso/],
  ['unapproved data SHA',{sourceRevision:'c'.repeat(40)},/Snapshot diverso/],
  ['external fixture URL',{repertoireBaseUrl:'https://example.com/data/'},/URL repertorio/],
  ['credentials',{repertoireBaseUrl:'http://user:pass@127.0.0.1/data/'},/URL repertorio/],
  ['unfixed date',{builtAt:'today'},/Data build/],
  ['extra secret',{token:'private'},/Configurazione/]
]) test('PK rejects '+name,withFixture(async root=>{change(root,edits);await assert.rejects(readReleaseInput(root),match)}))
test('PK rejects corrupt snapshot',withFixture(async root=>{
  const name=path.join(root,'snapshots/1/repertoire.json')
  const data=fs.readFileSync(name);data[data.length-2]^=1;fs.writeFileSync(name,data)
  await assert.rejects(readReleaseInput(root),/SHA-256/)
}))
test('PK rejects changed shared data',withFixture(async root=>{
  fs.appendFileSync(path.join(root,'playlists.json'),' ')
  await assert.rejects(readReleaseInput(root),/Dati condivisi diversi/)
}))
test('PK rejects symlink input',withFixture(async root=>{
  const name=path.join(root,'playlists.json')
  fs.renameSync(name,name+'.bak')
  if(process.platform==='win32') {
    // Anche su Windows il collegamento hardlink deve essere respinto.
    fs.linkSync(name+'.bak',name)
  } else fs.symlinkSync(name+'.bak',name)
  await assert.rejects(readReleaseInput(root),/Input non regolare/)
}))
test('PK two deterministic web builds and different rollback worker',withFixture(async root=>{
  const before=fs.readFileSync(path.join(root,'snapshots/1/repertoire.json'))
  const a=path.join(root,'a'),b=path.join(root,'b'),r=path.join(root,'rollback')
  await buildRelease(root,a);await buildRelease(root,b)
  const tree=dir=>new Map(fs.readdirSync(dir,{recursive:true}).map(n=>n.replaceAll('\\','/')).filter(n=>fs.statSync(path.join(dir,n)).isFile()).sort().map(n=>[n,sha256(fs.readFileSync(path.join(dir,n)))]))
  assert.deepEqual(tree(a),tree(b))
  assert.equal(JSON.parse(fs.readFileSync(path.join(a,'web/manifest.webmanifest'))).short_name,'Accordi Test I03')
  assert.equal(tree(path.join(a,'web')).size,8)
  const html=fs.readFileSync(path.join(a,'web/index.html'),'utf8')
  assert.match(html,/href="\.\/avvisi\.txt"/);assert.match(html,/href="\.\/sorgenti\.zip"/)
  const worker=fs.readFileSync(path.join(a,'web/sw.js'),'utf8')
  assert.equal(Object.keys(JSON.parse(worker.split('\n')[0].replace('const integrity = ',''))).length,7)
  const jsPath=dir=>'assets/'+fs.readdirSync(path.join(dir,'web/assets')).find(n=>n.endsWith('.js'))
  const js=fs.readFileSync(path.join(a,'web',jsPath(a)),'utf8')
  assert.ok(js.includes('0.0-test'));assert.ok(js.includes('PK-test-1'))
  assert.ok(js.includes('http://127.0.0.1:8765/repertoire/'))
  assert.ok(js.includes('Controllo PK'))
  await assert.rejects(buildRelease(root,a),/Destinazione già esistente/)
  change(root,{buildId:'PK-rollback'})
  await buildRelease(root,r)
  assert.notEqual(tree(path.join(a,'web')).get('sw.js'),tree(path.join(r,'web')).get('sw.js'))
  // L'identificativo è ora incorporato nella JS offline: al rollback cambiano JS, index e worker.
  // Il contenuto applicativo restante e tutte le altre risorse devono rimanere identici.
  assert.notEqual(jsPath(a),jsPath(r))
  const rollbackJs=fs.readFileSync(path.join(r,'web',jsPath(r)),'utf8')
  assert.equal(rollbackJs,js.replaceAll('PK-test-1','PK-rollback'))
  assert.equal(fs.readFileSync(path.join(r,'web/index.html'),'utf8'),html.replaceAll(jsPath(a),jsPath(r)))
  for(const [n,h] of tree(path.join(a,'web'))) if(!['sw.js','index.html',jsPath(a)].includes(n)) assert.equal(tree(path.join(r,'web')).get(n),h)
  assert.deepEqual(fs.readFileSync(path.join(root,'snapshots/1/repertoire.json')),before)
}))
