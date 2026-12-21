import { generate } from "./catalog.mjs"
import fs from 'node:fs'
const paths = JSON.parse(fs.readFileSync('sample.json','utf8'))
const files = Object.fromEntries(paths.map(path => ['./'+path,fs.readFileSync(path,'utf8')]))
const catalog = generate()
export default {
  define: { SAMPLE_CRDS: JSON.stringify(files), SONG_CATALOG: JSON.stringify(catalog) },
  plugins: [{
    name: 'catalogo',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'catalog.json', source: JSON.stringify(catalog, null, 2) + '\n' })
    }
  }]
}
