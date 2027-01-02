// I04 #76: D21 create-only senza indebolire la modifica D73, fetch simulato.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {build} from 'vite'
test('#76: create-only 201, schema strettamente separato da update, D21',async t=>{
  const dir=fs.mkdtempSync('.import-admin-')
  const restore=[]
  const set=(name,value)=>{
    const original=Object.getOwnPropertyDescriptor(globalThis,name)
    restore.push(()=>original?Object.defineProperty(globalThis,name,original):delete globalThis[name])
    Object.defineProperty(globalThis,name,{value,configurable:true,writable:true})
  }
  t.after(()=>{for(const clean of restore.reverse())clean();fs.rmSync(dir,{recursive:true,force:true})})
  await build({configFile:false,logLevel:'error',build:{lib:{entry:'playlist-store.ts',formats:['es'],fileName:()=> 'store.mjs'},outDir:dir}})
  const {playlistStore}=await import(pathToFileURL(resolve(dir,'store.mjs')).href)
  const window={};window.top=window
  const network={onLine:true}
  set('location',{protocol:'https:'});set('window',window);set('navigator',network)
  const api='https://api.github.com/repos/dannyb78/accordi/'
  const target='contents/songs/test/canti/Nuovo.crd'
  const token='token-sintetico-non-valido'
  const initial={version:1,playlists:[]},calls=[]
  const sha='a'.repeat(40)
  set('fetch',async(url,options)=>{
    calls.push({url,method:options.method,authorization:options.headers.Authorization})
    assert.equal(options.headers.Authorization,'Bearer '+token)
    assert.equal(options.credentials,'omit')
    assert.equal(options.cache,'no-store')
    assert.equal(options.redirect,'error')
    if(url.endsWith('/user'))return Response.json({login:'dannyb78'})
    if(url===api+'contents/playlists.json?ref=main')
      return Response.json({type:'file',path:'playlists.json',sha,encoding:'base64',content:btoa(JSON.stringify(initial))})
    assert.equal(url,api+target)
    const body=JSON.parse(options.body)
    assert.equal(options.method,'PUT')
    assert.deepEqual(Object.keys(body).sort(),['branch','content','message'])
    return Response.json({content:{path:'songs/test/canti/Nuovo.crd',sha}},{status:201})
  })
  const store=playlistStore(initial,false,true)
  const create={branch:'main',message:'Importazione sintetica',content:'QQ=='}
  await assert.rejects(store.repositoryCreate(target,JSON.stringify(create)),/Sessione non attiva/)
  await store.login(token)
  const before=calls.length
  for(const payload of [{...create,sha},{...create,branch:'repertoire-data'},
    {...create,content:'*'}, {...create,content:'QQ=='+'*'}, {...create,extra:1}]){
    await assert.rejects(store.repositoryCreate(target,JSON.stringify(payload)),/creazione non valida/)
  }
  for(const endpoint of ['contents/playlists.json','contents/songs/test/../Nuovo.crd',
    'contents/songs/test/canti/song-ids.json','contents/songs/test/canti/Nuovo.crd?ref=main'])
    await assert.rejects(store.repositoryCreate(endpoint,JSON.stringify(create)),/Percorso di importazione/)
  await assert.rejects(store.repositoryRequest(target,JSON.stringify(create)),/Richiesta CRD non valida/)
  assert.equal(calls.length,before)
  await store.repositoryCreate(target,JSON.stringify(create))
  assert.equal(calls.length,before+1)
  network.onLine=false
  await assert.rejects(store.repositoryCreate(target,JSON.stringify(create)),/Offline/)
  assert.equal(calls.length,before+1)
  store.logout()
  await assert.rejects(store.repositoryCreate(target,JSON.stringify(create)),/Sessione non attiva/)
})
