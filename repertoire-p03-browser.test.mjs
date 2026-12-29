// Real IndexedDB and separate windows, isolated synthetic origin/contexts.
// No official CRD, real user storage, network access or publication.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
import {chromium} from 'playwright-core'
import {legacy,version2,encoded,fixtureMapping} from './repertoire-p02-fixtures.mjs'
const modules = ['repertoire.ts','collections.ts','repertoire-store.ts','repertoire-v2.ts',
  'repertoire-legacy.ts','repertoire-model.ts','repertoire-loader-v2.ts','repertoire-store-v2.ts',
  'repertoire-sync.ts','repertoire-session.ts','repertoire-session-v2.ts']
const scripts = Object.fromEntries(modules.map(p=>['/'+p,stripTypeScriptTypes(readFileSync(p,'utf8'))]))
const origin='http://localhost:8765'
const payload=s=>{const f=encoded(s);return {manifest:f.manifest,bytes:[...f.bytes]}}
const fixtures={a:payload(legacy(4,false)),b:payload(legacy(5,false)),c:payload(legacy(6,false)),
  d:payload(version2(7)),e:payload(version2(8)),unknown:payload(legacy(9))}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',headless:true})
const watchdog=setTimeout(()=>{console.error('P03 browser Timeout');process.exit(1)},60000)
async function setup(context) {
  const page=await context.newPage()
  await page.route(origin+'/**',route=>{
    const path=new URL(route.request().url()).pathname
    return route.fulfill(scripts[path]!==undefined?{contentType:'text/javascript',body:scripts[path]}:{contentType:'text/html',body:'<!doctype html>'})
  })
  await page.goto(origin)
  await page.evaluate(async({fixtures,mapping})=>{
    const l=await import('/repertoire-store.ts'), g=await import('/repertoire-store-v2.ts'), s=await import('/repertoire-session-v2.ts')
    const f=Object.fromEntries(Object.entries(fixtures).map(([k,v])=>[k,{...v,bytes:new Uint8Array(v.bytes),
      id:{revision:v.manifest.repertoireRevision,sha256:v.manifest.snapshot.sha256}}]))
    const v2=g.packageRepertoireStore
    const stage=(store,db,x)=>store.stageRepertoireSnapshot(db,x.manifest,x.bytes)
    const activate=(store,db,x,guard)=>store.activateRepertoireSnapshot(db,x.id,guard)
    const rollback=(store,db,x)=>store.rollbackRepertoireSnapshot(db,x.id)
    const put=(db,store,key,value)=>new Promise((resolve,reject)=>{
      const tx=db.transaction(store,'readwrite');tx.objectStore(store).put(value,key)
      tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)
    })
    const seed=async()=>{const db=await l.openRepertoireDB();try{
      await stage(l,db,f.a);await activate(l,db,f.a)
      await stage(l,db,f.b);await activate(l,db,f.b);await stage(l,db,f.c)
    }finally{db.close()}}
    const read=async(open,store)=>{const db=await open();try{return await store.readRepertoireStartup(db)}finally{db.close()}}
    const dump=async(db)=>{
      const v=await l.readLocalState(db)
      return JSON.stringify(v,(k,val)=>val instanceof Uint8Array?[...val]:val)
    }
    const reject=async fn=>{try{await fn();return false}catch{return true}}
    window.p03={l,g,s,f,v2,stage,activate,rollback,put,seed,read,dump,reject,mapping}
  },{fixtures,mapping:fixtureMapping})
  return page
}
try{
  const c=await browser.newContext(), p=await setup(c), q=await setup(c)
  await p.evaluate(()=>window.p03.seed())
  const before=await p.evaluate(async()=>{const {l,dump}=window.p03;const db=await l.openRepertoireDB();try{return await dump(db)}finally{db.close()}})
  // Two independent pages initialize concurrently. Both see complete state.
  const migrate=page=>page.evaluate(async()=>{const {g,l,v2,dump}=window.p03;const db=await g.openPackageRepertoireDB();try{
    const view=await v2.readRepertoireStartup(db)
    return {name:db.name,rev:view.selectedIdentity.revision,prev:view.previousIdentity.revision,pending:view.pending.repertoireRevision,
      high:view.highWater.revision,raw:await dump(db),marker:await l.readRepertoireRecord(db,'state',g.MIGRATION_KEY)}
  }finally{db.close()}})
  const migrations=await Promise.all([migrate(p),migrate(q)])
  for(const m of migrations)assert.deepEqual(m,{name:'chords-repertoire-v2',rev:5,prev:4,pending:6,high:6,raw:before,marker:'v1-copy-complete'})
  console.log('P03-T05 native concurrent import, exact bytes and pending preserved OK')
  const after=await p.evaluate(async()=>{const {l,dump}=window.p03;const db=await l.openRepertoireDB();try{return await dump(db)}finally{db.close()}})
  assert.equal(after,before)
  // Two generations are independent; the old client can still activate its own pending copy.
  const isolated=await p.evaluate(async()=>{const {l,g,v2,f,activate,stage,read,reject}=window.p03
    const old=await l.openRepertoireDB(),db=await g.openPackageRepertoireDB()
    try{
      const defer=await activate(v2,db,f.c,()=>false)
      const legacyCommit=await activate(l,old,f.c)
      const wrongDB=await reject(()=>stage(v2,old,f.d))
      const rejectOldSchema2=await reject(()=>stage(l,old,f.d))
      const still=await v2.readRepertoireStartup(db)
      const activateV2=await activate(v2,db,f.c)
      return [defer,legacyCommit,wrongDB,rejectOldSchema2,still.selectedIdentity.revision,still.pending.repertoireRevision,activateV2]
    }finally{old.close();db.close()}
  })
  assert.deepEqual(isolated,['deferred','activated',true,true,5,6,'activated'])
  console.log('P03-T06 legacy isolated, no promotion outside safe boundary OK')
  // Peer writes schema2 while another reader keeps schema1.
  const stageOn=(page,key)=>page.evaluate(async key=>{const {g,v2,f,stage}=window.p03;const db=await g.openPackageRepertoireDB();try{return await stage(v2,db,f[key])}finally{db.close()}},key)
  const race=await Promise.all([stageOn(p,'d'),stageOn(q,'e')])
  assert.equal(race[1],'staged');assert.ok(['staged','obsolete'].includes(race[0]))
  const commit=await p.evaluate(async()=>{const {g,v2,f,activate,rollback,stage,reject}=window.p03;const db=await g.openPackageRepertoireDB();try{
    const old=await activate(v2,db,f.d)
    const latest=await activate(v2,db,f.e)
    const r=await rollback(v2,db,f.c)
    const prev=await v2.readRepertoireStartup(db)
    return [old,latest,r,prev.selectedIdentity.revision,prev.previousIdentity.revision,prev.highWater.revision,await stage(v2,db,f.e),await reject(()=>stage(v2,db,f.unknown))]
  }finally{db.close()}})
  assert.deepEqual(commit,['superseded','activated','rolled-back',6,8,8,'unchanged',true])
  console.log('P03-T07 concurrent monotone staging, schema2 → schema1 rollback, no restaging, unknown mapping rejected OK')
  await p.close();await q.close()
  const reopen=await setup(c)
  const persisted=await reopen.evaluate(async()=>{const {g,v2,l,read,f,s}=window.p03
    const current=await read(g.openPackageRepertoireDB,v2),old=await read(l.openRepertoireDB,l)
    const loader=await s.createPersistentPackageRepertoireLoader(f.a.bytes,f.a.manifest)
    return [current.selectedIdentity.revision,current.previousIdentity.revision,current.highWater.revision,old.selectedIdentity.revision,loader.identity().revision,loader.packages().length]
  })
  assert.deepEqual(persisted,[6,8,8,6,6,1])
  console.log('P03-T08 reopen, exact selected legacy model fallback and independent highWater OK')
  await c.close()
  // Abort at final migration marker, after queued puts; transaction rolls back.
  const c2=await browser.newContext(), p2=await setup(c2)
  await p2.evaluate(()=>window.p03.seed())
  const interrupted=await p2.evaluate(async()=>{const {g,l,dump,reject}=window.p03
    const original=IDBObjectStore.prototype.put
    IDBObjectStore.prototype.put=function(value,key){
      if(this.transaction.db.name===g.PACKAGE_REPERTOIRE_DB && key===g.MIGRATION_KEY)throw new DOMException('simulated quota','QuotaExceededError')
      return original.call(this,value,key)
    }
    let failure
    try{failure=await reject(()=>g.openPackageRepertoireDB())}finally{IDBObjectStore.prototype.put=original}
    const db=await l.openRepertoireGeneration(g.PACKAGE_REPERTOIRE_DB,1)
    try{return [failure,await dump(db),await l.readRepertoireRecord(db,'state',g.MIGRATION_KEY)]}finally{db.close()}
  })
  assert.deepEqual(interrupted,[true,'{}',undefined])
  const recovered=await migrate(p2);assert.equal(recovered.raw,before)
  console.log('P03-T09 simulated quota/abort, no partial migration and retry OK')
  await c2.close()
  // Corruption copied verbatim but not selected, watermark retained.
  const c3=await browser.newContext(), p3=await setup(c3)
  await p3.evaluate(async()=>{const {l,seed,put}=window.p03;await seed();const db=await l.openRepertoireDB();try{
    const a=await l.readRepertoireRecord(db,'snapshots','active');a.bytes[0]^=1;await put(db,'snapshots','active',a)
  }finally{db.close()}})
  const damage=await p3.evaluate(async()=>{const {g,v2,read}=window.p03;const x=await read(g.openPackageRepertoireDB,v2);return [x.source,x.selectedIdentity.revision,x.highWater.revision,x.pending.repertoireRevision,x.issues]})
  assert.deepEqual(damage,['previous',4,6,6,['invalid-active']])
  console.log('P03-T10 corrupt active fallback previous, raw legacy retained OK')
  await c3.close()
  // Fresh installation: no legacy DB created. Embedded startup remains readable.
  const c4=await browser.newContext(),p4=await setup(c4)
  const fresh=await p4.evaluate(async()=>{const {g,s,f,l}=window.p03;const loader=await s.createPersistentPackageRepertoireLoader(f.a.bytes,f.a.manifest)
    const db=await g.openPackageRepertoireDB();try{return [loader.identity().revision,(await indexedDB.databases()).map(x=>x.name).sort(),await l.readRepertoireRecord(db,'state',g.MIGRATION_KEY)]}finally{db.close()}
  })
  assert.deepEqual(fresh,[4,['chords-repertoire-v2'],'v1-copy-complete'])
  console.log('P03-T11 fresh install, embedded snapshot verified, no legacy DB created OK')
  await c4.close()
  // Unexpected unmarked content is never overwritten by the migration.
  const c5=await browser.newContext(),p5=await setup(c5)
  const unmarked=await p5.evaluate(async()=>{const {g,l,v2,put,reject,f,stage}=window.p03
    const db=await l.openRepertoireGeneration(g.PACKAGE_REPERTOIRE_DB,1)
    try{
      await put(db,'state','highWater',f.c.id)
      return [await reject(()=>g.openPackageRepertoireDB()),await reject(()=>stage(v2,db,f.e)),
        (await l.readRepertoireRecord(db,'state','highWater')).revision,
        await l.readRepertoireRecord(db,'state',g.MIGRATION_KEY)]
    }finally{db.close()}
  })
  assert.deepEqual(unmarked,[true,true,6,undefined])
  console.log('P03-T12 unmarked generation fails closed, no overwrite or writes OK')
  await c5.close()
}finally{clearTimeout(watchdog);await browser.close()}
