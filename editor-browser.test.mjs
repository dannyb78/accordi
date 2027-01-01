import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createServer} from 'node:http'
import {build} from 'vite'
import {chromium} from 'playwright-core'
const dir=fs.mkdtempSync('.editor-browser-')
let browser,server
try {
 fs.writeFileSync(dir+'/index.html','<html><body><script type="module" src="/entry.ts"></script></body></html>')
 fs.writeFileSync(dir+'/entry.ts',`
 import {setupCrdEditor} from '../editor-ui'
 import '../style.css'
 const ref={collectionId:'11111111-1111-1111-1111-111111111111',songId:'22222222-2222-2222-2222-222222222222'}
 const root='songs/test', path=root+'/Test.crd'
 const raw='{title: Test}\\n[C]Testo'
 let revision=1,remote=raw,blob='b'.repeat(40),puts=0,allowed=true,underlyingPops=0
 const resolved={song:{id:ref.songId,path:'songs/Test.crd',title:'Test'},raw}
 const files={'packages.json':{version:1,packages:[{packageId:ref.collectionId,status:'active'}]},'collections.json':[{collectionId:ref.collectionId,packageId:ref.collectionId,root,status:'active'}],'repertoire-scope.json':{version:1,collections:[ref.collectionId]},[root+'/song-ids.json']:[[ref.songId,'songs/Test.crd']]}
 const request=async(endpoint,body)=>{
  if(endpoint==='git/ref/heads/main')return {object:{sha:'a'.repeat(40)}}
  const name=decodeURIComponent(endpoint.replace('contents/','').split('?')[0])
  if(body){puts++;const data=JSON.parse(body);if(name!==path||data.sha!==blob)throw Error('Conflitto');remote=new TextDecoder().decode(Uint8Array.from(atob(data.content),c=>c.charCodeAt(0)));blob='d'.repeat(40);return {content:{path,sha:blob},commit:{sha:'e'.repeat(40)}}}
  const value=name===path?remote:JSON.stringify(files[name])
  const bytes=new TextEncoder().encode(value)
  return {type:'file',path:name,sha:name===path?blob:'c'.repeat(40),encoding:'base64',size:bytes.length,content:btoa(String.fromCharCode(...bytes))}
 }
 history.replaceState({chordsViewerSong:ref},'')
 window.addEventListener('popstate',()=>underlyingPops++)
 const editor=setupCrdEditor({repertoire:{resolve:()=>resolved,identity:()=>({revision,sha256:String(revision)})},request,allowed:()=>allowed,reauthenticate:async()=>{allowed=true},notation:()=> 'INTL',onSaved:()=>{}})
 Object.assign(window,{openEditor:()=>editor.open(ref,resolved),overlay:()=>editor.get(ref,resolved).raw,advance:()=>{revision++;editor.reconcile()},rollback:()=>{revision--;editor.reconcile()},puts:()=>puts,underlyingPops:()=>underlyingPops,expire:()=>{allowed=false;editor.refresh()},conflict:()=>{remote='{title: Concorrente}';blob='f'.repeat(40)}})
 `)
 await build({root:dir,configFile:false,build:{outDir:'dist'}})
 server=createServer((req,res)=>{const path=req.url==='/'?'index.html':req.url.slice(1);const file=dir+'/dist/'+path;if(!fs.existsSync(file))return res.writeHead(404).end();res.setHeader('Content-Type',path.endsWith('.js')?'text/javascript':path.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(file))})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'})
 for(const width of [320,1440]){
 const page=await browser.newPage({viewport:{width,height:800}})
 await page.goto('http://127.0.0.1:'+server.address().port)
 await page.evaluate(()=>window.openEditor())
 await page.waitForFunction(()=>document.querySelector('#crdText').value.includes('Testo'))
 await page.fill('#crdText','{title: Nuovo}\n[D]Testo')
 await page.getByRole('button',{name:'‹ Lettore'}).click()
 await page.getByRole('button',{name:'Continua a modificare'}).click()
 assert.match(await page.inputValue('#crdText'),/Nuovo/)
 await page.evaluate(()=>history.back())
 await page.getByRole('button',{name:'Continua a modificare'}).click()
 assert.match(await page.inputValue('#crdText'),/Nuovo/)
 assert.equal(await page.evaluate(()=>window.underlyingPops()),0)
 await page.evaluate(()=>window.expire())
 assert.equal(await page.getByRole('button',{name:'Salva',exact:true}).isDisabled(),true)
 assert.match(await page.inputValue('#crdText'),/Nuovo/)
 await page.getByLabel('Token GitHub').fill('token-sintetico')
 await page.getByRole('button',{name:'Accedi di nuovo'}).click()
 assert.equal(await page.getByRole('button',{name:'Salva',exact:true}).isEnabled(),true)
 await page.getByRole('button',{name:'Salva',exact:true}).click()
 await page.waitForFunction(()=>document.querySelector('.crd-editor-status').textContent.includes('Salvato su GitHub'))
 assert.equal(await page.evaluate(()=>window.puts()),1)
 assert.match(await page.evaluate(()=>window.overlay()),/Nuovo/)
 await page.getByRole('button',{name:'‹ Lettore'}).click()
 await page.waitForFunction(()=>!document.querySelector('#crdEditor').open)
 assert.equal(await page.evaluate(()=>window.underlyingPops()),0)
 await page.evaluate(()=>window.advance())
 assert.match(await page.evaluate(()=>window.overlay()),/Testo/)
 assert.doesNotMatch(await page.evaluate(()=>window.overlay()),/Nuovo/)
 await page.evaluate(()=>window.rollback())
 assert.doesNotMatch(await page.evaluate(()=>window.overlay()),/Nuovo/)
 await page.evaluate(()=>window.openEditor())
 await page.getByRole('button',{name:'Apri versione Git corrente'}).click()
 await page.fill('#crdText','{title: Bozza}')
 await page.evaluate(()=>window.conflict())
 await page.getByRole('button',{name:'Salva',exact:true}).click()
 await page.waitForFunction(()=>document.querySelector('.crd-editor-status').textContent.includes('Conflitto'))
 assert.match(await page.inputValue('#crdText'),/Bozza/)
 await page.getByRole('button',{name:'Rileggi versione Git corrente'}).click()
 await page.getByRole('button',{name:'Apri versione Git corrente'}).waitFor()
 assert.match(await page.getByLabel('Versione Git corrente (sola lettura)').inputValue(),/Concorrente/)
 assert.equal(await page.evaluate(()=>window.puts()),1)
 await page.close()
 }
 console.log('EDITOR BROWSER OK')
} finally {await browser?.close();server?.close();fs.rmSync(dir,{recursive:true,force:true})}
