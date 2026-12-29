import { createHash } from 'node:crypto'
import fs from 'node:fs'
import { build } from 'vite'
import { metadata } from './metadata.ts'

// Dati di prova originali. Nessun accesso al registro o ai CRD locali.
const official = process.argv.includes('--official')
const release = process.argv.includes('--release')
if (official && release) throw Error('Modalità release incompatibili')
const appRelease = {
  ...(official ? {version: process.env.APP_VERSION, buildId: process.env.CHORDS_RELEASE} : {}),
  revision: process.env.APP_REVISION || 'local',
  dataRevision: process.env.DATA_REVISION || '',
  builtAt: process.env.APP_BUILD_TIME || new Date().toISOString()
}
const demo = [
  ['demo-01', 'songs/prova-breve.crd',
    '{title: Passi di carta}\n{artist: Demo}\n{key: D}\n[D/F#]Quattro fogli [G]sul balcone\n[A]\n[Am]Parole [E]in chiaro\n\n{comment:Nota di prova}\n'],
  ['demo-02', 'songs/prova-lunga.crd',
    '{title: Città di vetro}\n' +
    Array.from({length: 80}, (_, i) => '[C]Finestra ' + (i + 1) + ' [G]sulla sera\n').join('')]
]
const catalog = demo.map(([id,path,raw]) => ({id, ...metadata(path,raw)}))
const files = Object.fromEntries(demo.map(([,path,raw]) => [path,raw]))
if (!catalog.length || Object.keys(files).length !== catalog.length ||
    new Set(catalog.map(song => song.id)).size !== catalog.length)
  throw Error('Catalogo demo vuoto o duplicato')

const input = process.env.REPERTOIRE_BUILD_INPUT ? JSON.parse(fs.readFileSync(process.env.REPERTOIRE_BUILD_INPUT, 'utf8')) : undefined
if (input && (!Array.isArray(input.collections) || !input.collections.length)) throw Error('Invalid build input')
if (official && (!process.env.APP_VERSION || !process.env.CHORDS_RELEASE || !input || input.persistentRepertoire !== true ||
    typeof input.repertoireBaseUrl !== 'string' || typeof input.playlistSnapshot !== 'string' ||
    typeof input.preferenceSnapshot !== 'string'))
  throw Error('Configurazione ufficiale incompleta: usare build-release.mjs')
const extra = {}
if (input) {
  if(input.packageRepertoire===true && !release) {
    if(input.persistentRepertoire!==true || typeof input.repertoireInitialText!=='string' || !input.repertoireInitialManifest)
      throw Error('Fallback pacchetti incompleto')
    extra.PACKAGE_REPERTOIRE=true
    extra.REPERTOIRE_INITIAL_TEXT=JSON.stringify(input.repertoireInitialText)
    extra.REPERTOIRE_INITIAL_MANIFEST=JSON.stringify(input.repertoireInitialManifest)
  }
  if (input.persistentRepertoire === true && !release) extra.PERSISTENT_REPERTOIRE = true
  if (input.repertoireBaseUrl !== undefined && !release) {
    const url = new URL(input.repertoireBaseUrl)
    const loopback = url.hostname === '127.0.0.1' || url.hostname === 'localhost' || url.hostname === '[::1]'
    if (input.persistentRepertoire !== true || typeof input.playlistSnapshot !== 'string' ||
        typeof input.repertoireBaseUrl !== 'string' || (url.protocol !== 'https:' && !(url.protocol === 'http:' && loopback)) ||
        url.username || url.password || url.search || url.hash || !url.pathname.endsWith('/'))
      throw Error('Invalid repertoire sync configuration')
    extra.REPERTOIRE_BASE_URL = JSON.stringify(url.href)
  }
  if (typeof input.playlistSnapshot === 'string') extra.PLAYLIST_SNAPSHOT = JSON.stringify(input.playlistSnapshot)
  if (typeof input.preferenceSnapshot === 'string') extra.PREFERENCE_SNAPSHOT = JSON.stringify(input.preferenceSnapshot)
  if (input.playlistAdmin === true) extra.PLAYLIST_ADMIN = true
  if (input.liveSharedData === true) extra.LIVE_SHARED_DATA = true
}

