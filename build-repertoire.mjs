import fs from 'node:fs'
import { resolve, join, dirname } from 'node:path'
import { createHash } from 'node:crypto'
import { loadCollections } from './collections.mjs'
import { validateSnapshot, verifySnapshot, snapshotPath } from './repertoire.ts'

const [base, revision, sourceRevision, destination] = process.argv.slice(2)
if (!base || !revision || !sourceRevision || !destination || process.argv.length !== 6) throw Error('Usage: node build-repertoire.mjs <base> <revision> <source-sha> <destination>')
const output = resolve(destination)
if (fs.existsSync(output)) throw Error('Destination already exists: ' + output)
const repertoireRevision = Number(revision)
const collections = loadCollections(base, { readOnly: true })
const snapshot = { schemaVersion: 1, repertoireRevision, sourceRevision, collections }
validateSnapshot(snapshot)
const bytes = Buffer.from(JSON.stringify(snapshot), 'utf8')
const sha256 = createHash('sha256').update(bytes).digest('hex')
const path = snapshotPath(repertoireRevision)
const manifest = { schemaVersion: 1, repertoireRevision, sourceRevision, snapshot: { path, sha256, bytes: bytes.length } }
await verifySnapshot(bytes, manifest)

fs.mkdirSync(output)
try {
  const file = join(output, path)
  fs.mkdirSync(dirname(file), { recursive: true })
  fs.writeFileSync(file, bytes, { flag: 'wx' })
  fs.writeFileSync(join(output, 'manifest.json'), JSON.stringify(manifest), { flag: 'wx' })
} catch (error) {
  fs.rmSync(output, { recursive: true, force: true })
  throw error
}

console.log(JSON.stringify({ collections: collections.length, songs: collections.reduce((n,c) => n+c.catalog.length,0), bytes: bytes.length, sha256 }, null, 2))
