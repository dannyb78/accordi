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
  let puts=0,failResponse=false,registriesChanged=false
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
      const update=JSON.parse(put)
      if(update.sha!==sha)throw Error('Conflitto')
      body=Uint8Array.from(atob(update.content),c=>c.charCodeAt(0))
      sha=hash('d');head=hash('e');revision++
      if(failResponse)throw Error('Risposta persa')
      return {content:{sha,path:file},commit:{sha:head}}
    }
    const config=files()
    const value=name===file?body:bytes(JSON.stringify(config[name]))
    if(!value)throw Error('404')
    return {type:'file',path:name,encoding:'base64',sha:name===file?sha:hash(registriesChanged?'f':'c'),
      size:value.length,content:content(value)}
  }
  return {request,puts:()=>puts,change:()=>{body=bytes('{title: Concorrente}\r\n[C]Ciao\r\n');sha=hash('e')},
    retire:()=>{rows=[[ref.songId,null]]},lost:()=>{failResponse=true}}
}
test('E02 CP01: SongRef recupera path Git e byte originali',async()=>{
  const mock=remote()
  const data=await acquireGitCrd(mock.request,ref,'{title: Originale}\n[C]Ciao\n')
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
