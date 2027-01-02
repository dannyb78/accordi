// I03/I06 #76: browser sintetico, nessuna richiesta reale.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {build} from 'vite'
import {chromium} from 'playwright-core'
const dir=fs.mkdtempSync('.import-browser-')
let browser,server
try{
 fs.writeFileSync(dir+'/index.html','<html lang="it"><meta name="viewport" content="width=device-width, initial-scale=1"><div id="anchor"></div><script type="module" src="/entry.ts"></script></html>')
 fs.writeFileSync(dir+'/entry.ts',"import '../import-browser-fixture.ts'")
 await build({root:dir,configFile:false,build:{outDir:'dist'}})
 server=createServer((req,res)=>{
  const path=req.url==='/'?'index.html':req.url.slice(1).split('?')[0]
  const file=dir+'/dist/'+path
  if(!fs.existsSync(file))return res.writeHead(404).end()
  res.setHeader('Content-Type',path.endsWith('.js')?'text/javascript':path.endsWith('.css')?'text/css':'text/html')
  res.end(fs.readFileSync(file))
 })
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'})
 for(const width of [360,768,1280]){
  const page=await browser.newPage({viewport:{width,height:800}})
  const errors=[];page.on('pageerror',error=>errors.push(String(error)))
  await page.goto('http://127.0.0.1:'+server.address().port)
  assert.ok(await page.locator('#importCrd').isHidden())
  await page.evaluate(()=>{window.testImport.login();window.testImport.stale()})
  await page.getByRole('button',{name:'Importa brano'}).click()
  const modal=page.locator('#crdImport')
  assert.ok(await modal.isVisible())
  const file={name:'Nuovo.CHO',mimeType:'text/plain',buffer:Buffer.from('{title: Nuovo}\r\n[C]Testo <img src=x>\r\n')}
  await modal.locator('input[type=file]').setInputFiles(file)
  await modal.getByText('File originale: Nuovo.CHO',{exact:false}).waitFor()
  assert.equal(await modal.locator('input[type=text]').inputValue(),'Nuovo.crd')
  assert.equal(await page.evaluate(()=>window.testImport.puts()),0)
  assert.ok(await modal.getByRole('button',{name:'Importa e distribuisci'}).isDisabled())
  await modal.getByRole('button',{name:'Verifica file e destinazione'}).click()
  await modal.getByText('Nessun duplicato bloccante',{exact:false}).waitFor()
  assert.match(await modal.locator('article').textContent(),/Testo <img src=x>/)
  assert.equal(await modal.locator('img').count(),0)
  assert.ok(await modal.getByRole('button',{name:'Importa e distribuisci'}).isDisabled())
  await modal.getByLabel('Confermo diritti di caricamento utilizzo e distribuzione').check()
  await modal.getByRole('button',{name:'Importa e distribuisci'}).click()
  await modal.getByText('Caricato su GitHub',{exact:false}).waitFor()
  assert.equal(await page.evaluate(()=>window.testImport.puts()),1)
  assert.equal(await page.evaluate(()=>window.testImport.exists()),true)
  assert.ok(await modal.getByRole('button',{name:'Importa e distribuisci'}).isDisabled())
  await modal.getByRole('button',{name:'Verifica disponibilità'}).click()
  await modal.getByText('Distribuzione non confermata',{exact:false}).waitFor()
  // Il vecchio UUID allo stesso percorso non dimostra l'avvenuta distribuzione.
  await modal.getByRole('button',{name:'‹ Libreria'}).click()
  await page.evaluate(()=>window.testImport.snapshot())
  await page.getByRole('button',{name:'Importa brano'}).click()
  await modal.getByText('Disponibile nel repertorio aggiornato',{exact:false}).waitFor()
  assert.ok(await modal.getByRole('button',{name:'Nuova importazione'}).isEnabled())
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'nessun overflow su '+width)
  await modal.getByRole('button',{name:'‹ Libreria'}).click()
  assert.ok(await modal.isHidden())
  assert.deepEqual(errors,[])
  await page.close()
 }
 // Risposta persa: nessun cambio candidato o retry dopo chiusura/riapertura.
 const page=await browser.newPage({viewport:{width:360,height:800}})
 await page.goto('http://127.0.0.1:'+server.address().port)
 await page.evaluate(()=>{window.testImport.login();window.testImport.lost()})
 await page.getByRole('button',{name:'Importa brano'}).click()
 const modal=page.locator('#crdImport')
 await modal.locator('input[type=file]').setInputFiles({name:'Nuovo.crd',mimeType:'text/plain',buffer:Buffer.from('{title: Nuovo}\n[C]Testo sintetico')})
 await modal.getByText('File originale: Nuovo.crd',{exact:false}).waitFor()
 await modal.getByRole('button',{name:'Verifica file e destinazione'}).click()
 await modal.getByText('Nessun duplicato bloccante',{exact:false}).waitFor()
 await modal.getByLabel('Confermo diritti di caricamento utilizzo e distribuzione').check()
 await modal.getByRole('button',{name:'Importa e distribuisci'}).click()
 await modal.getByText('Esito non confermato:',{exact:false}).waitFor()
 assert.ok(await modal.locator('input[type=file]').isDisabled())
 assert.ok(await modal.getByRole('button',{name:'Verifica file e destinazione'}).isDisabled())
 page.once('dialog',d=>d.accept())
 await modal.getByRole('button',{name:'‹ Libreria'}).click()
 await page.getByRole('button',{name:'Importa brano'}).click()
 assert.ok(await modal.getByRole('button',{name:'Importa e distribuisci'}).isDisabled())
 await modal.getByRole('button',{name:'Verifica esito'}).click()
 await modal.getByText('File presente, commit non attribuibile',{exact:false}).waitFor()
 assert.equal(await page.evaluate(()=>window.testImport.puts()),1)
 await page.close()
 console.log('IMPORT BROWSER / PREVIEW / CREATE ONLY / VIEWPORT OK')
}finally{
 await browser?.close()
 if(server)await new Promise(ok=>server.close(ok))
 fs.rmSync(dir,{recursive:true,force:true})
}
