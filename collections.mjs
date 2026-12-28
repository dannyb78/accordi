import fs from 'node:fs'
import { join, relative, sep, win32 } from 'node:path'
import { generate, uuid } from './catalog.mjs'

// Solo questo adattatore conosce la posizione sul disco.
function localRoot(base, root) {
  if (typeof root !== 'string' || !root.trim() || win32.parse(root).root ||
      root.includes('\\') || root.split('/').includes('..'))
    throw Error('Radice non valida: ' + root)
  const first = root.split('/').find(part => part && part !== '.')
  if (first && /^(dist|dist-web|public|node_modules|\.git)$/i.test(first))
    throw Error('Cartella riservata: ' + root)
  let dir = base
  for (const part of root.split('/')) {
    dir = join(dir, part)
    if (!fs.lstatSync(dir).isDirectory()) throw Error('Cartella non valida: ' + dir)
  }
  if (!fs.lstatSync(join(dir, 'songs')).isDirectory() ||
      !fs.lstatSync(join(dir, 'song-ids.json')).isFile())
    throw Error('Archivio o registro non valido: ' + root)
  return fs.realpathSync.native(dir)
}

function inside(parent, child) {
  const path = relative(parent, child)
  return path !== '..' && !path.startsWith('..' + sep)
}

export function loadCollections(base = '.', { readOnly = false } = {}) {
  const config = JSON.parse(fs.readFileSync(join(base, 'collections.json'), 'utf8'))
  if (!Array.isArray(config) || !config.length) throw Error('Nessuna raccolta configurata')
  const ids = new Set()
  const roots = []
  const pending = []
  const collections = config.map(entry => {
    const { collectionId, label, root } = entry ?? {}
    if (typeof collectionId !== 'string' || !uuid.test(collectionId) || ids.has(collectionId))
      throw Error('collectionId non valido o duplicato: ' + collectionId)
    ids.add(collectionId)
    if (typeof label !== 'string' || !label.trim()) throw Error('Etichetta mancante: ' + collectionId)
    try {
      const dir = localRoot(base, root)
      for (const other of roots) {
        if (!relative(other, dir) || inside(join(other, 'songs'), dir) || inside(join(dir, 'songs'), other))
          throw Error('Radici duplicate o sovrapposte: ' + root)
      }
      roots.push(dir)
      const sources = Object.create(null)
      const catalog = generate(dir, { pending, sources, readOnly })
      return { collectionId, label: label.trim(), catalog, sources }
    } catch (error) {
      throw Error('Raccolta ' + collectionId + ' · ' + error.message, { cause: error })
    }
  })
  // Nessun nuovo ID scritto se una delle raccolte non supera la validazione.
  for (const save of pending) save()
  return collections
}
