import fs from 'node:fs'
import { randomUUID } from 'node:crypto'
import { join, relative, sep } from 'node:path'
import { metadata } from './metadata.ts'

export const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

// Ogni coppia conserva un ID anche dopo il ritiro (percorso null).
export function generate(root = '.', { pending, sources, readOnly = false, direct = false } = {}) {
  // Layout storico: root/songs/*; layout D61: root/*, registro accanto ai CRD.
  // Il path logico resta sempre songs/<relativo>, indipendente dalla posizione.
  const scanRoot = direct ? root : join(root, 'songs')
  const registry = join(root, 'song-ids.json')
  if (!fs.lstatSync(registry).isFile() || !fs.lstatSync(scanRoot).isDirectory())
    throw Error('Archivio o registro non valido: ' + root)
  const rows = JSON.parse(fs.readFileSync(registry, 'utf8'))
  if (!Array.isArray(rows)) throw Error('Registro non valido')
  const ids = new Set()
  const byPath = new Map()
  const validPath = path => typeof path === 'string' && path.startsWith('songs/') &&
    /\.crd$/i.test(path) && !path.includes('\\') && !/[\u0000-\u001f\u007f]/.test(path) &&
    path.split('/').every(part => part && part !== '.' && part !== '..')
  for (const row of rows) {
    if (!Array.isArray(row) || row.length !== 2) throw Error('Voce non valida')
    const [id, path] = row
    if (typeof id !== 'string' || id.length !== 36 || !uuid.test(id) || ids.has(id))
      throw Error('ID non valido o duplicato: ' + id)
    ids.add(id)
    if (path === null) continue
    if (!validPath(path) || byPath.has(path))
      throw Error('Percorso non valido o duplicato: ' + path)
    byPath.set(path, id)
  }

  const paths = new Map()
  for (const entry of fs.readdirSync(scanRoot, { recursive: true, withFileTypes: true })) {
    const file = join(entry.parentPath, entry.name)
    if (entry.isSymbolicLink()) throw Error('Link non supportato: ' + file)
    if (direct && entry.name === 'song-ids.json' && relative(root, file) !== 'song-ids.json')
      throw Error('Registro annidato nella raccolta: ' + file)
    if (entry.isDirectory() || !/\.crd$/i.test(entry.name)) continue
    if (!entry.isFile()) throw Error('File non regolare: ' + file)
    const logical = 'songs/' + relative(scanRoot, file).split(sep).join('/')
    if (!validPath(logical) || paths.has(logical)) throw Error('Percorso non valido o duplicato: ' + logical)
    paths.set(logical, file)
  }
  const missing = [...byPath.keys()].filter(path => !paths.has(path))
  if (missing.length) throw Error('Percorsi mancanti. Verificare rinomina o ritiro in song-ids.json: ' + missing.join(', '))

  const additions = []
  const catalog = [...paths.keys()].sort().map(path => {
    let id = byPath.get(path)
    if (!id) {
      if (readOnly) throw Error('UUID mancante: ' + path)
      do { id = randomUUID() } while (ids.has(id))
      ids.add(id)
      additions.push([id, path])
    }
    const raw = new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(paths.get(path)))
    if (sources) sources[path] = raw
    return { id, ...metadata(path, raw) }
  })
  if (additions.length) {
    const lines = [...rows, ...additions].map(row => '  ' + JSON.stringify(row))
    const save = () => {
      fs.writeFileSync(registry + '.tmp', '[\n' + lines.join(',\n') + '\n]\n', { flag: 'wx' })
      fs.renameSync(registry + '.tmp', registry)
      console.log('Nuovi ID:', additions.length, '· includere song-ids.json nel commit')
    }
    if (pending) pending.push(save)
    else save()
  }
  return catalog
}
