import { uuid } from './catalog.mjs'
import { win32 } from 'node:path'

function row(entry, idField, seen) {
  const id = entry?.[idField]
  if (typeof id !== 'string' || id.length !== 36 || !uuid.test(id) || seen.has(id))
    throw Error(idField + ' non valido o duplicato: ' + id)
  seen.add(id)
  if (typeof entry.label !== 'string' || !entry.label.trim())
    throw Error('Etichetta mancante: ' + id)
  if (entry.status !== 'active' && entry.status !== 'retired')
    throw Error('Stato non valido: ' + id)
}

// Valida soltanto i registri sorgente; l'accesso al disco appartiene all'adattatore.
export function validateArchiveRegistries(registry, collections) {
  if (registry?.version !== 1 || !Array.isArray(registry.packages))
    throw Error('Registro packages.json non valido')
  if (!Array.isArray(collections)) throw Error('Registro collections.json non valido')
  const packageIds = new Set(), collectionIds = new Set()
  const byPackage = new Map()
  for (const entry of registry.packages) {
    row(entry, 'packageId', packageIds)
    byPackage.set(entry.packageId, entry)
  }
  for (const entry of collections) {
    row(entry, 'collectionId', collectionIds)
    const pkg = byPackage.get(entry.packageId)
    if (!pkg) throw Error('Pacchetto inesistente: ' + entry.packageId)
    if (entry.status === 'active' && pkg.status !== 'active')
      throw Error('Raccolta attiva in pacchetto ritirato: ' + entry.collectionId)
    const root = entry.root
    if (typeof root !== 'string' || !root.trim() || win32.parse(root).root ||
        root.includes('\\') || /[\u0000-\u001f\u007f:]/.test(root) ||
        root.split('/').includes('..') || !root.split('/').some(part => part && part !== '.'))
      throw Error('Radice non valida: ' + root)
    const first = root.split('/').find(part => part && part !== '.')
    if (first && /^(dist|dist-web|public|node_modules|\.git)$/i.test(first))
      throw Error('Cartella riservata: ' + root)
  }
  return {
    packages: registry.packages.filter(p => p.status === 'active'),
    collections: collections.filter(c => c.status === 'active')
  }
}
