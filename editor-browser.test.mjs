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
 let revision=1,remote=raw,blob='b'.repeat(40),puts=0,allowed=true,underlyingPops=0,lost=false
 const resolved={song:{id:ref.songId,path:'songs/Test.crd',title:'Test'},raw}
 const files={'packages.json':{version:1,packages:[{packageId:ref.collectionId,status:'active'}]},'collections.json':[{collectionId:ref.collectionId,packageId:ref.collectionId,root,status:'active'}],'repertoire-scope.json':{version:1,collections:[ref.collectionId]},[root+'/song-ids.json']:[[ref.songId,'songs/Test.crd']]}
 const request=async(endpoint,body)=>{
  if(endpoint==='git/ref/heads/main')return {object:{sha:'a'.repeat(40)}}
  const name=decodeURIComponent(endpoint.replace('contents/','').split('?')[0])
  if(body){puts++;const data=JSON.parse(body);if(name!==path||data.sha!==blob)throw Error('Conflitto');remote=new TextDecoder().decode(Uint8Array.from(atob(data.content),c=>c.charCodeAt(0)));blob='d'.repeat(40);if(lost)throw Error('Risposta persa');return {content:{path,sha:blob},commit:{sha:'e'.repeat(40)}}}
  const value=name===path?remote:JSON.stringify(files[name])
  const bytes=new TextEncoder().encode(value)
  return {type:'file',path:name,sha:name===path?blob:'c'.repeat(40),encoding:'base64',size:bytes.length,content:btoa(String.fromCharCode(...bytes))}
 }
 history.replaceState({chordsViewerSong:ref},'')
 const editor=setupCrdEditor({repertoire:{resolve:()=>resolved,identity:()=>({revision,sha256:String(revision)})},request,allowed:()=>allowed,reauthenticate:async()=>{allowed=true},notation:()=> 'INTL',onSaved:()=>{}})
 // Come main.ts: il listener del lettore viene registrato dopo quello dell'editor.
 window.addEventListener('popstate',()=>underlyingPops++)
 Object.assign(window,{openEditor:()=>editor.open(ref,resolved),overlay:()=>editor.get(ref,resolved).raw,advance:()=>{revision++;editor.reconcile()},rollback:()=>{revision--;editor.reconcile()},puts:()=>puts,underlyingPops:()=>underlyingPops,expire:()=>{allowed=false;editor.refresh()},conflict:()=>{remote='{title: Concorrente}';blob='f'.repeat(40)},lose:()=>{lost=true},other:()=>editor.get({...ref,collectionId:'33333333-3333-3333-3333-333333333333'},resolved).raw})
 `)
 await build({root:dir,configFile:false,build:{outDir:'dist'}})
 server=createServer((req,res)=>{const path=req.url==='/'?'index.html':req.url.slice(1);const file=dir+'/dist/'+path;if(!fs.existsSync(file))return res.writeHead(404).end();res.setHeader('Content-Type',path.endsWith('.js')?'text/javascript':path.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(file))})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'})
 for(const width of [320,1023,1024,1440]){
 const page=await browser.newPage({viewport:{width,height:800}})
 await page.goto('http://127.0.0.1:'+server.address().port)
 await page.evaluate(()=>window.openEditor())
 await page.waitForFunction(()=>document.querySelector('#crdText').value.includes('Testo'))
 const save=page.getByRole('button',{name:'Salva',exact:true})
 assert.equal(await save.isDisabled(),true)
 assert.equal(await page.locator('.crd-tabs').isVisible(),width<1024)
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 // Non usare fill per il carattere nullo: impostazione DOM e evento input
 // riproducono un testo non codificabile senza corrompere il file di test.
 await page.locator('#crdText').evaluate(el=>{el.value='A'+String.fromCharCode(0);el.dispatchEvent(new Event('input',{bubbles:true}))})
 assert.equal(await save.isDisabled(),true)
 assert.equal(await page.locator('#crdText').getAttribute('aria-invalid'),'true')
 assert.match(await page.locator('#crdIntegrity').textContent(),/Caratteri non validi/)
 assert.equal(await page.evaluate(()=>window.puts()),0)
 await page.fill('#crdText','{title: Nuovo}\n{artist: Autore sintetico}\n{key: D}\n[D]Testo <img src=x> [NonAccordo]Prova')
 assert.equal(await save.isEnabled(),true)
 assert.equal(await page.locator('#crdText').getAttribute('aria-invalid'),'false')
 if(width<1024)await page.getByRole('button',{name:'Anteprima',exact:true}).click()
 assert.match(await page.locator('.crd-preview article').textContent(),/Testo <img src=x>/)
 assert.equal(await page.locator('.crd-preview article img').count(),0)
 assert.match(await page.locator('.crd-preview article b').first().innerText(),/D/)
 assert.equal(await page.locator('.crd-preview h3').textContent(),'Nuovo')
 assert.equal(await page.locator('.crd-preview small').textContent(),'Autore sintetico · D')
 assert.match(await page.locator('.crd-preview aside').textContent(),/NonAccordo/)
 assert.match(await page.locator('.crd-preview article b').last().textContent(),/NonAccordo/)
 assert.equal(await save.isEnabled(),true)
 if(width<1024)await page.getByRole('button',{name:'Testo',exact:true}).click()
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
 assert.doesNotMatch(await page.evaluate(()=>window.other()),/Nuovo/)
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
 await page.getByRole('button',{name:'Apri versione Git corrente'}).click()
 await page.getByRole('button',{name:'Esci senza salvare'}).click()
 await page.fill('#crdText','{title: Esito incerto}')
 await page.evaluate(()=>window.lose())
 await page.getByRole('button',{name:'Salva',exact:true}).click()
 await page.waitForFunction(()=>document.querySelector('.crd-editor-status').textContent.includes('Esito non confermato'))
 assert.equal(await page.getByRole('button',{name:'Salva',exact:true}).isDisabled(),true)
 assert.match(await page.inputValue('#crdText'),/Esito incerto/)
 assert.equal(await page.evaluate(()=>window.puts()),2)
 await page.getByRole('button',{name:'Verifica esito'}).click()
 await page.waitForFunction(()=>document.querySelector('.crd-editor-status').textContent.includes('Contenuto presente'))
 assert.match(await page.evaluate(()=>window.overlay()),/Esito incerto/)
 assert.equal(await page.evaluate(()=>window.puts()),2)
 await page.close()
 }
 console.log('EDITOR BROWSER OK')
} finally {await browser?.close();server?.close();fs.rmSync(dir,{recursive:true,force:true})}
