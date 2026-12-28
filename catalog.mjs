import fs from 'node:fs'
import { randomUUID } from 'node:crypto'
import { join, relative, sep } from 'node:path'
import { metadata } from './metadata.ts'

export const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

// Ogni coppia conserva un ID anche dopo il ritiro (percorso null).
export function generate(root = '.', { pending, sources, readOnly = false } = {}) {
  const registry = join(root, 'song-ids.json')
  const rows = JSON.parse(fs.readFileSync(registry, 'utf8'))
  if (!Array.isArray(rows)) throw Error('Registro non valido')
  const ids = new Set()
  const byPath = new Map()
  for (const row of rows) {
    if (!Array.isArray(row) || row.length !== 2) throw Error('Voce non valida')
    const [id, path] = row
    if (typeof id !== 'string' || !uuid.test(id) || ids.has(id))
      throw Error('ID non valido o duplicato: ' + id)
    ids.add(id)
    if (path === null) continue
    if (typeof path !== 'string' || byPath.has(path))
      throw Error('Percorso non valido o duplicato: ' + path)
    byPath.set(path, id)
  }

  const paths = new Set()
  for (const entry of fs.readdirSync(join(root, 'songs'), { recursive: true, withFileTypes: true })) {
    const file = join(entry.parentPath, entry.name)
    if (entry.isSymbolicLink()) throw Error('Link non supportato: ' + file)
    if (entry.isDirectory() || !/\.crd$/i.test(entry.name)) continue
    if (!entry.isFile()) throw Error('File non regolare: ' + file)
    paths.add(relative(root, file).split(sep).join('/'))
  }
  const missing = [...byPath.keys()].filter(path => !paths.has(path))
  if (missing.length) throw Error('Percorsi mancanti. Verificare rinomina o ritiro in song-ids.json: ' + missing.join(', '))

  const additions = []
  const catalog = [...paths].sort().map(path => {
    let id = byPath.get(path)
    if (!id) {
      if (readOnly) throw Error('UUID mancante: ' + path)
      do { id = randomUUID() } while (ids.has(id))
      ids.add(id)
      additions.push([id, path])
    }
    const raw = new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(join(root, path)))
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
