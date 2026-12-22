import { loadCollections } from './collections.mjs'

const collections = loadCollections()
const [primary] = collections
export default {
  define: {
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
