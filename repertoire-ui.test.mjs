
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {createServer} from 'node:http'
import {chromium} from 'playwright-core'

const uuid=n=>'a003a003-0e61-4ba0-9c31-'+String(n).padStart(12,'0')
const [east,west,south,north,song,extra,added]=[1,2,3,4,5,6,7].map(uuid)

function collection(collectionId,label,entries){
  const catalog=[],sources={}
  for(const [id,title,body] of entries){
    const path=`songs/${id}.crd`
    catalog.push({id,title,path})
    sources[path]=`{title:${title}}\n[C]${body}\n`
  }
  return {collectionId,label,catalog,sources}
}

const filler=Array.from({length:60},(_,i)=>[
  uuid(100+i),
  `Orbita ${String(i).padStart(2,'0')}`,
  'Studio'
])

const A=[
  collection(east,'Est',[
    [song,'Orbita','Corallo'],
    [extra,'Extra','Ritiro'],
    ...filler
  ]),
  collection(west,'Ovest',[
    [song,'Orbita','Basalto']
  ]),
  collection(south,'Sud',[])
]

const B=[
  collection(west,'Ovest',[
    [song,'Orbita','Basalto']
  ]),
  collection(north,'Nord',[]),
  collection(east,'Est nuova',[
    [song,'Orbita','Ambra'],
    [added,'Nuovo','Granito'],
    ...filler
  ])
]

const snapshot={
  schemaVersion:1,
  repertoireRevision:2,
  sourceRevision:'a'.repeat(40),
  collections:B
}

const root=fs.mkdtempSync('.repertoire-ui-')
let browser,server

