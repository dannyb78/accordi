import {readPreferences,serializePreferences} from './preferences.ts'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import {readPlaylists,serializePlaylists} from './playlists.ts'
import { loadCollections } from './collections.mjs'

const collections = loadCollections()
const [primary] = collections
let appRevision = process.env.APP_REVISION
if (!appRevision) {
  try { appRevision = execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim() }
  catch { appRevision = 'local' }
}
const appRelease = {
  revision: appRevision || 'local',
  dataRevision: process.env.DATA_REVISION || '',
  builtAt: process.env.APP_BUILD_TIME || new Date().toISOString()
}
export default {
  define: {
    PERSISTENT_REPERTOIRE: false,
    REPERTOIRE_BASE_URL: JSON.stringify(''),
    APP_RELEASE: JSON.stringify(JSON.stringify(appRelease)),
    PREFERENCE_SNAPSHOT: JSON.stringify(serializePreferences(readPreferences(fs.readFileSync('preferences.json','utf8')))),
    PLAYLIST_SNAPSHOT: JSON.stringify(serializePlaylists(readPlaylists(fs.readFileSync('playlists.json','utf8')))),
    SONG_COLLECTIONS: JSON.stringify(collections),
    SONG_CRDS: JSON.stringify(primary.sources),
    SONG_CATALOG: JSON.stringify(primary.catalog)
  },
  plugins: [{
    name: 'catalogo',
    generateBundle() {
      const emit = (fileName, data) => this.emitFile({
        type: 'asset', fileName, source: JSON.stringify(data, null, 2) + '\n'
      })
      emit('catalog.json', primary.catalog)
      emit('collections.json', collections.map(({collectionId, label, catalog}) => {
        const index = 'collections/' + collectionId + '/catalog.json'
        emit(index, catalog)
        return { collectionId, label, index }
      }))
    }
  }]
}