await build({
  configFile: false, // Un solo builder PWA
  publicDir: false,
  base: './',
  plugins: [{
    name: 'installazione-web',
    transform(code,id) {
      if ((release || official) && id === '\0vite/modulepreload-polyfill.js') {
        fs.mkdirSync('dist/m07',{recursive:true})
        fs.writeFileSync('dist/m07/polyfill.js',code)
      }
    },
    generateBundle() {
      for (const fileName of ['offline.js','manifest.webmanifest','icon-192.png','icon-512.png']) {
        let source = fs.readFileSync('web/'+fileName)
        if (official && input.fixtureRelease === true && fileName === 'manifest.webmanifest') {
          const manifest = JSON.parse(source)
          manifest.name = 'Chords Viewer Test I03'
          manifest.short_name = 'Accordi Test I03'
          source = Buffer.from(JSON.stringify(manifest))
        }
        this.emitFile({ type:'asset', fileName, source })
      }
    },
    transformIndexHtml(html) {
      // Il template condiviso usa un head implicito.
      if (!html.includes('</title>')) throw Error('Titolo HTML assente')
      const count = '<div role="status" id="count"'
      if (!html.includes(count)) throw Error('Contatore catalogo assente')
      if (official) {
        const list = '<div id="results" class="inner"></div>'
        if (!html.includes(list)) throw Error('Catalogo assente')
        html = html.replace(list,list+`<footer class="inner">
          <small>Chords Viewer · GPL-2.0-only · Senza garanzia nei limiti di legge.
          <a href="./avvisi.txt" download>Licenze e crediti</a> ·
          <a href="./sorgenti.zip" download>Codice sorgente</a> (online).</small>
          <details><summary>Privacy e dati locali</summary>
          Il browser conserva software, repertorio e dati condivisi per l’uso offline.
          GitHub può registrare gli indirizzi IP. I diritti sui brani restano dei rispettivi titolari.
          La cancellazione dei dati del sito elimina le copie locali e può interessare altri progetti sulla stessa origine.
          <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement">Privacy GitHub</a>
          · <a href="https://github.com/dannyb78">Gestore</a></details>
        </footer>`)
      }
      if (release) {
        const list = '<div id="results" class="inner"></div>'
        if (!html.includes(list)) throw Error('Catalogo assente')
        html = html.replace(list,list+`<footer class="inner">
          <small>Chords Viewer · GPL-2.0-only · Senza garanzia nei limiti di legge.
          <a href="./avvisi.txt" download>Licenze e crediti</a> ·
          <a href="./sorgenti.zip" download>Codice sorgente</a> (online)</small>
          <details><summary>Privacy e dati locali</summary>
          Demo di dannyb78 senza login o analitiche. GitHub Pages registra gli indirizzi IP
          per sicurezza. Il browser salva i due esercizi e il lettore per l’uso offline.
          Per rimuoverli cancella i dati del sito dannyb78.github.io, tenendo conto
          che questo può interessare anche altri progetti sulla stessa origine.
          <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement">Privacy GitHub</a>
          · <a href="https://github.com/dannyb78">Gestore</a></details>
        </footer>`)
      }
      return html.replace(count, '<small id="offline" role="status"></small>'+count)
        .replace('</title>', `</title>
<script type="module" src="./offline.js"></script>
<link rel="manifest" href="./manifest.webmanifest">
<link rel="icon" href="./icon-192.png" type="image/png">
<meta name="theme-color" content="#12353b">`)
    }
  }],
  define: { PACKAGE_REPERTOIRE: false, REPERTOIRE_INITIAL_TEXT: JSON.stringify(''), REPERTOIRE_INITIAL_MANIFEST: 'null', PERSISTENT_REPERTOIRE: false, REPERTOIRE_BASE_URL: JSON.stringify(''), ...extra, APP_RELEASE: JSON.stringify(JSON.stringify(appRelease)), SONG_COLLECTIONS: JSON.stringify(input ? input.collections : [{
    collectionId:'5bd965e1-67ca-4944-ae2f-77edfcbee8a8', label:'Raccolta test', catalog, sources:files
  }]) },
  build: { outDir: 'dist-web', emptyOutDir: true }
})

// Impronte calcolate dopo le trasformazioni di Vite.
const digest = data => createHash('sha256').update(data).digest('base64')
const root = 'dist-web/'
const paths = fs.readdirSync(root,{recursive:true}).map(p=>p.replaceAll('\\','/')).sort()
const resources = {}
for (const path of paths) {
  if (path === 'assets') continue
  if (!/^(index\.html|offline\.js|manifest\.webmanifest|icon-(192|512)\.png|assets\/index-[\w-]+\.(js|css))$/.test(path))
    throw Error('Risorsa web inattesa: '+path)
  resources[path] = 'sha256-'+digest(fs.readFileSync(root+path))
}
if (Object.keys(resources).length !== 7) throw Error('Risorse incomplete')
const worker = fs.readFileSync('web/sw.js','utf8')
const config = JSON.stringify(resources)
fs.writeFileSync(root+'sw.js', 'const integrity = '+config+'\nconst revision = '+
  JSON.stringify(digest(config+worker+(process.env.CHORDS_RELEASE || '')))+'\n'+worker)