try{
  for(const p of [
    'web','metadata.ts','collections.ts',
    'repertoire-loader.ts','repertoire.ts',
    'music.ts','main.ts','playlist-ui.ts',
    'playlists.ts','preferences.ts',
    'playlist-store.ts','wake.ts',
    'style.css','index.html','package.json',
    'build-web.mjs'
  ])fs.cpSync(p,join(root,p),{recursive:true})

  const buildFile=join(root,'build-web.mjs')
  const buildCode=fs.readFileSync(buildFile,'utf8')
  assert.ok(buildCode.includes('const extra = {}'))
  fs.writeFileSync(buildFile,buildCode.replace('const extra = {}','const extra = {PLAYLIST_SIMULATION:true}'))

  fs.appendFileSync(join(root,'main.ts'),`
Object.assign(window,{
  testStage:(s:unknown)=>repertoire.stage(s as Parameters<typeof repertoire.stage>[0]),
  testPending:()=>repertoire.hasPending(),
  testActivate:()=>activateRepertoireInLibrary()
})
`)

  fs.writeFileSync(
    join(root,'build-input.json'),
    JSON.stringify({collections:A,playlistSnapshot:JSON.stringify({version:1,playlists:[{id:uuid(8),title:'Sequenza prova',songs:[{collectionId:east,songId:song},{collectionId:east,songId:extra},{collectionId:west,songId:song},{collectionId:east,songId:song}]}]}),preferenceSnapshot:JSON.stringify({version:1,preferences:[{collectionId:east,songId:song,transpose:-2,scrollPxPerSecond:35},{collectionId:west,songId:song,transpose:3}]})})
  )

  execFileSync(process.execPath,['build-web.mjs'],{
    cwd:root,
    env:{
      ...process.env,
      REPERTOIRE_BUILD_INPUT:'build-input.json'
    },
    stdio:'inherit'
  })

  const mime={
    js:'text/javascript',
    html:'text/html',
    css:'text/css',
    png:'image/png',
    webmanifest:'application/manifest+json'
  }

  server=createServer((req,res)=>{
    const path=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
    if(path.includes('..')||path==='sw.js')
      return res.writeHead(404).end()

    const file=join(root,'dist-web',path)
    if(!fs.existsSync(file)||!fs.statSync(file).isFile())
      return res.writeHead(404).end()

    res.writeHead(200,{
      'Content-Type':mime[path.split('.').pop()]||'application/octet-stream',
      'Cache-Control':'no-store'
    }).end(fs.readFileSync(file))
  })

  await new Promise(r=>server.listen(0,'127.0.0.1',r))

  browser=await chromium.launch({
    executablePath:process.env.CHROMIUM||'/usr/bin/chromium'
  })

  for(const width of [360,768,1280]){
    const ctx=await browser.newContext({
      viewport:{width,height:720},
      serviceWorkers:'block'
    })

    try{
      const page=await ctx.newPage()
      page.setDefaultTimeout(12000)

      await page.goto(
        'http://127.0.0.1:'+server.address().port+'/'
      )

      await page.waitForFunction(
        ()=>typeof window.testStage==='function'
      )

      const ids=()=>page.locator('#collection option')
        .evaluateAll(os=>os.map(o=>o.value))

      const rows=()=>page.locator('#results button')
        .evaluateAll(bs=>bs.map(b=>b.value))

      const read=id=>page.evaluate(id=>
        Array.from(document.querySelectorAll('#results button'))
          .find(b=>b.value===id).click(),id)

      const pending=()=>page.evaluate(()=>window.testPending())

      assert.deepEqual(await ids(),[east,west,south])

      await page.fill('#query','Orbita')
      await page.evaluate(()=>scrollTo(0,350))

      const offset=await page.evaluate(()=>scrollY)
      assert.ok(offset>0)

      await read(song)
      await page.waitForSelector('main:visible')
      assert.match(await page.textContent('article'),/Corallo/)

      await page.evaluate(s=>window.testStage(s),snapshot)

      assert.equal(await pending(),true)
      assert.equal(await page.evaluate(()=>window.testActivate()),false)
      assert.match(await page.textContent('article'),/Corallo/)
      assert.deepEqual(await ids(),[east,west,south])

      await page.getByRole('button',{name:'Libreria',exact:true}).click()
      await page.waitForSelector('#catalog:visible')
      await page.waitForFunction(()=>!window.testPending())

      assert.deepEqual(await ids(),[west,north,east])
      assert.equal(await page.inputValue('#collection'),east)
      assert.equal(
        await page.locator('#collection option:checked').textContent(),
        'Est nuova'
      )
      assert.equal(await page.inputValue('#query'),'Orbita')
      assert.equal(await page.evaluate(()=>scrollY),offset)

      assert.ok(!(await rows()).includes(extra))
      assert.ok((await rows()).includes(added))

      await read(song)
      await page.waitForSelector('main:visible')
      assert.match(await page.textContent('article'),/Ambra/)

      await page.getByRole('button',{name:'Libreria',exact:true}).click()
      await page.waitForSelector('#catalog:visible')

      await page.selectOption('#collection',west)
      await read(song)
      await page.waitForSelector('main:visible')
      assert.match(await page.textContent('article'),/Basalto/)

      await page.getByRole('button',{name:'Libreria',exact:true}).click()
      await page.waitForSelector('#catalog:visible')

      await page.selectOption('#collection',north)
      assert.deepEqual(await rows(),[])

      const rejected=await page.evaluate(s=>{
        try{
          window.testStage({...s,collections:[]})
          return false
        }catch{
          return true
        }
      },snapshot)

      assert.equal(rejected,true)
      assert.equal(await pending(),false)
      assert.deepEqual(await ids(),[west,north,east])

      await page.selectOption('#collection',east)
      await read(song)
      await page.waitForSelector('main:visible')
      assert.match(await page.textContent('article'),/Ambra/)

      console.log(width,'DL01-DL05, DL10 OK')
      const click=name=>page.getByRole('button',{
        name,exact:true
      }).click()

      const listRow=n=>page.locator('#lists button')
        .filter({hasText:new RegExp('^'+n+'\\. ')})

      const values=async(t,v)=>{
        assert.equal(Number(await page.textContent('#reset')),t)
        assert.equal(await page.inputValue('input[type=range]'),String(v))
        assert.equal(await page.textContent('#play'),'Avvia')
      }

      await page.reload()
      await page.waitForFunction(()=>typeof window.testStage==='function')
      assert.deepEqual(await ids(),[east,west,south])

      // DL06 - Continuita della playlist
      await click('Playlist')
      await click('Sequenza prova \u00b7 4')
      await listRow(1).click()
      await page.waitForSelector('main:visible')
      assert.match(await page.textContent('article'),/Corallo/)
      await values(-2,35)

      await page.evaluate(s=>window.testStage(s),snapshot)
      assert.equal(await pending(),true)
      assert.equal(await page.evaluate(()=>window.testActivate()),false)

      await click('Successivo \u203a')
      assert.match(await page.textContent('article'),/Ritiro/)
      assert.match(await page.textContent('#sequence'),/2 \/ 4/)
      assert.equal(await pending(),true)

      await click('Successivo \u203a')
      assert.match(await page.textContent('article'),/Basalto/)
      await values(3,28)
      assert.equal(await pending(),true)

      await click('Libreria')
      await page.waitForSelector('#catalog:visible')
      assert.equal(await pending(),false)

      console.log(width,'DL06 OK')

      // DL08 - Riferimento ritirato conservato
      await click('Playlist')
      await click('Sequenza prova \u00b7 4')

      assert.equal(await listRow(2).isDisabled(),true)
      const orphan=await listRow(2).textContent()
      assert.ok(orphan.includes('Non disponibile'))
      assert.ok(orphan.includes(east))
      assert.ok(orphan.includes(extra))

      console.log(width,'DL08 OK')

      // DL09 - Preferenze conservate e isolate
      await listRow(1).click()
      assert.match(await page.textContent('article'),/Ambra/)
      await values(-2,35)

      await click('Successivo \u203a')
      assert.match(await page.textContent('#sequence'),/3 \/ 4/)
      assert.match(await page.textContent('article'),/Basalto/)
      await values(3,28)

      await click('Successivo \u203a')
      assert.match(await page.textContent('#sequence'),/4 \/ 4/)
      assert.match(await page.textContent('article'),/Ambra/)
      await values(-2,35)

      console.log(width,'DL09 OK')

      // DL07 - Protezione della bozza
      await page.reload()
      await page.waitForFunction(()=>typeof window.testStage==='function')
      await click('Impostazioni')
      await click('Simula accesso')
      await page.getByText('Sessione attiva',{exact:false})
        .filter({visible:true}).first().waitFor()

      await click('Playlist')
      await click('Sequenza prova \u00b7 4')
      await click('Modifica')
      await page.fill('#lists input','Bozza locale')

      await page.evaluate(s=>window.testStage(s),snapshot)
      await click('Libreria')
      await page.waitForSelector('#catalog:visible')

      assert.equal(await pending(),true)
      assert.equal(await page.evaluate(()=>window.testActivate()),false)
      assert.deepEqual(await ids(),[east,west,south])

      await click('Playlist')
      await click('Riprendi bozza')
      assert.equal(await page.inputValue('#lists input'),'Bozza locale')

      await click('Scarta')
      await click('Scarta bozza')
      await click('Libreria')
      await page.waitForSelector('#catalog:visible')

      assert.equal(await pending(),false)
      assert.deepEqual(await ids(),[west,north,east])

      console.log(width,'DL07 OK')

      // DL11 - Cronologia da playlist a lettore
      await page.reload()
      await page.waitForFunction(()=>typeof window.testStage==='function')

      await read(song)
      assert.match(await page.textContent('article'),/Corallo/)
      await click('Playlist')

      await page.evaluate(s=>window.testStage(s),snapshot)
      assert.equal(await pending(),true)

      await page.goBack()
      await page.waitForSelector('main:visible')
      assert.match(await page.textContent('article'),/Corallo/)
      assert.equal(await pending(),true)
      assert.deepEqual(await ids(),[east,west,south])

      await click('Libreria')
      await page.waitForSelector('#catalog:visible')
      assert.equal(await pending(),false)

      await read(song)
      assert.match(await page.textContent('article'),/Ambra/)

      console.log(width,'DL11 OK')
    }finally{
      await ctx.close()
    }
  }

}finally{
  await browser?.close()
  if(server)await new Promise(r=>server.close(r))
  fs.rmSync(root,{recursive:true,force:true})
}
