// I03: una sola compilazione ufficiale, isolata; non pubblica e non registra UUID.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { readReleaseInput } from './release-input.mjs'

const root = path.dirname(fileURLToPath(import.meta.url))
export const applicationFiles = ('LICENSE LICENSING.md repertoire-navigation.ts editor-ui.ts editor-source.ts editor-github.ts import-crd.ts import-ui.ts reader-render.ts package.json package-lock.json build-web.mjs build-release.mjs release-input.mjs prepare-official.py ' +
  'index.html style.css main.ts playlist-ui.ts playlist-sets.ts playlists.ts playlist-store.ts preferences.ts wake.ts metadata.ts collections.ts ' +
  'repertoire-loader.ts repertoire.ts repertoire-store.ts repertoire-sync.ts repertoire-session.ts music.ts '+
  'repertoire-v2.ts repertoire-legacy.ts repertoire-model.ts repertoire-loader-v2.ts repertoire-store-v2.ts repertoire-session-v2.ts repertoire-scope.mjs repertoire-scope.json ' +
  'web/manifest.webmanifest web/sw.js web/offline.js web/icon-192.png web/icon-512.png').split(' ')
export async function buildRelease(directory, destination) {
  const {config, manifest, input} = await readReleaseInput(directory)
  if(input.packageRepertoire && !['PACKAGE_REPERTOIRE','createPersistentPackageRepertoireLoader','setupPackageRepertoireSession'].every(
    name=>fs.readFileSync(path.join(root,'main.ts'),'utf8').includes(name)))
    throw Error('Client P04 compatibile non integrato')
  destination = path.resolve(destination)
  if (fs.existsSync(destination)) throw Error('Destinazione già esistente')
  const tmp = fs.mkdtempSync(path.join(root,'.release-'))
  try {
    for (const name of applicationFiles) {
      const file = path.join(root,name), stat = fs.lstatSync(file)
      if (!stat.isFile() || stat.isSymbolicLink() || stat.nlink !== 1) throw Error('Sorgente non regolare: '+name)
      fs.mkdirSync(path.dirname(path.join(tmp,name)),{recursive:true})
      fs.copyFileSync(file,path.join(tmp,name))
    }
    const inputPath = path.join(tmp,'input.json')
    fs.writeFileSync(inputPath,JSON.stringify(input))
    const env = {...process.env, APP_REVISION:config.appRevision, APP_BUILD_TIME:config.builtAt, APP_VERSION:config.version,
      DATA_REVISION:config.sourceRevision, CHORDS_RELEASE:config.buildId, REPERTOIRE_BUILD_INPUT:inputPath}
    execFileSync(process.execPath,[path.join(root,'node_modules/typescript/bin/tsc'),'--noEmit',
      '--target','es2022','--moduleResolution','bundler','--module','esnext','--strict','--skipLibCheck',
      '--allowImportingTsExtensions','main.ts'],{cwd:tmp,env,stdio:'inherit'})
    execFileSync(process.execPath,['build-web.mjs','--official'],{cwd:tmp,env,stdio:'inherit'})
    fs.mkdirSync(path.dirname(destination),{recursive:true})
    // File privati in staging, mai nella directory applicativa pubblicabile.
    const build = path.join(tmp,'dist-web')
    const polyfill = path.join(tmp,'dist/m07/polyfill.js')
    if (!fs.statSync(polyfill).size) throw Error('Polyfill Vite assente')
    fs.mkdirSync(path.join(tmp,'result'))
    fs.renameSync(build,path.join(tmp,'result','web'))
    fs.copyFileSync(polyfill,path.join(tmp,'result','polyfill.js'))
    for (const name of applicationFiles) {
      const file = path.join(tmp,'result','sources',name)
      fs.mkdirSync(path.dirname(file),{recursive:true})
      fs.copyFileSync(path.join(tmp,name),file)
    }
    fs.writeFileSync(path.join(tmp,'result','metadata.json'),JSON.stringify({config,manifest,...(input.packageRepertoire?{clientSchemaVersion:2}:{})},null,2)+'\n')
    fs.renameSync(path.join(tmp,'result'),destination)
  } finally { fs.rmSync(tmp,{recursive:true,force:true}) }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.length !== 3) throw Error('Uso: node build-release.mjs DIRECTORY_INPUT')
  const {config} = await readReleaseInput(process.argv[2])
  // Questa directory contiene intermedi, non è un artefatto pubblicabile.
  await buildRelease(process.argv[2],path.join(root,'dist',config.mode === 'official' ? 'release-stage' : 'release-test-stage'))
}
