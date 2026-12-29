// I03: solo input espliciti, nessuna lettura dal repertorio del checkout.
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { readSupportedManifest as readManifest, verifySupportedSnapshot as verifySnapshot } from './repertoire-v2.ts'
import { applicationScope, assertScope } from './repertoire-scope.mjs'
import { normalizeRepertoire } from './repertoire-model.ts'
import { readPlaylists, serializePlaylists } from './playlists.ts'
import { readPreferences, serializePreferences } from './preferences.ts'

export const sha256 = bytes => createHash('sha256').update(bytes).digest('hex')
const hex = (v, n) => typeof v === 'string' && v.length === n && /^[0-9a-f]+$/.test(v)
const decode = bytes => new TextDecoder('utf-8', { fatal: true }).decode(bytes)
function need(ok, message) { if (!ok) throw Error(message) }
function regular(root, relative) {
  let file = root
  need(fs.lstatSync(root).isDirectory() && !fs.lstatSync(root).isSymbolicLink(), 'Radice input non valida')
  const parts = relative.split('/')
  for (const [i, part] of parts.entries()) {
    need(part && part !== '.' && part !== '..' && !part.includes('\\'), 'Percorso input non valido')
    file = path.join(file, part)
    const stat = fs.lstatSync(file)
    need(!stat.isSymbolicLink() && (i === parts.length - 1 ? stat.isFile() && stat.nlink === 1 : stat.isDirectory()), 'Input non regolare')
  }
  return fs.readFileSync(file)
}
export async function readReleaseInput(directory) {
  const root = path.resolve(directory)
  const config = JSON.parse(decode(regular(root, 'release-config.json')))
  const keys = ['mode','version','appRevision','buildId','builtAt','repertoireBaseUrl','sourceRevision','snapshotSha256','playlistsSha256','preferencesSha256']
  need(config && typeof config === 'object' && !Array.isArray(config) &&
    Object.keys(config).length === keys.length && keys.every(k => Object.hasOwn(config,k)), 'Configurazione release non valida')
  need(['official','fixture'].includes(config.mode), 'Modalità non valida')
  need(typeof config.version === 'string' && /^v?\d+\.\d+(?:\.\d+)?(?:[-.][a-zA-Z0-9]+)*$/.test(config.version) && config.version.length <= 60, 'Versione non valida')
  need(hex(config.appRevision,40) && hex(config.sourceRevision,40), 'SHA Git non valido')
  need(typeof config.buildId === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/.test(config.buildId), 'Build ID non valido')
  need(typeof config.builtAt === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(config.builtAt) &&
    Number.isFinite(Date.parse(config.builtAt)) && new Date(config.builtAt).toISOString() === config.builtAt, 'Data build non valida')
  need(typeof config.repertoireBaseUrl === 'string', 'URL repertorio non valido')
  const url = new URL(config.repertoireBaseUrl)
  const loopback = ['127.0.0.1','localhost','[::1]'].includes(url.hostname)
  need(!url.username && !url.password && !url.hash && !url.search && url.pathname.endsWith('/') &&
    (config.mode === 'fixture' ? loopback && ['http:','https:'].includes(url.protocol) :
      url.protocol === 'https:' && url.hostname === 'raw.githubusercontent.com' && url.pathname.startsWith('/dannyb78/accordi/')), 'URL repertorio non ammesso')
  for (const key of ['snapshotSha256','playlistsSha256','preferencesSha256']) need(hex(config[key],64), 'Impronta input non valida')
  const manifest = readManifest(decode(regular(root,'manifest.json')))
  need(manifest.sourceRevision === config.sourceRevision && manifest.snapshot.sha256 === config.snapshotSha256, 'Snapshot diverso dalla selezione autorizzata')
  const bytes = regular(root,manifest.snapshot.path)
  const snapshot = await verifySnapshot(bytes,manifest)
  if (config.mode==='official') assertScope(snapshot,applicationScope())
  const [,major,minor]=/^v?(\d+)\.(\d+)/.exec(config.version).map(Number)
  const packageRepertoire=major>0 || minor>=8 || (config.mode==='fixture' && manifest.schemaVersion===2)
  need(manifest.schemaVersion===1 || packageRepertoire,'Client non compatibile con schema 2')
  if(packageRepertoire)normalizeRepertoire(snapshot) // anche fallback legacy deve essere mappabile
  const collections=snapshot.schemaVersion===2?snapshot.collections.map(({packageId,...c})=>c):snapshot.collections
  const playlists = regular(root,'playlists.json'), preferences = regular(root,'preferences.json')
  need(sha256(playlists) === config.playlistsSha256 && sha256(preferences) === config.preferencesSha256, 'Dati condivisi diversi dalla selezione autorizzata')
  return { config, manifest, input: { collections, persistentRepertoire: true,
    ...(packageRepertoire?{packageRepertoire:true,repertoireInitialText:decode(bytes),repertoireInitialManifest:manifest}:{}),
    repertoireBaseUrl: url.href, fixtureRelease: config.mode === 'fixture',
    playlistSnapshot: serializePlaylists(readPlaylists(decode(playlists))),
    preferenceSnapshot: serializePreferences(readPreferences(decode(preferences))),
    // Nessuna scrittura o chiamata GitHub reale nelle fixture.
    playlistAdmin: config.mode === 'official', liveSharedData: config.mode === 'official' }}
}
