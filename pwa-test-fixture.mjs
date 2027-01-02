import { packageRuntimeFiles } from './repertoire-p04-files.mjs'
// Fixture private della regressione: stesso builder PWA, nessun deploy o API reale.
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createServer} from 'node:http'
import assert from 'node:assert/strict'
import {loadCollections} from './collections.mjs'

export function compileFixture(root,{dataRoot=root,simulation=false,api=false,releaseId='',legacyProbe=false}={}){
  fs.mkdirSync(root,{recursive:true})
  const collections=loadCollections(dataRoot,{readOnly:dataRoot==='.'})
  const read=(name,empty)=>fs.existsSync(dataRoot+'/'+name)?fs.readFileSync(dataRoot+'/'+name,'utf8'):JSON.stringify(empty)
  for(const name of ['main.ts','playlist-ui.ts','playlist-sets.ts','playlists.ts','preferences.ts','playlist-store.ts','wake.ts','metadata.ts','collections.ts','repertoire-loader.ts','repertoire.ts','repertoire-store.ts','repertoire-sync.ts','repertoire-session.ts',...packageRuntimeFiles,'music.ts','index.html','style.css','build-web.mjs','web','package.json'])
    fs.cpSync(name,root+'/'+name,{recursive:true})
  if(simulation){
    const file=root+'/build-web.mjs'
    const code=fs.readFileSync(file,'utf8')
    assert.ok(code.includes('const extra = {}'))
    fs.writeFileSync(file,code.replace('const extra = {}','const extra = {PLAYLIST_SIMULATION:true}'))
  }
  if(api){
    const file=root+'/playlist-store.ts'
    const code=fs.readFileSync(file,'utf8')
    assert.ok(code.includes('enabled && location.protocol'))
    fs.writeFileSync(file,code.replace('enabled && location.protocol',"enabled && location.origin==='https://m03.invalid' && location.protocol"))
  }
  if(legacyProbe) {
    fs.appendFileSync(root+'/main.ts', '\nimport {playlistStore as legacyProbeStore} from "./playlist-store"\nObject.assign(window,{d65LegacyStore:legacyProbeStore})\n')
  }
  fs.writeFileSync(root+'/build-input.json',JSON.stringify({collections,
    playlistSnapshot:read('playlists.json',{version:1,playlists:[]}),
    preferenceSnapshot:read('preferences.json',{version:1,preferences:[]}),
    ...(api?{playlistAdmin:true,liveSharedData:true}:{})}))
  execFileSync(process.execPath,['build-web.mjs'],{cwd:root,env:{...process.env,
    REPERTOIRE_BUILD_INPUT:'build-input.json',APP_REVISION:'test-app',DATA_REVISION:'test-data',
    APP_BUILD_TIME:'2026-12-23T00:00:00.000Z',CHORDS_RELEASE:releaseId},stdio:'inherit'})
  return collections
}
const types={js:'text/javascript',css:'text/css',html:'text/html',png:'image/png',webmanifest:'application/manifest+json'}
export function resource(root,path){
  const name=path==='/'?'index.html':path.slice(1)
  if(!/^(assets\/)?[\w.-]+$/.test(name)||!fs.existsSync(root+'/'+name)||!fs.statSync(root+'/'+name).isFile())return {status:404}
  return {body:fs.readFileSync(root+'/'+name),contentType:types[name.split('.').pop()],headers:{'Access-Control-Allow-Origin':'*','Cache-Control':'no-store'}}
}
export async function serveFixture(root){
  let current=root
  const server=createServer((req,res)=>{
    if(req.url==='/observer')return res.writeHead(200,{'Content-Type':'text/html'}).end('Observer')
    const item=resource(current,req.url)
    res.writeHead(item.status||200,{'Content-Type':item.contentType||'text/plain',...item.headers}).end(item.body)
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  return {url:'http://127.0.0.1:'+server.address().port+'/',use:dir=>{current=dir},close:()=>server.close()}
}
export async function openOffline(page,url){
  await page.context().setOffline(false)
  await page.goto(url)
  await page.waitForSelector('#connectionState[data-state=online]')
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
  for(let attempt=0;attempt<3;attempt++){
    const response=await page.reload()
    if(response?.fromServiceWorker())break
    if(attempt===2)throw Error('Navigazione PWA non controllata')
    await page.waitForFunction(async()=> (await navigator.serviceWorker.getRegistration())?.active?.state==='activated')
  }
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await page.context().setOffline(true)
  const response=await page.reload()
  assert.ok(response?.fromServiceWorker())
  await page.waitForSelector('#connectionState[data-state=offline-ready]')
}
