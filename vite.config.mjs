import fs from 'node:fs'
const paths = JSON.parse(fs.readFileSync('sample.json','utf8'))
const files = Object.fromEntries(paths.map(path => ['./'+path,fs.readFileSync(path,'utf8')]))
export default {define: {SAMPLE_CRDS: JSON.stringify(files)}}
