import test from 'node:test'
import assert from 'node:assert/strict'
import {acquireGitCrd,saveGitCrd} from './editor-github.ts'
const ref={collectionId:'11111111-1111-1111-1111-111111111111',songId:'22222222-2222-2222-2222-222222222222'}
const pkg='33333333-3333-3333-3333-333333333333'
const root='songs/archivio/canti'
const file=root+'/Brano.crd'
const bytes=t=>new TextEncoder().encode(t)
const content=b=>btoa(String.fromCharCode(...b))
const hash=s=>s.repeat(40)
function remote(){
  let head=hash('a'),revision=0,body=bytes('{title: Originale}\r\n[C]Ciao\r\n'),sha=hash('b')
  let rows=[[ref.songId,'songs/Brano.crd']]
  let puts=0,failResponse=false,registriesChanged=false,failBefore=false,failReadAfter=false,driftAfter=false
  const files=()=>({
    'packages.json':{version:1,packages:[{packageId:pkg,label:'Archivio',status:'active'}]},
    'collections.json':[{collectionId:ref.collectionId,packageId:pkg,label:'Canti',status:'active',root}],
    'repertoire-scope.json':{version:1,collections:[ref.collectionId]},
    [root+'/song-ids.json']:rows
  })
  async function request(endpoint,put){
    if(endpoint==='git/ref/heads/main')return {object:{sha:head}}
    const [path]=endpoint.replace(/^contents\//,'').split('?')
    const name=decodeURIComponent(path)
    if(put){
      if(name!==file)throw Error('Destinazione inattesa')
      puts++
      if(failBefore)throw Error('Risposta persa prima della scrittura')
      const update=JSON.parse(put)
      if(update.sha!==sha)throw Error('Conflitto')
      body=Uint8Array.from(atob(update.content),c=>c.charCodeAt(0))
      sha=hash('d');head=hash('e');revision++
      if(driftAfter)registriesChanged=true
      if(failResponse)throw Error('Risposta persa')
      return {content:{sha,path:file},commit:{sha:head}}
    }
    if(failReadAfter&&puts)throw Error('GET non disponibile')
    const config=files()
    const songPath=rows[0][1]&&root+'/'+rows[0][1].slice('songs/'.length)
    const value=name===songPath?body:bytes(JSON.stringify(config[name]))
    if(!value)throw Error('404')
    return {type:'file',path:name,encoding:'base64',sha:name===songPath?sha:hash(registriesChanged?'f':'c'),
      size:value.length,content:content(value)}
  }
  return {request,puts:()=>puts,change:()=>{body=bytes('{title: Concorrente}\r\n[C]Ciao\r\n');sha=hash('e')},
    retire:()=>{rows=[[ref.songId,null]]},lost:()=>{failResponse=true},
    changeRegistries:()=>{registriesChanged=true},path:next=>{rows=[[ref.songId,next]]},
    noWrite:()=>{failBefore=true},noReadAfter:()=>{failReadAfter=true},driftAfter:()=>{driftAfter=true},advanceHead:()=>{head=hash('f')}}
}
test('E02 CP01: SongRef recupera path Git e byte originali',async()=>{
  const mock=remote()
  const data=await acquireGitCrd(mock.request,ref,'{title: Originale}\r\n[C]Ciao\r\n')
  assert.equal(data.path,file)
  assert.equal(data.snapshotDiffers,false)
  assert.equal(data.original.text,'{title: Originale}\n[C]Ciao\n')
})
test('E02 CP06: nessun PUT se bozza invariata',async()=>{
  const mock=remote(),data=await acquireGitCrd(mock.request,ref,'')
  const result=await saveGitCrd(mock.request,data,data.original.text)
  assert.equal(result.status,'unchanged')
  assert.equal(mock.puts(),0)
})
test('E02 CP08: scrittura condizionata e byte finali conservati',async()=>{
  const mock=remote(),data=await acquireGitCrd(mock.request,ref,'')
  const result=await saveGitCrd(mock.request,data,'{title: Nuovo}\n[C]Ciao\n')
  assert.equal(result.status,'saved')
  assert.equal(mock.puts(),1)
  assert.equal(new TextDecoder().decode(result.current.bytes),'{title: Nuovo}\r\n[C]Ciao\r\n')
})
test('E02 CP08: conflitto CRD non sovrascrive',async()=>{
  const mock=remote(),data=await acquireGitCrd(mock.request,ref,'')
  mock.change()
  await assert.rejects(saveGitCrd(mock.request,data,'{title: Cambio}\n[C]Ciao\n'),/Conflitto/)
  assert.equal(mock.puts(),0)
})
test('E02 CP02: SongRef ritirato non scrivibile',async()=>{
  const mock=remote(),data=await acquireGitCrd(mock.request,ref,'')
  mock.retire()
  await assert.rejects(saveGitCrd(mock.request,data,'{title: Cambio}\n[C]Ciao\n'),/ritirato/)
  assert.equal(mock.puts(),0)
})
test('E02 CP10: risposta persa, verifica senza secondo PUT',async()=>{
  const mock=remote(),data=await acquireGitCrd(mock.request,ref,'')
  mock.lost()
  const result=await saveGitCrd(mock.request,data,'{title: Cambio}\n[C]Ciao\n')
  assert.equal(result.status,'uncertain')
  assert.equal(mock.puts(),1)
})

test('CP03: anche la divergenza dei terminatori richiede scelta esplicita',async()=>{
  const mock=remote()
  const data=await acquireGitCrd(mock.request,ref,'{title: Originale}\n[C]Ciao\n')
  assert.equal(data.snapshotDiffers,true)
  assert.equal(mock.puts(),0)
})

test('CP02/CP05: path con attraversamento rigettato prima del PUT',async()=>{
  const mock=remote()
  mock.path('songs/../Altro.crd')
  await assert.rejects(acquireGitCrd(mock.request,ref,''),/Registro/)
  assert.equal(mock.puts(),0)
})
test('CP05/CP08: registri cambiati durante la sessione bloccano PUT',async()=>{
  const mock=remote(),data=await acquireGitCrd(mock.request,ref,'')
  mock.changeRegistries()
  await assert.rejects(saveGitCrd(mock.request,data,'{title: Cambio}'),/registri modificati/)
  assert.equal(mock.puts(),0)
})
test('CP10: risposta persa e blob ancora iniziale non autorizzano retry',async()=>{
  const mock=remote(),data=await acquireGitCrd(mock.request,ref,'')
  mock.noWrite()
  const result=await saveGitCrd(mock.request,data,'{title: Cambio}')
  assert.equal(result.status,'uncertain')
  assert.equal(result.remote.blobSha,data.blobSha)
  assert.equal(mock.puts(),1)
})
test('CP10: GET di riconciliazione indisponibile dopo PUT',async()=>{
  const mock=remote(),data=await acquireGitCrd(mock.request,ref,'')
  mock.noReadAfter()
  const result=await saveGitCrd(mock.request,data,'{title: Cambio}')
  assert.equal(result.status,'uncertain')
  assert.equal(mock.puts(),1)
})
test('CP10: mutazione concorrente registri dopo PUT resta incerta',async()=>{
  const mock=remote(),data=await acquireGitCrd(mock.request,ref,'')
  mock.driftAfter()
  const result=await saveGitCrd(mock.request,data,'{title: Cambio}')
  assert.equal(result.status,'uncertain')
  assert.equal(mock.puts(),1)
})

test('CP08: due sessioni sulla stessa base, solo la prima salva',async()=>{
  const mock=remote()
  const a=await acquireGitCrd(mock.request,ref,''), b=await acquireGitCrd(mock.request,ref,'')
  assert.equal((await saveGitCrd(mock.request,a,'{title: Prima}')).status,'saved')
  await assert.rejects(saveGitCrd(mock.request,b,'{title: Seconda}'),/Conflitto/)
  assert.equal(mock.puts(),1)
})
test('CP09: avanzamento main estraneo non impedisce un PUT valido',async()=>{
  const mock=remote(),data=await acquireGitCrd(mock.request,ref,'')
  mock.advanceHead()
  assert.equal((await saveGitCrd(mock.request,data,'{title: Cambio}')).status,'saved')
  assert.equal(mock.puts(),1)
})
for(const next of ['songs/Rinominato.crd','songs/sottocartella/Brano.crd']){
  test('CP02: destinazione concorrente '+next+' impedisce il PUT',async()=>{
    const mock=remote(),data=await acquireGitCrd(mock.request,ref,'')
    mock.path(next)
    await assert.rejects(saveGitCrd(mock.request,data,'{title: Cambio}'),/Conflitto/)
    assert.equal(mock.puts(),0)
  })
}
