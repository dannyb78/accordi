// I05.2 — preparazione locale: nessun comando Git di scrittura/remoto.
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { loadCollections } from './collections.mjs'
import { readManifest, validateSnapshot, verifySnapshot } from './repertoire.ts'

const official = 'e30de93f-54af-498e-9038-b7e550426937'
const hex = /^[0-9a-f]{40}$/
const decode = b => new TextDecoder('utf-8', { fatal: true }).decode(b)
const git = (cwd, ...args) => execFileSync('git', args, { cwd, maxBuffer: 32 * 1024 * 1024 })
function need(ok, message) { if (!ok) throw Error(message) }
function sha(s) { need(typeof s === 'string' && hex.test(s), 'SHA Git non valido'); return s }
function rootOf(dir) {
  const root = fs.realpathSync(dir)
  need(fs.realpathSync(decode(git(root, 'rev-parse', '--show-toplevel')).trim()) === root, 'Radice checkout non valida')
  return root
}
function ancestor(root, old, current) {
  git(root, 'merge-base', '--is-ancestor', sha(old), sha(current))
}
function head(root, expected) {
  need(decode(git(root, 'rev-parse', 'HEAD')).trim() === sha(expected), 'HEAD diverso dallo SHA selezionato')
}
function file(root, name) {
  let p = root
  for (const [i, part] of name.split('/').entries()) {
    need(part && part !== '.' && part !== '..' && !part.includes('\\'), 'Percorso non valido')
    p = path.join(p, part)
    const stat = fs.lstatSync(p)
    need(!stat.isSymbolicLink() && (i === name.split('/').length - 1 ? stat.isFile() : stat.isDirectory()), 'File non regolare: ' + name)
  }
  return fs.readFileSync(p)
}
function tree(root, expected, paths = []) {
  head(root, expected)
  const rows = decode(git(root, 'ls-tree', '-r', '-z', expected, '--', ...paths)).split('\0').filter(Boolean)
  const result = new Map()
  for (const row of rows) {
    const m = /^(100644|100755) blob ([0-9a-f]{40})\t([^\0]+)$/.exec(row)
    need(m, 'Elemento Git non regolare')
    const bytes = file(root, m[3])
    const blob = createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex')
    need(blob === m[2], 'Byte checkout diversi dal commit: ' + m[3])
    result.set(m[3], bytes)
  }
  // Anche file ignorati non possono entrare nei dati generati.
  for (const ignored of [false, true]) {
    const args = ['ls-files', '-z', '--others', '--exclude-standard', ...(ignored ? ['--ignored'] : []), '--', ...paths]
    need(!git(root, ...args).length, 'File non tracciati o ignorati negli input')
  }
  head(root, expected)
  return result
}
function sourceTree(source, sourceSha) {
  const root = rootOf(source)
  const files = tree(root, sourceSha, ['collections.json', 'song-ids.json', 'songs'])
  need(files.has('collections.json') && files.has('song-ids.json'), 'Input sorgente incompleti')
  const config = JSON.parse(decode(files.get('collections.json')))
  need(Array.isArray(config) && config.length === 1 && config[0]?.root === '.' && config[0]?.collectionId === official, 'Raccolta non autorizzata')
  for (const name of files.keys()) need(name === 'collections.json' || name === 'song-ids.json' || /^songs\/.+\.crd$/i.test(name), 'File sorgente non ammesso')
  return { root, files }
}
function outside(output, roots) {
  const out = path.resolve(output)
  const parent = fs.realpathSync(path.dirname(out))
  const target = path.join(parent, path.basename(out))
  for (const root of roots) {
    const rel = path.relative(root, target)
    need(rel.startsWith('..' + path.sep) || path.isAbsolute(rel) || rel === '..', 'Destinazione interna al checkout')
  }
  need(!fs.existsSync(target), 'Destinazione già esistente')
  return target
}
function copySource(files, dir) {
  fs.mkdirSync(path.join(dir, 'songs'))
  for (const [name, bytes] of files) {
    const dest = path.join(dir, name)
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.writeFileSync(dest, bytes, { flag: 'wx' })
  }
}
function withSource(files, parent, fn) {
  const tmp = fs.mkdtempSync(path.join(parent, '.repertoire-input-'))
  try { copySource(files, tmp); return fn(tmp) }
  finally { fs.rmSync(tmp, { recursive: true, force: true }) }
}
function approved(snapshot) {
  need(snapshot.collections.length === 1 && snapshot.collections[0].collectionId === official, 'Snapshot non autorizzato')
}
export function prepareRegistry({ source, sourceSha, output }) {
  const { root, files } = sourceTree(source, sourceSha)
  const target = outside(output, [root])
  const before = JSON.parse(decode(files.get('song-ids.json')))
  const next = withSource(files, path.dirname(target), tmp => {
    const collections = loadCollections(tmp)
    const snapshot = { schemaVersion: 1, repertoireRevision: 1, sourceRevision: sourceSha, collections }
    validateSnapshot(snapshot); approved(snapshot)
    const bytes = file(tmp, 'song-ids.json')
    const after = JSON.parse(decode(bytes))
    need(after.length >= before.length && JSON.stringify(after.slice(0, before.length)) === JSON.stringify(before), 'Registro esistente modificato')
    return { bytes, added: after.length - before.length }
  })
  if (!next.added) return { status: 'unchanged', added: 0, sourceSha }
  fs.writeFileSync(target, next.bytes, { flag: 'wx' })
  return { status: 'prepared', added: next.added, sourceSha }
}
async function currentData(data, dataSha) {
  const root = rootOf(data)
  const files = tree(root, dataSha)
  need(files.has('manifest.json'), 'Manifest dati mancante')
  const manifest = readManifest(decode(files.get('manifest.json')))
  need(files.size === manifest.repertoireRevision + 1, 'Storico snapshot incompleto o estraneo')
  for (const name of files.keys()) {
    if (name === 'manifest.json') continue
    const m = /^snapshots\/([1-9][0-9]*)\/repertoire\.json$/.exec(name)
    need(m && Number.isSafeInteger(Number(m[1])) && Number(m[1]) <= manifest.repertoireRevision, 'Percorso storico non ammesso')
  }
  const bytes = files.get(manifest.snapshot.path)
  need(bytes, 'Snapshot corrente mancante')
  const snapshot = await verifySnapshot(bytes, manifest)
  approved(snapshot)
  return { root, manifest, snapshot }
}
export async function preparePublication({ source, sourceSha, mainSha, data, dataSha, output, rollback = false }) {
  const { root, files } = sourceTree(source, sourceSha)
  sha(mainSha)
  if (rollback) need(data && dataSha, 'Rollback senza storico')
  else need(sourceSha === mainSha, 'Sorgente obsoleta rispetto alla selezione main')
  ancestor(root, sourceSha, mainSha)
  need(Boolean(data) === Boolean(dataSha), 'Selezione dati incompleta')
  const current = data ? await currentData(data, dataSha) : null
  if (current) ancestor(root, current.manifest.sourceRevision, mainSha)
  const target = outside(output, [root, ...(current ? [current.root] : [])])
  const collections = withSource(files, path.dirname(target), tmp => loadCollections(tmp, { readOnly: true }))
  if (current && !rollback && JSON.stringify(collections) === JSON.stringify(current.snapshot.collections))
    return { status: 'unchanged', revision: current.manifest.repertoireRevision, dataSha, sourceSha }
  const revision = (current?.manifest.repertoireRevision ?? 0) + 1
  need(Number.isSafeInteger(revision), 'Revisioni esaurite')
  // Riutilizzare esattamente il generatore I02, non una seconda serializzazione.
  withSource(files, path.dirname(target), tmp => {
    execFileSync(process.execPath, [fileURLToPath(new URL('./build-repertoire.mjs', import.meta.url)), tmp, String(revision), sourceSha, target], { stdio: 'pipe' })
  })
  const manifest = readManifest(decode(file(target, 'manifest.json')))
  const snapshot = await verifySnapshot(file(target, manifest.snapshot.path), manifest)
  approved(snapshot)
  need(manifest.sourceRevision === sourceSha && manifest.repertoireRevision === revision, 'Generazione non coerente')
  return { status: 'prepared', revision, dataSha: dataSha ?? null, sourceSha, sha256: manifest.snapshot.sha256 }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [mode, source, sourceSha, ...rest] = process.argv.slice(2)
  let result
  if (mode === 'registry' && rest.length === 1)
    result = prepareRegistry({ source, sourceSha, output: rest[0] })
  else if (['prepare', 'rollback'].includes(mode) && rest.length === 4) {
    const [mainSha, data, dataSha, output] = rest
    result = await preparePublication({ source, sourceSha, mainSha, data: data === '-' ? null : data, dataSha: dataSha === '-' ? null : dataSha, output, rollback: mode === 'rollback' })
  } else throw Error('Uso: registry SOURCE SOURCE_SHA OUTPUT oppure prepare|rollback SOURCE SOURCE_SHA MAIN_SHA DATA|- DATA_SHA|- OUTPUT')
  console.log(JSON.stringify(result))
}
