import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'

const file = process.argv[2]
if (!file || process.argv.length !== 3) throw Error('Usage: node measure-repertoire.mjs <snapshot>')
const bytes = readFileSync(file)
console.log(JSON.stringify({raw:bytes.length,gzipDefault:gzipSync(bytes).length,gzipLevel9:gzipSync(bytes,{level:9}).length,sha256:createHash('sha256').update(bytes).digest('hex')},null,2))
