// Test completo I03 con l'archivio upstream fissato, su una fixture isolata.
// Non richiede Chromium, non usa repertori o API reali, non distribuisce.
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { applicationFiles } from './build-release.mjs'
import { fixture } from './release-fixture.mjs'
import { sha256 } from './release-input.mjs'

const root=path.dirname(fileURLToPath(import.meta.url))
if(process.argv.length!==3 && !(process.argv.length===4 && process.argv[3]==='--browser')) throw Error('Uso: node release-package.integration.mjs ARCHIVIO_UPSTREAM [--browser]')
const archive=path.resolve(process.argv[2])
const python=process.env.PYTHON || (process.platform==='win32'?'python':'python3')
const tmp=fs.mkdtempSync(path.join(root,'.pk-integration-'))
try {
  const app=path.join(tmp,'app'),data=path.join(tmp,'data'),reconstruct=path.join(tmp,'reconstruct')
  fs.mkdirSync(app)
  for(const name of applicationFiles) {
    const target=path.join(app,name)
    fs.mkdirSync(path.dirname(target),{recursive:true})
    fs.copyFileSync(path.join(root,name),target)
  }
  fs.symlinkSync(path.join(root,'node_modules'),path.join(app,'node_modules'),'junction')
  fixture(data)
  const build=(cwd,args=[])=>execFileSync(python,['prepare-official.py',data,archive,...args],{cwd,stdio:'inherit'})
  build(app)
  const site=path.join(app,'dist/release-test/site')
  assert.ok(!fs.existsSync(path.join(app,'dist/site')), 'Fixture non deve produrre dist/site')
  const release=JSON.parse(fs.readFileSync(path.join(site,'release.json')))
  assert.equal(release.config.mode,'fixture');assert.equal(Object.keys(release.files).length,10)
  const snapshot=tree=>new Map(fs.readdirSync(tree,{recursive:true}).map(n=>n.replaceAll('\\','/')).filter(n=>fs.statSync(path.join(tree,n)).isFile()).sort().map(n=>[n,sha256(fs.readFileSync(path.join(tree,n)))]))
  for(const [name,hash] of Object.entries(release.files)) assert.equal(snapshot(site).get(name),hash)
  execFileSync(python,['-c',`import sys
from zipfile import ZipFile
from pathlib import PurePosixPath
with ZipFile(sys.argv[1]) as z:
    names=z.namelist()
    assert not any('songs' in PurePosixPath(n).parts or n.endswith('.crd') or PurePosixPath(n).name in {'playlistSnapshot','playlists.json','preferences.json','song-ids.json','release-config.json'} for n in names)
    assert not any(b'Controllo PK' in z.read(n) for n in names)
    z.extractall(sys.argv[2])`,path.join(site,'sorgenti.zip'),reconstruct],{stdio:'inherit'})
  fs.symlinkSync(path.join(root,'node_modules'),path.join(reconstruct,'node_modules'),'junction')
  build(reconstruct,['--reconstruct'])
  assert.deepEqual(snapshot(path.join(reconstruct,'dist/reconstructed-site')),snapshot(site))
  console.log('PK-INTEGRATION OK: ZIP verificato, sorgenti ricostruiti, 11 file identici; nessun dato musicale nello ZIP')
  if(process.argv.includes('--browser')) {
    const {chromium}=await import('playwright-core')
    const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png','.txt':'text/plain; charset=utf-8','.zip':'application/zip','.json':'application/json'}
    const resources=new Map([...snapshot(site).keys()].map(n=>['/'+n,n]))
    resources.set('/','index.html')
    const server=http.createServer((req,res)=>{
      const name=resources.get(req.url)
      if(req.method!=='GET'||!name){res.writeHead(404).end();return}
      res.setHeader('Content-Type',types[path.extname(name)]||'application/octet-stream')
      res.end(fs.readFileSync(path.join(site,name)))
    })
    await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok)})
    const url='http://127.0.0.1:'+server.address().port+'/'
    let browser
    try {
      browser=await chromium.launch({executablePath:process.env.CHROMIUM || chromium.executablePath(),headless:true})
      const context=await browser.newContext()
      // La sola fixture simula rete repertorio indisponibile, senza chiamate esterne.
      await context.route('http://127.0.0.1:8765/**',route=>route.abort())
      const page=await context.newPage()
      await page.goto(url)
      await page.locator('#results button').filter({hasText:'Controllo PK'}).waitFor()
      await page.getByText('Disponibile offline',{exact:true}).waitFor({timeout:15000})
      const assertIdentity=async p=>{
        await p.locator('#settings').click()
        await p.getByText('Versione: '+release.config.version,{exact:true}).waitFor()
        await p.getByText('Identificativo build: '+release.config.buildId,{exact:true}).waitFor()
        await p.getByText('Revisione app: '+release.config.appRevision.slice(0,7),{exact:true}).waitFor()
        await p.getByText('Build (UTC): '+release.config.builtAt.replace('T',' ').replace(/\.\d+Z$/,' UTC'),{exact:true}).waitFor()
        await p.locator('#library').click()
      }
      await assertIdentity(page)
      for(const name of ['avvisi.txt','sorgenti.zip']) {
        assert.equal(await page.locator('a[href="./'+name+'"]').count(),1)
        const response=await context.request.get(url+name)
        assert.equal(response.status(),200)
        assert.equal(sha256(await response.body()),release.files[name])
      }
      await page.close()
      await context.setOffline(true)
      await new Promise(ok=>server.close(ok))
      const offline=await context.newPage()
      const response=await offline.goto(url)
      assert.ok(response?.ok())
      assert.ok(await offline.evaluate(()=>!!navigator.serviceWorker.controller))
      await assertIdentity(offline)
      await offline.locator('#results button').filter({hasText:'Controllo PK'}).click()
      assert.equal(await offline.locator('h1').innerText(),'Controllo PK')
      console.log('PK-BROWSER OK: avvisi e sorgenti online; avvio da worker e brano fallback offline con server fermo')
    } finally {await browser?.close();if(server.listening)await new Promise(ok=>server.close(ok))}
  }
} finally {fs.rmSync(tmp,{recursive:true,force:true})}
