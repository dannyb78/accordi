import fs from 'node:fs'
import { join, relative, sep, win32, isAbsolute } from 'node:path'
import { generate, uuid } from './catalog.mjs'
import { validateArchiveRegistries } from './archive-registry.mjs'

const read = file => {
  if (!fs.lstatSync(file).isFile()) throw Error('Registro non regolare: ' + file)
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(file)))
}

// Solo questo adattatore conosce la posizione sul disco.
function localRoot(base, root, direct) {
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
  if ((!direct && !fs.lstatSync(join(dir, 'songs')).isDirectory()) ||
      !fs.lstatSync(join(dir, 'song-ids.json')).isFile())
    throw Error('Archivio o registro non valido: ' + root)
  return fs.realpathSync.native(dir)
}
function inside(parent, child) {
  const path = relative(parent, child)
  return !isAbsolute(path) && path !== '..' && !path.startsWith('..' + sep)
}

// Entrambi i layout condividono la scansione, la generazione musicale e
// la registrazione differita. Nessun nuovo ID scritto prima di validare tutto.
function buildCollections(base, config, direct, readOnly) {
  const ids = new Set(), roots = [], pending = []
  const result = config.map(entry => {
    const { collectionId, label, root } = entry ?? {}
    if (typeof collectionId !== 'string' || collectionId.length !== 36 || !uuid.test(collectionId) || ids.has(collectionId))
      throw Error('collectionId non valido o duplicato: ' + collectionId)
    ids.add(collectionId)
    if (typeof label !== 'string' || !label.trim()) throw Error('Etichetta mancante: ' + collectionId)
    try {
      const dir = localRoot(base, root, direct)
      for (const other of roots) {
        if (!relative(other, dir) || inside(direct ? other : join(other, 'songs'), dir) ||
            inside(direct ? dir : join(dir, 'songs'), other))
          throw Error('Radici duplicate o sovrapposte: ' + root)
      }
      roots.push(dir)
      const sources = Object.create(null)
      const catalog = generate(dir, { pending, sources, readOnly, direct })
      // Ordine e proprietà legacy invariati.
      return { collectionId, label: label.trim(), catalog, sources }
    } catch (error) {
      throw Error('Raccolta ' + collectionId + ' · ' + error.message, { cause: error })
    }
  })
  for (const save of pending) save()
  return result
}

export function loadHierarchicalCollections(base = '.', { readOnly = false } = {}) {
  const registry = read(join(base, 'packages.json'))
  const config = read(join(base, 'collections.json'))
  const active = validateArchiveRegistries(registry, config)
  const collections = buildCollections(base, active.collections, true, readOnly)
    .map((collection, i) => ({ packageId: active.collections[i].packageId, ...collection }))
  const used = new Set(collections.map(c => c.packageId))
  const packages = active.packages.filter(p => used.has(p.packageId))
    .map(({ packageId, label }) => ({ packageId, label: label.trim() }))
  return { packages, collections }
}

export function loadCollections(base = '.', { readOnly = false } = {}) {
  const config = read(join(base, 'collections.json'))
  if (!Array.isArray(config)) throw Error('Registro collections.json non valido')
  // Non ripiegare sul legacy se una configurazione gerarchica è incompleta.
  // lstat rileva anche un symlink interrotto verso packages.json.
  let hasPackages = false
  try { fs.lstatSync(join(base, 'packages.json')); hasPackages = true }
  catch (error) { if (error.code !== 'ENOENT') throw error }
  if (hasPackages || config.some(c => c && (Object.hasOwn(c, 'packageId') || Object.hasOwn(c, 'status'))))
    return loadHierarchicalCollections(base, { readOnly }).collections.map(({ packageId, ...collection }) => collection)
  if (!config.length) throw Error('Nessuna raccolta configurata')
  return buildCollections(base, config, false, readOnly)
}
