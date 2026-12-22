import fs from 'node:fs'
import { build } from 'vite'
import { metadata } from './metadata.ts'

// Dati di prova originali. Nessun accesso al registro o ai CRD locali.
const demo = [
  ['demo-01', 'songs/prova-breve.crd',
    '{title: Passi di carta}\n{artist: Demo}\n{key: D}\n[D/F#]Quattro fogli [G]sul balcone\n'],
  ['demo-02', 'songs/prova-lunga.crd',
    '{title: Città di vetro}\n{key: C}\n' +
    Array.from({length: 80}, (_, i) => '[C]Finestra ' + (i + 1) + ' [G]sulla sera\n').join('')]
]
const catalog = demo.map(([id,path,raw]) => ({id, ...metadata(path,raw)}))
const files = Object.fromEntries(demo.map(([,path,raw]) => [path,raw]))
if (!catalog.length || Object.keys(files).length !== catalog.length ||
    new Set(catalog.map(song => song.id)).size !== catalog.length)
  throw Error('Catalogo demo vuoto o duplicato')

await build({
  configFile: false, // vite.config.mjs genera l’intero repertorio locale
  publicDir: false,
  base: './',
  plugins: [{
    name: 'installazione-web',
    generateBundle() {
      for (const fileName of ['manifest.webmanifest','icon-192.png','icon-512.png'])
        this.emitFile({ type:'asset', fileName, source:fs.readFileSync('web/'+fileName) })
    },
    transformIndexHtml(html) {
      // Il template condiviso usa un head implicito.
      if (!html.includes('</title>')) throw Error('Titolo HTML assente')
      return html.replace('</title>', `</title>
<link rel="manifest" href="./manifest.webmanifest">
<link rel="icon" href="./icon-192.png" type="image/png">
<meta name="theme-color" content="#12353b">`)
    }
  }],
  define: { SONG_CATALOG: JSON.stringify(catalog), SONG_CRDS: JSON.stringify(files) },
  build: { outDir: 'dist-web', emptyOutDir: true }
})
