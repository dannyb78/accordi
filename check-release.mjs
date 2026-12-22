// Controllo locale M07. Non modifica dist-web/ e non concede licenze.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { join } from 'node:path'

const read = path => fs.readFileSync(path,'utf8')
const json = path => JSON.parse(read(path))
const lock = json('package-lock.json').packages
const runtime = Object.keys(lock).filter(key=>key && !lock[key].dev)
assert.deepEqual(runtime,['node_modules/chordsheetjs'],'Rivedere le dipendenze distribuite')
for (const [name,version,license] of [
  ['chordsheetjs','18.0.0','GPL-2.0-only'], ['vite','8.4.5','MIT']
]) {
  const dir = 'node_modules/'+name
  for (const data of [lock[dir],json(dir+'/package.json')]) {
    assert.equal(data.version,version,'Ripetere la verifica M07 per '+name)
    assert.equal(data.license,license)
  }
}

const root = 'dist-web'
const files = fs.readdirSync(root,{recursive:true}).map(path=>path.replaceAll('\\','/')).sort()
const data = []
for (const path of files) {
  const full = join(root,path)
  const stat = fs.lstatSync(full)
  if (path === 'assets' && stat.isDirectory()) continue
  assert(stat.isFile() && stat.nlink === 1,'Elemento inatteso nella demo')
  assert(/^(index\.html|offline\.js|sw\.js|manifest\.webmanifest|icon-(192|512)\.png|assets\/index-[\w-]+\.(js|css))$/.test(path),
    'Risorsa fuori elenco')
  data.push(fs.readFileSync(full))
}
assert.deepEqual(files.map(path=>path.replace(/^assets\/index-[\w-]+\./,'assets/index.')).sort(),
  ['assets','assets/index.css','assets/index.js','icon-192.png','icon-512.png',
   'index.html','manifest.webmanifest','offline.js','sw.js'])
const rows = json('song-ids.json')
const active = rows.filter(([,path])=>path !== null)
assert(active.length > 0)
function reject(value) {
  if (value && data.some(file=>file.includes(value)))
    throw Error('Possibile presenza di dati del repertorio. Verificare localmente senza pubblicare i dettagli.')
}
for (const [id,path] of rows) {
  reject(id)
  if (path === null) continue
  reject(path)
  reject(JSON.stringify(path).slice(1,-1))
  assert(/^songs\//.test(path) && !path.includes('\\') && !path.split('/').includes('..') && fs.lstatSync(path).isFile())
  const raw = read(path)
  if (raw.trim()) {
    reject(raw)
    reject(JSON.stringify(raw).slice(1,-1))
  }
}

const gpl = read('node_modules/chordsheetjs/LICENSE')
const mit = read('node_modules/vite/LICENSE.md').split('# Licenses of bundled dependencies')[0]
assert(gpl.includes('Version 2, June 1991') && gpl.includes('END OF TERMS AND CONDITIONS'))
assert(mit.includes('VoidZero') && mit.includes('THE SOFTWARE IS PROVIDED'))
const notices = [
  'Chords Viewer · Avvisi sui componenti di terzi',
  'ChordSheetJS 18.0.0 · Martijn Versluis · GPL-2.0-only',
  'https://github.com/martijnversluis/ChordSheetJS/tree/445f38ee269313be8ba7bc00aa4636af277075da',
  gpl, 'Vite 8.4.5 · modulepreload polyfill · MIT', mit
].join('\n\n')
fs.mkdirSync('dist/m07',{recursive:true})
fs.writeFileSync('dist/m07/THIRD-PARTY-NOTICES.txt',notices)
console.log('Controllo letterale completato su',active.length,'CRD. Avvisi locali in dist/m07/.')
