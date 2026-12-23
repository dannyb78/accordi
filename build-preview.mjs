// Costruisce una Preview locale. Le playlist richiedono un opt-in esplicito.
import fs from 'node:fs'
import { join, resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { loadCollections } from './collections.mjs'

const source = resolve(process.argv[2] || '.')
const revision = process.argv[3]
const withPlaylists = process.argv.includes('--playlists')
const withPreferences = process.argv.includes('--preferences')
if (withPreferences && !withPlaylists) throw Error('Preferenze richiedono --playlists')
const liveData = process.argv.includes('--live-data')
if (liveData && !withPreferences) throw Error('Dati live richiedono --preferences')
if (process.argv.slice(4).some(arg=>!['--playlists','--preferences','--live-data'].includes(arg))) throw Error('Opzione Preview inattesa')
if (!/^[0-9a-f]{40}$/.test(revision || '')) throw Error('Indicare il commit dati completo')
const registry = join(source,'song-ids.json')
const original = fs.readFileSync(registry)
const config = JSON.parse(fs.readFileSync(join(source,'collections.json')))
if (config.length !== 1 || config[0].root !== '.' ||
    config[0].collectionId !== 'e30de93f-54af-498e-9038-b7e550426937')
  throw Error('La Preview ammette solo la raccolta di prova approvata')
// Non mutare la sorgente. Eventuali nuovi ID richiedono un commit prima della build.
const tmp = fs.mkdtempSync('.preview-')
try {
  for (const name of ['songs','collections.json','song-ids.json'])
    fs.cpSync(join(source,name),join(tmp,name),{recursive:true})
  const collections = loadCollections(tmp)
  if (!original.equals(fs.readFileSync(join(tmp,'song-ids.json'))))
    throw Error('Registro incompleto: generare e committare song-ids.json con AC01')
  for (const name of ['web','metadata.ts','collections.ts','music.ts','main.ts',...(fs.existsSync('preferences.ts') ? ['preferences.ts'] : []),...(fs.existsSync('playlist-ui.ts') ? ['playlist-ui.ts','playlists.ts','playlist-store.ts'] : []),'wake.ts','style.css','index.html','package.json'])
    fs.cpSync(name,join(tmp,name),{recursive:true})
  const replace = (text,from,to)=>{
    if (!text.includes(from)) throw Error('Pipeline v0.6a inattesa')
    return text.replace(from,()=>to)
  }
  let script=fs.readFileSync('build-web.mjs','utf8')
  const binding=/SONG_COLLECTIONS: JSON\.stringify\(\[\{[\s\S]*?\}\]\)/
  if (!binding.test(script)) throw Error('Binding dati inatteso')
  script=script.replace(binding,()=> 'SONG_COLLECTIONS: '+JSON.stringify(JSON.stringify(collections)))
  if (withPlaylists) {
    // La revisione dati deve comprendere il JSON valido; mai ripiegare sul main corrente.
    if (!fs.existsSync('playlist-store.ts') || !fs.lstatSync(join(source,'playlists.json')).isFile())
      throw Error('Codice o snapshot playlist assenti')
    const {readPlaylists,serializePlaylists} = await import('./playlists.ts')
    const snapshot = serializePlaylists(readPlaylists(fs.readFileSync(join(source,'playlists.json'),'utf8')))
    script = replace(script,'define: {','define: { PLAYLIST_ADMIN:true, PLAYLIST_SNAPSHOT:'+JSON.stringify(JSON.stringify(snapshot))+',')
  }
  if (withPreferences) {
    const file = join(source,'preferences.json')
    if (!fs.lstatSync(file).isFile()) throw Error('Snapshot preferenze assente')
    const {readPreferences,serializePreferences} = await import('./preferences.ts')
    const music = serializePreferences(readPreferences(fs.readFileSync(file,'utf8')))
    script = replace(script,'define: {','define: { PREFERENCE_SNAPSHOT:'+JSON.stringify(JSON.stringify(music))+',')
  }
  if (liveData) script = replace(script,'define: {','define: { LIVE_SHARED_DATA:true,')
  fs.writeFileSync(join(tmp,'build-web.mjs'),script)
  const manifest=join(tmp,'web/manifest.webmanifest')
  const m=JSON.parse(fs.readFileSync(manifest))
  m.name='Chords Viewer Preview'
  m.short_name='Accordi Preview'
  fs.writeFileSync(manifest,JSON.stringify(m,null,2))
  const html=join(tmp,'index.html')
  fs.writeFileSync(html,replace(replace(fs.readFileSync(html,'utf8'),
    'Chords Viewer · Catalogo','Chords Viewer Preview · Catalogo'),
    'CHORDS VIEWER</div>','CHORDS VIEWER PREVIEW</div>') .replace('</section>', `<footer class="inner"><small>Build pubblica di prova · ${revision.slice(0,7)} ·
    <a href="./avvisi.txt">Licenze e crediti</a> · <a href="./sorgenti.zip">Sorgenti</a>.
    Cache locale del repertorio. GitHub Pages registra gli IP. <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement">Privacy GitHub</a>.
    I diritti sui brani restano dei rispettivi titolari.</small></footer></section>`))
  // La demo alla radice può controllare il primo accesso alla sottocartella.
  // Attendere la registrazione Preview, non navigator.serviceWorker.ready della demo.
  const offline=join(tmp,'web/offline.js')
  fs.writeFileSync(offline,replace(fs.readFileSync(offline,'utf8'),
    'const ready = await navigator.serviceWorker.ready',`const deadline = Date.now()+14000
    while (registration.active?.state !== 'activated') {
      if (Date.now() >= deadline) throw Error('Worker Preview non attivo')
      await new Promise(resolve=>setTimeout(resolve,50))
    }
    const ready = registration`))
  const appRevision = execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()
  // Consente timestamp fissi nei test sintetici; le build normali usano sempre l'ora reale.
  const appBuildTime = process.env.APP_BUILD_TIME || new Date().toISOString()
  execFileSync(process.execPath,['build-web.mjs'],{cwd:tmp,env:{
    ...process.env,
    CHORDS_RELEASE:process.env.CHORDS_RELEASE || revision,
    APP_REVISION:appRevision,
    DATA_REVISION:revision,
    APP_BUILD_TIME:appBuildTime
  },stdio:'inherit'})
  fs.rmSync('dist/preview',{recursive:true,force:true})
  fs.mkdirSync('dist',{recursive:true})
  fs.renameSync(join(tmp,'dist-web'),'dist/preview')
  console.log('Preview:',collections[0].catalog.length,'brani, dati',revision)
} finally { fs.rmSync(tmp,{recursive:true,force:true}) }
