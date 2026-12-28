// Fixture esclusivamente sintetica, non ammessa alla pubblicazione.
import fs from 'node:fs'
import path from 'node:path'
import {sha256} from './release-input.mjs'
const approved = 'e30de93f-54af-498e-9038-b7e550426937'
const sourceRevision = 'a'.repeat(40)
const song = {id:'12345678-0000-0000-0000-000000000001',path:'songs/probe.crd',title:'Controllo PK'}
export function fixture(root, mode='fixture', collectionId=approved) {
  fs.mkdirSync(root,{recursive:true})
  const bytes = Buffer.from(JSON.stringify({schemaVersion:1,repertoireRevision:1,sourceRevision,
    collections:[{collectionId,label:'Raccolta PK',catalog:[song],sources:{[song.path]:'{title: Controllo PK}\n[C]Test I03\n'}}]}))
  const manifest = {schemaVersion:1,repertoireRevision:1,sourceRevision,snapshot:{path:'snapshots/1/repertoire.json',sha256:sha256(bytes),bytes:bytes.length}}
  const p = Buffer.from('{"version":1,"playlists":[]}\n'), q=Buffer.from('{"version":1,"preferences":[]}\n')
  const config = {mode,version:'0.0-test',appRevision:'b'.repeat(40),buildId:'PK-test-1',builtAt:'2026-12-27T00:00:00.000Z',
    repertoireBaseUrl:mode==='fixture'?'http://127.0.0.1:8765/repertoire/':'https://raw.githubusercontent.com/dannyb78/accordi/test-data/',
    sourceRevision,snapshotSha256:manifest.snapshot.sha256,playlistsSha256:sha256(p),preferencesSha256:sha256(q)}
  fs.mkdirSync(path.join(root,'snapshots/1'),{recursive:true})
  for(const [name,data] of Object.entries({'release-config.json':JSON.stringify(config),'manifest.json':JSON.stringify(manifest),[manifest.snapshot.path]:bytes,'playlists.json':p,'preferences.json':q}))
    fs.writeFileSync(path.join(root,name),data)
  return config
}
