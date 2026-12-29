// D61 P05: scope ufficiale esplicito, non derivato dal disco o dalle etichette.
import fs from 'node:fs'
import { validPackageId } from './repertoire-v2.ts'
import { LEGACY_PACKAGES } from './repertoire-legacy.ts'
export const officialCollection = LEGACY_PACKAGES[0].collectionIds[0]
export function readScope(text) {
  const v=JSON.parse(text)
  if (!v || Object.keys(v).length!==2 || v.version!==1 || !Array.isArray(v.collections) ||
      !v.collections.length || v.collections.some(id=>!validPackageId(id)) ||
      new Set(v.collections).size!==v.collections.length || !v.collections.includes(officialCollection))
    throw Error('Scope repertorio non valido')
  return v.collections
}
export function applicationScope() {
  return readScope(fs.readFileSync(new URL('./repertoire-scope.json',import.meta.url),'utf8'))
}
export function assertScope(snapshot,allowed) {
  if (!snapshot.collections.length || snapshot.collections.some(c=>!allowed.includes(c.collectionId)))
    throw Error('Raccolta non ammessa alla distribuzione ufficiale')
  if (snapshot.schemaVersion===1 && (snapshot.collections.length!==1 || snapshot.collections[0].collectionId!==officialCollection))
    throw Error('Scope schema 1 non autorizzato')
  if (snapshot.schemaVersion===2 && snapshot.collections.some(c=>c.collectionId===officialCollection && c.packageId!==LEGACY_PACKAGES[0].packageId))
    throw Error('Identità permanente Palazzaccio diversa')
}
