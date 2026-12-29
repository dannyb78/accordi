import { packageRuntimeFiles } from './repertoire-p04-files.mjs'
// I02.7c: temporary LAN-only HTTPS test server for an already prepared private archive.
// No firewall changes, credentials, uploads or access to original CRD files.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {createServer, get} from 'node:https'
import {isIPv4} from 'node:net'
import {execFileSync} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {createInterface} from 'node:readline'
import {gzipSync} from 'node:zlib'
import {readManifest,verifySnapshot} from './repertoire.ts'

const args = process.argv.slice(2)
const diagnostic = args[0] === '--i04-observer'
if(diagnostic)args.shift()
const [input, host, portString, ...clients] = args
const privateIPv4 = ip => isIPv4(ip) && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip)
const port = Number(portString)
assert.ok(input && privateIPv4(host) && Number.isInteger(port) && port >= 1024 && port <= 65535 &&
  clients.length >= 1 && clients.length <= 4 && clients.every(privateIPv4) &&
  !clients.includes(host) && new Set(clients).size === clients.length,
  'Usage: node repertoire-real-lan.mjs [--i04-observer] <PRIVATE_LOCAL_ROOT> <private IPv4 host> <port> <client IPv4> [client IPv4...]')
const allowed = new Set([host,...clients])
const repo = import.meta.dirname
const privateRoot = fs.realpathSync(input)
const rel = path.relative(repo,privateRoot)
assert.ok(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel),'Private archive must be outside repo')
const report = JSON.parse(fs.readFileSync(path.join(privateRoot,'report.json'),'utf8'))
const revisions = new Map()
for(let n=1;n<=5;n++){
  const dir=path.join(privateRoot,'revision-'+n)
  const manifest=readManifest(fs.readFileSync(path.join(dir,'manifest.json'),'utf8'))
  assert.equal(manifest.repertoireRevision,n)
  const bytes=fs.readFileSync(path.join(dir,manifest.snapshot.path))
  const snapshot=await verifySnapshot(bytes,manifest)
  revisions.set(n,{manifest,snapshot,gzip:gzipSync(bytes),bytes})
}
const r=n=>revisions.get(n)
const base=r(1).snapshot.collections
assert.equal(base.length,4)
assert.equal(base.reduce((n,c)=>n+c.catalog.length,0),report.realSongs)
const stableCollection=base[0]
const stableSong=[...stableCollection.catalog].sort((a,b)=>stableCollection.sources[b.path].length-stableCollection.sources[a.path].length)[0]
const stable={collectionId:stableCollection.collectionId,songId:stableSong.id}
const control={collectionId:report.controlCollectionId,songId:report.controlId}
const getControl=n=>r(n).snapshot.collections.find(c=>c.collectionId===control.collectionId).catalog.find(s=>s.id===control.songId)
assert.ok(!getControl(1)&&getControl(2)&&getControl(3)&&getControl(4)&&!getControl(5))
const playlist={version:1,playlists:[{id:'33333333-3333-4333-8333-333333333333',title:'Sequenza I02.7',songs:[stable,control]}]}
const preferences={version:1,preferences:[{...stable,transpose:-2,scrollPxPerSecond:35},{...control,transpose:3,scrollPxPerSecond:40}]}
const root=fs.mkdtempSync(path.join(privateRoot,'lan-test-'))
const build=path.join(root,'build')
const url='https://'+host+':'+port+'/'
const session=randomBytes(6).toString('hex')
const caName=(diagnostic?'Accordi-I04-':'Accordi-I027-')+session
let server, terminal, timer, remote=1, app='A', holding=false, closing=false
const waiting=new Set()
const counts=new Map()
const holdLimit=20000
const mime={js:'text/javascript',html:'text/html',css:'text/css',png:'image/png',webmanifest:'application/manifest+json'}
function cleanup(){
  if(closing)return
  closing=true
  clearTimeout(timer)
  terminal?.close()
  for(const entry of waiting){clearTimeout(entry.timeout);entry.res.destroy()}
  waiting.clear()
  const remove=()=>{
    try{fs.rmSync(root,{recursive:true,force:true});console.log('Temporary server files removed. Remove mobile CA and test site data; remove firewall rule.')}
    catch(e){console.error('Cleanup required:',root,e.message);process.exitCode=1}
  }
  if(server?.listening){server.close(remove);server.closeAllConnections()}else remove()
}
function ssl(...args){return execFileSync('openssl',args,{cwd:root,stdio:['ignore','pipe','pipe']})}
function send(res,body,type,extra={}){
  res.writeHead(200,{'Content-Type':type,'Content-Length':body.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra})
  res.end(body)
}
function snapshot(res,fixture){send(res,fixture.gzip,'application/json',{'Content-Encoding':'gzip'})}
function hit(ip,kind){const key=ip+' '+kind;counts.set(key,(counts.get(key)||0)+1)}
try{
  // Unique short-lived CA, signing key destroyed immediately; trust only the public CA certificate.
  fs.writeFileSync(path.join(root,'ca.cnf'),'[req]\nprompt=no\ndistinguished_name=dn\nx509_extensions=ca\n[dn]\nCN='+caName+'\n[ca]\nbasicConstraints=critical,CA:TRUE,pathlen:0\nkeyUsage=critical,keyCertSign,cRLSign\nsubjectKeyIdentifier=hash\n')
  fs.writeFileSync(path.join(root,'server.cnf'),'[req]\nprompt=no\ndistinguished_name=dn\n[dn]\nCN='+host+'\n[leaf]\nbasicConstraints=critical,CA:FALSE\nkeyUsage=critical,digitalSignature,keyEncipherment\nextendedKeyUsage=serverAuth\nsubjectAltName=IP:'+host+'\nsubjectKeyIdentifier=hash\nauthorityKeyIdentifier=keyid,issuer\n')
  ssl('req','-x509','-newkey','rsa:2048','-nodes','-sha256','-days','1','-config','ca.cnf','-keyout','ca.key','-out','ca.pem')
  ssl('req','-new','-newkey','rsa:2048','-nodes','-config','server.cnf','-keyout','server.key','-out','server.csr')
  ssl('x509','-req','-in','server.csr','-CA','ca.pem','-CAkey','ca.key','-CAcreateserial','-days','1','-sha256','-extfile','server.cnf','-extensions','leaf','-out','server.pem')
  fs.unlinkSync(path.join(root,'ca.key'))
  ssl('verify','-CAfile','ca.pem','-verify_ip',host,'-purpose','sslserver','server.pem')
  ssl('x509','-in','ca.pem','-outform','DER','-out',caName+'.cer')
  const ca=fs.readFileSync(path.join(root,'ca.pem'))
  const key=fs.readFileSync(path.join(root,'server.key'))
  const cert=fs.readFileSync(path.join(root,'server.pem'))
  fs.unlinkSync(path.join(root,'server.key'))

  fs.mkdirSync(build)
  for(const name of ['web','metadata.ts','collections.ts','repertoire-loader.ts','repertoire.ts','repertoire-store.ts',
    'repertoire-sync.ts','repertoire-session.ts',...packageRuntimeFiles,'music.ts','main.ts','playlist-ui.ts','playlists.ts','preferences.ts',
    'playlist-store.ts','wake.ts','style.css','index.html','package.json','build-web.mjs'])
    fs.cpSync(path.join(repo,name),path.join(build,name),{recursive:true})
  fs.symlinkSync(path.join(repo,'node_modules'),path.join(build,'node_modules'),process.platform==='win32'?'junction':'dir')
  const manifestFile=path.join(build,'web','manifest.webmanifest')
  const webManifest=JSON.parse(fs.readFileSync(manifestFile,'utf8'))
  fs.writeFileSync(manifestFile,JSON.stringify({...webManifest,name:diagnostic?'Accordi Collaudo I04':'Accordi Collaudo I02.7',short_name:'Accordi Test'}))
  if(diagnostic) {
    // Solo la copia temporanea, non il sorgente applicativo. Il worker
    // verifica anche questo offline.js come una delle risorse normali.
    fs.appendFileSync(path.join(build,'web','offline.js'),'\n'+fs.readFileSync(path.join(repo,'repertoire-i04-observer.js'),'utf8'))
  }
  const buildInput=path.join(build,'build-input.json')
  fs.writeFileSync(buildInput,JSON.stringify({collections:base,persistentRepertoire:true,repertoireBaseUrl:url+'data/',
    playlistSnapshot:JSON.stringify(playlist),preferenceSnapshot:JSON.stringify(preferences)}))
  const apps=new Map()
  for(const version of ['A','B']){
    execFileSync(process.execPath,[path.join(build,'build-web.mjs')],{cwd:build,env:{...process.env,
      REPERTOIRE_BUILD_INPUT:buildInput,APP_REVISION:(diagnostic?'I04-':'I027-')+version,CHORDS_RELEASE:(diagnostic?'I04-':'I027-')+session+'-'+version,
      DATA_REVISION:'',APP_BUILD_TIME:new Date().toISOString()},stdio:'inherit'})
    const dist=path.join(build,'dist-web')
    const assets=new Map()
    for(const name of fs.readdirSync(dist,{recursive:true}).map(p=>p.replaceAll('\\','/'))){
      if(name==='assets')continue
      assert.match(name,/^(index\.html|offline\.js|sw\.js|manifest\.webmanifest|icon-(192|512)\.png|assets\/index-[\w-]+\.(js|css))$/)
      assets.set(name,fs.readFileSync(path.join(dist,name)))
    }
    assert.equal(assets.size,8)
    apps.set(version,assets)
  }
  assert.ok(!apps.get('A').get('sw.js').equals(apps.get('B').get('sw.js')))

  server=createServer({key,cert,minVersion:'TLSv1.2'},(req,res)=>{
    const ip=req.socket.remoteAddress
    if(!allowed.has(ip))return res.writeHead(403).end()
    if(req.method!=='GET'||req.headers.host!==host+':'+port)return res.writeHead(400).end()
    const pathname=req.url
    if(pathname==='/data/manifest.json'){
      hit(ip,'manifest '+remote)
      return send(res,Buffer.from(JSON.stringify(r(remote).manifest)),'application/json')
    }
    const match=/^\/data\/snapshots\/([1-5])\/repertoire\.json$/.exec(pathname)
    if(match){
      const n=Number(match[1]),fixture=r(n)
      if(pathname!=='/data/'+fixture.manifest.snapshot.path)return res.writeHead(404).end()
      hit(ip,'snapshot '+n)
      console.log('DOWNLOAD',ip,'revision',n,'gzip',fixture.gzip.length,holding?'held':'sent')
      if(!holding)return snapshot(res,fixture)
      const entry={res,fixture}
      entry.timeout=setTimeout(()=>{waiting.delete(entry);res.writeHead(503).end();console.log('Hold expired')},holdLimit)
      waiting.add(entry)
      res.on('close',()=>{clearTimeout(entry.timeout);waiting.delete(entry)})
      return
    }
    const name=pathname==='/'?'index.html':pathname.slice(1)
    const assets=apps.get(app)
    const body=assets.get(name)||(name.startsWith('assets/')?apps.get(app==='A'?'B':'A').get(name):undefined)
    if(!body)return res.writeHead(404).end()
    if(name==='index.html'||name==='sw.js')hit(ip,name+' '+app)
    send(res,body,mime[name.split('.').pop()]||'application/octet-stream')
  })
  server.on('connection',socket=>{if(!allowed.has(socket.remoteAddress))socket.destroy()})
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,host,resolve)})
  function fetchLocal(suffix){
    return new Promise((resolve,reject)=>{
      const req=get(url+suffix,{ca,timeout:5000},res=>{
        const parts=[]
        res.on('data',data=>parts.push(data))
        res.on('end',()=>resolve({status:res.statusCode,bytes:Buffer.concat(parts),encoding:res.headers['content-encoding']}))
        res.on('error',reject)
      })
      req.on('error',reject);req.on('timeout',()=>req.destroy(Error('TLS preflight timeout')))
    })
  }
  const check=await fetchLocal('data/'+r(1).manifest.snapshot.path)
  assert.equal(check.status,200);assert.equal(check.encoding,'gzip');assert.ok(check.bytes.equals(r(1).gzip))
  assert.equal((await fetchLocal('server.key')).status,404)
  assert.equal((await fetchLocal('report.json')).status,404)
  console.log('HTTPS preflight (trusted CA, IP SAN, exact gzip, private paths denied) OK')
  console.log('URL='+url,'\nCA_CERT='+path.join(root,caName+'.cer'))
  console.log(ssl('x509','-in','ca.pem','-noout','-fingerprint','-sha256').toString().trim())
  console.log('Test app: Accordi Test. CA name:',caName,'| closes in 2 hours')
  console.log('Commands: rev 1..5 | hold | release | app A/B | status | quit')
  if(diagnostic)console.log('I04 observer enabled: wait for server waiting >0, release only in reader, wait for STAGING LETTORE OK before library. Page token must not change.')
  terminal=createInterface({input:process.stdin,output:process.stdout,terminal:!!process.stdin.isTTY})
  terminal.on('line',line=>{
    const cmd=line.trim()
    if(/^rev [1-5]$/.test(cmd)){remote=Number(cmd.slice(-1));console.log('Remote repertoire revision',remote)}
    else if(cmd==='hold'){holding=true;console.log('Hold new snapshots (20s max each)')}
    else if(cmd==='release'){
      holding=false
      for(const entry of waiting){clearTimeout(entry.timeout);snapshot(entry.res,entry.fixture)}
      waiting.clear();console.log('Released')
    }else if(/^app [AB]$/.test(cmd)){app=cmd.slice(-1);console.log('App version',app,'repertoire revision unchanged',remote)}
    else if(cmd==='status')console.log(JSON.stringify({app,remote,holding,waiting:waiting.size,requests:Object.fromEntries(counts)}))
    else if(cmd==='quit')cleanup()
    else console.log('Unknown command')
  })
  terminal.on('close',cleanup)
  process.once('SIGINT',cleanup);process.once('SIGTERM',cleanup)
  timer=setTimeout(cleanup,2*60*60*1000)
}catch(e){console.error(e.message);process.exitCode=1;cleanup()}
