// I01–I06 #76: solo repository simulato. Nessuna scrittura reale.
import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {inspectImport,canonicalImportName,blobSha,acquireImportInventory,checkImport,createImport,verifyImport}
  from './import-crd.ts'
const ref='11111111-1111-1111-1111-111111111111'
const other='22222222-2222-2222-2222-222222222222'
const pkg='33333333-3333-3333-3333-333333333333'
const root='songs/test/canti', otherRoot='songs/test/altro'
const encode=s=>new TextEncoder().encode(s)
const sha=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')
const b64=b=>Buffer.from(b).toString('base64')
const source=(raw='{title: Nuovo}\r\n[C]Testo originale\r\n',name='Nuovo.cho')=>inspectImport(encode(raw),name)
function remote(){
  let head='a'.repeat(40),putCount=0,lost=false,drift=false,truncated=false,raceDuplicate=false
  const files=new Map()
  const register=new Map([[root+'/song-ids.json',[]],[otherRoot+'/song-ids.json',[]]])
  const config={
    'packages.json':{version:1,packages:[{packageId:pkg,status:'active'}]},
    'collections.json':[
      {collectionId:ref,packageId:pkg,label:'Canti',status:'active',root},
      {collectionId:other,packageId:pkg,label:'Altri',status:'active',root:otherRoot}],
    'repertoire-scope.json':{version:1,collections:[ref,other]}
  }
  const bytes=path=>files.get(path)??encode(JSON.stringify(register.has(path)?register.get(path):config[path]))
  function doc(path) {
    const value=bytes(path)
    return {type:'file',path,sha:sha(value),encoding:'base64',size:value.length,content:b64(value)}
  }
  function tree(){
    const tree=[]
    for(const path of [...Object.keys(config),...register.keys(),...files.keys()]){
      const value=bytes(path)
      tree.push({path,sha:sha(value),size:value.length,type:'blob',mode:'100644'})
    }
    return {sha:'b'.repeat(40),truncated,tree}
  }
  async function request(endpoint,body){
    if(endpoint==='git/ref/heads/main')return {object:{sha:head}}
    if(endpoint.startsWith('git/trees/'))return tree()
    if(endpoint.startsWith('git/blobs/')) {
      const hash=endpoint.slice(10)
      const entry=[...files].find(([,b])=>sha(b)===hash)
      if(!entry)throw Error('Blob non trovato')
      return {sha:hash,size:entry[1].length,encoding:'base64',content:b64(entry[1])}
    }
    const path=decodeURIComponent(endpoint.slice(9).split('?')[0])
    if(body){
      putCount++
      const value=JSON.parse(body)
      assert.equal(value.branch,'main')
      assert.equal(value.sha,undefined,'Create-only non trasporta SHA')
      if(files.has(path))throw Error('Collisione remota')
      files.set(path,Uint8Array.from(Buffer.from(value.content,'base64')))
      if(raceDuplicate)files.set(root+'/AltroConcorrente.crd',files.get(path))
      head='c'.repeat(40)
      if(drift)register.get(root+'/song-ids.json').push([other,'songs/Altro.crd'])
      if(lost)throw Error('Risposta persa')
      return {content:{path,sha:sha(files.get(path))},commit:{sha:head}}
    }
    if(!files.has(path)&&!register.has(path)&&!Object.hasOwn(config,path))throw Error('404')
    return doc(path)
  }
  return {request,files,register,config,putCount:()=>putCount,
    add:(path,raw)=>files.set(path,encode(raw)),lost:()=>lost=true,
    drift:()=>drift=true,truncated:()=>truncated=true,race:()=>raceDuplicate=true,
    change:()=>{head='d'.repeat(40)},removeRegistry:()=>register.delete(root+'/song-ids.json')}
}
test('IM01–03: nomi canonici, estensioni, separatori e riservati Windows',()=>{
  for(const name of ['X.crd','X.cho','X.chopro','X.CHORDPRO'])
    assert.equal(canonicalImportName(name),'X.crd')
  for(const name of ['CON.crd','NUL.cho','a/../x.crd','..','X.txt','X.crd.','a\\b.crd','X .crd'])
    assert.throws(()=>canonicalImportName(name))
  assert.throws(()=>inspectImport(encode('[C]Testo'),'Senza-estensione'))
})
test('IM04–09: byte UTF8/BOM/EOL conservati e limiti',async()=>{
  const bytes=Uint8Array.from([239,187,191,...encode('{title: Ö}\r\n[C]Testo\n')])
  const file=inspectImport(bytes,'Ò.CHOPRO')
  assert.deepEqual(file.bytes,bytes)
  assert.equal(file.title,'Ö')
  assert.equal(await blobSha(bytes),sha(bytes))
  assert.throws(()=>inspectImport(new Uint8Array([0xff]),'x.crd'))
  assert.throws(()=>inspectImport(encode(''), 'x.crd'))
  assert.throws(()=>inspectImport(encode('x\ny'.repeat(1600)),'x.crd'),/righe/)
  assert.throws(()=>inspectImport(encode('abc\0'),'x.crd'))
})
test('CA09–12: inventario Git completo e creazione senza UUID client',async()=>{
  const m=remote(),file=source()
  const check=await checkImport(m.request,file,ref,'Nuovo.crd')
  assert.equal(check.path,root+'/Nuovo.crd')
  assert.equal(check.inventory.registered.length,0)
  assert.equal(check.warnings.length,0)
  const result=await createImport(m.request,check)
  assert.equal(result.status,'created')
  assert.equal(result.sha,sha(file.bytes))
  assert.deepEqual(m.files.get(root+'/Nuovo.crd'),file.bytes)
  assert.equal(m.putCount(),1)
  assert.deepEqual(m.register.get(root+'/song-ids.json'),[],'UUID resta della pipeline')
})
test('D03: duplicato byte-identico con nome differente, anche non registrato',async()=>{
  const m=remote(),file=source()
  m.files.set(root+'/NonRegistrato.crd',file.bytes)
  await assert.rejects(checkImport(m.request,file,ref,'Nuovo.crd'),/byte-identico/)
  assert.equal(m.putCount(),0)
})
test('CA11: collisione esatta e case-insensitive',async()=>{
  const m=remote(),file=source()
  m.add(root+'/NUOVO.CRD','{title: Altro}')
  await assert.rejects(checkImport(m.request,file,ref,'Nuovo.crd'),/percorso esiste/)
  assert.equal(m.putCount(),0)
})
test('CA12: titolo differente dal nome rilevato dai blob Git',async()=>{
  const m=remote(),file=source()
  m.add(root+'/NonCorrelato.crd','{title: Nuovo}\n[D]Altro')
  const check=await checkImport(m.request,file,ref,'Nuovo.crd')
  assert.match(check.warnings.join(' '),/Titolo già presente/)
})
test('CA12: copia tra raccolte diversa permessa con avviso',async()=>{
  const m=remote(),file=source()
  m.files.set(otherRoot+'/Copia.crd',file.bytes)
  const check=await checkImport(m.request,file,ref,'Nuovo.crd')
  assert.match(check.warnings.join(' '),/altra raccolta/)
})
test('CA16: secondo client crea il medesimo percorso, nessuna sovrascrittura',async()=>{
  const m=remote(),file=source()
  const check=await checkImport(m.request,file,ref,'Nuovo.crd')
  m.add(root+'/Nuovo.crd','{title: Concorrente}')
  await assert.rejects(createImport(m.request,check),/percorso esiste/)
  assert.equal(m.putCount(),0)
})
test('CA17: risposta persa, una sola scrittura e attribuzione incerta',async()=>{
  const m=remote(),file=source(),check=await checkImport(m.request,file,ref,'Nuovo.crd')
  m.lost()
  const result=await createImport(m.request,check)
  assert.equal(result.status,'uncertain')
  assert.equal(result.present,true)
  const verified=await verifyImport(m.request,check)
  assert.equal(verified.status,'uncertain')
  assert.equal(m.putCount(),1)
})
test('D05: cambiamento registri dopo PUT, arresto senza rollback',async()=>{
  const m=remote(),file=source(),check=await checkImport(m.request,file,ref,'Nuovo.crd')
  m.drift()
  const result=await createImport(m.request,check)
  assert.equal(result.status,'uncertain')
  assert.equal(m.putCount(),1)
})
test('CA18/19: UUID attivo con file assente blocca, ritirato null non blocca',async()=>{
  const m=remote()
  m.register.get(root+'/song-ids.json').push([other,'songs/Assente.crd'])
  await assert.rejects(acquireImportInventory(m.request,ref),/UUID attivo/)
  m.register.get(root+'/song-ids.json')[0][1]=null
  await checkImport(m.request,source(),ref,'Nuovo.crd')
})
test('CA09: inventario tronco o registro inaccessibile bloccano',async()=>{
  const m=remote();m.truncated()
  await assert.rejects(acquireImportInventory(m.request,ref),/incompleto/)
  const n=remote();n.removeRegistry()
  await assert.rejects(acquireImportInventory(n.request,ref),/404/)
})
test('D05: avanzamento main estraneo ammesso dopo nuova verifica coerente',async()=>{
  const m=remote(),file=source(),check=await checkImport(m.request,file,ref,'Nuovo.crd')
  m.change()
  const result=await createImport(m.request,check)
  assert.equal(result.status,'created')
})

test('D05: duplicato concorrente su altro percorso rilevato postflight',async()=>{
  const m=remote(),file=source(),check=await checkImport(m.request,file,ref,'Nuovo.crd')
  m.race()
  const result=await createImport(m.request,check)
  assert.equal(result.status,'uncertain')
  assert.match(result.reason,/Duplicato|duplicato|Collisione/)
  assert.equal(m.putCount(),1)
})

test('CA12/14: nuovi omonimi concorrenti invalidano il consenso, nessun PUT',async()=>{
  const m=remote(),check=await checkImport(m.request,source(),ref,'Nuovo.crd')
  m.add(root+'/Concorrente.crd','{title: Nuovo}\n[D]Altro')
  await assert.rejects(createImport(m.request,check),/avvisi modificati/)
  assert.equal(m.putCount(),0)
})
