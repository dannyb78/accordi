// Integrazione del trasporto D21 reale con fetch interamente simulato.
// Nessuna richiesta viene inviata alla rete o autenticazione reale.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {build} from 'vite'

test('D73: sessione D21, confini PUT e nessuna coda',async t=>{
  const dir=fs.mkdtempSync('.editor-admin-')
  const restore=[]
  const set=(name,value)=>{
    const original=Object.getOwnPropertyDescriptor(globalThis,name)
    restore.push(()=>original?Object.defineProperty(globalThis,name,original):delete globalThis[name])
    Object.defineProperty(globalThis,name,{value,configurable:true,writable:true})
  }
  t.after(()=>{for(const cleanup of restore.reverse())cleanup();fs.rmSync(dir,{recursive:true,force:true})})
  await build({configFile:false,logLevel:'error',build:{lib:{entry:'playlist-store.ts',formats:['es'],fileName:()=> 'store.mjs'},outDir:dir}})
  const {playlistStore}=await import(pathToFileURL(resolve(dir,'store.mjs')).href)
  const fakeWindow={};fakeWindow.top=fakeWindow
  const network={onLine:true}
  set('location',{protocol:'https:'});set('window',fakeWindow);set('navigator',network)
  const calls=[]
  const secret='token-sintetico-non-valido'
  const document={version:1,playlists:[]}
  const sha='a'.repeat(40),api='https://api.github.com/repos/dannyb78/accordi/'
  const target='contents/songs/test/Brano.crd'
  const update={branch:'main',message:'prova sintetica',sha,content:'QQ=='}
  let user='altro',status=200
  set('fetch',async(url,options)=>{
    calls.push({url,method:options.method,authorization:options.headers.Authorization})
    assert.equal(options.headers.Authorization,'Bearer '+secret)
    assert.equal(options.credentials,'omit')
    assert.equal(options.cache,'no-store')
    assert.equal(options.redirect,'error')
    if(url.endsWith('/user'))return Response.json({login:user})
    if(url===api+'contents/playlists.json?ref=main')
      return Response.json({type:'file',path:'playlists.json',sha,encoding:'base64',content:btoa(JSON.stringify(document))})
    assert.equal(url,api+target)
    assert.equal(options.method,'PUT')
    assert.deepEqual(JSON.parse(options.body),update)
    return Response.json({content:{path:'songs/test/Brano.crd',sha:'b'.repeat(40)}},{status})
  })
  const store=playlistStore(document,false,true)
  const put=body=>store.repositoryRequest(target,JSON.stringify(body))
  await assert.rejects(put(update),/Sessione non attiva/)
  assert.equal(calls.length,0)
  await assert.rejects(store.login(secret),/Account non amministratore/)
  assert.equal(store.remaining(),0)
  user='dannyb78';await store.login(secret)
  assert.ok(store.remaining()>0)
  const before=calls.length
  for(const body of [{...update,branch:'repertoire-data'},{...update,sha:undefined},{...update,sha:'wrong'},{...update,content:'?invalid'},{...update,committer:{}},null])
    await assert.rejects(put(body),/Richiesta CRD non valida/)
  for(const endpoint of ['contents/playlists.json','contents/songs/test/song-ids.json','contents/songs/../Brano.crd','contents/songs/test/Brano.crd?ref=main'])
    await assert.rejects(store.repositoryRequest(endpoint,JSON.stringify(update)),/Percorso amministrativo/)
  assert.equal(calls.length,before)
  network.onLine=false
  await assert.rejects(put(update),/Offline/)
  assert.equal(calls.length,before)
  network.onLine=true
  await put(update)
  assert.equal(calls.length,before+1)
  status=409
  await assert.rejects(put(update),/Conflitto/)
  assert.equal(calls.length,before+2)
  store.logout()
  await assert.rejects(put(update),/Sessione non attiva/)
  assert.equal(calls.length,before+2)
  assert.equal(store.remaining(),0)
})
