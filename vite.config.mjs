import { generate } from "./catalog.mjs"
import fs from 'node:fs'
const catalog = generate()
const files = Object.fromEntries(catalog.map(({path}) => [path,fs.readFileSync(path,'utf8')]))
export default {
  define: { SONG_CRDS: JSON.stringify(files), SONG_CATALOG: JSON.stringify(catalog) },
  plugins: [{
    name: 'catalogo',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'catalog.json', source: JSON.stringify(catalog, null, 2) + '\n' })
    }
  }]
}
