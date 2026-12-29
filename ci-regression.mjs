// Unica sequenza di regressione per CI PR e candidato Pages. Nessun deploy.
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
export const steps=[
  ['npm','test'],['npm','run','test:web'],['npm','run','test:repertoire-sync'],
  ['node','repertoire-store.test.mjs'],['node','repertoire-recovery.test.mjs'],
  ['node','multi-web.test.mjs'],['node','playlist-ui.test.mjs'],['node','playlist-pwa.test.mjs'],['node','shared-data-pwa.test.mjs'],
  ['npm','run','test:release'],
  ['node','--test','repertoire-publish.test.mjs','repertoire-pipeline.test.mjs','repertoire-p05.test.mjs','archive-registry.test.mjs','release-pages-input.test.mjs','release-update-cleanup.test.mjs','repertoire-i04-observer.test.mjs','ci-pr-candidate.test.mjs','release-recovery-check.test.mjs'],
  ['python','-m','unittest','release_pages_site_test','release_legacy_recovery_test'],
  ['node','release-candidate.integration.mjs','--prepare-only'],
  ['node','release-package.integration.mjs','@archive','--browser']
]
export const protectedPaths=['songs/','song-ids.json','collections.json','packages.json','repertoire-scope.json','playlists.json','preferences.json']
export function runRegression(archive){
  if(!archive || createHash('sha256').update(fs.readFileSync(archive)).digest('hex')!=='560ecde4ed65dc922123055f5d5a9919df3ee3fdb38b0ba40b87c51ba70da157') throw Error('Archivio upstream mancante o non corrispondente')
  if(!process.env.npm_execpath)throw Error('Usare npm run test:ci -- ARCHIVIO_UPSTREAM')
  const python=process.env.PYTHON || (process.platform==='win32'?'python':'python3')
  for(const [kind,...args] of steps){
    const command=kind==='python'?python:process.execPath
    const a=kind==='npm'?[process.env.npm_execpath,...args]:args.map(x=>x==='@archive'?archive:x)
    console.log('CI:',kind,args.join(' '))
    execFileSync(command,a,{stdio:'inherit',env:{...process.env,PYTHONDONTWRITEBYTECODE:'1',PYTHON:python}})
  }
  const dirty=execFileSync('git',['status','--porcelain','--untracked-files=all','--',...protectedPaths],{encoding:'utf8'})
  if(dirty)throw Error('Dati protetti modificati durante la regressione')
  console.log('CI REGRESSION OK')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)runRegression(process.argv[2])
