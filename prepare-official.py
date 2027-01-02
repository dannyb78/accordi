"""I03: prepara e verifica il solo pacchetto locale; nessun deploy."""
import hashlib
import json
import re
import shutil
import stat
import subprocess
import sys
import tarfile
import tempfile
from pathlib import Path, PurePosixPath
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parent
REVISION = '445f38ee269313be8ba7bc00aa4636af277075da'
UPSTREAM_SHA = '560ecde4ed65dc922123055f5d5a9919df3ee3fdb38b0ba40b87c51ba70da157'
SOURCES = """LICENSE LICENSING.md repertoire-navigation.ts editor-ui.ts editor-source.ts editor-github.ts import-crd.ts import-ui.ts reader-render.ts package.json package-lock.json build-web.mjs build-release.mjs release-input.mjs
prepare-official.py index.html style.css main.ts playlist-ui.ts playlist-sets.ts playlists.ts playlist-store.ts preferences.ts wake.ts metadata.ts collections.ts
repertoire-loader.ts repertoire.ts repertoire-store.ts repertoire-sync.ts repertoire-session.ts music.ts
repertoire-v2.ts repertoire-legacy.ts repertoire-model.ts repertoire-loader-v2.ts repertoire-store-v2.ts repertoire-session-v2.ts repertoire-scope.mjs repertoire-scope.json
web/manifest.webmanifest web/sw.js web/offline.js web/icon-192.png web/icon-512.png""".split()
APP = re.compile(r'^(index\.html|offline\.js|sw\.js|manifest\.webmanifest|icon-(192|512)\.png|assets/index-[\w-]+\.(js|css))$')

def fail(message):
    raise ValueError(message)

def sha(data):
    return hashlib.sha256(data).hexdigest()

def same_license(left, right):
    # Git on Windows can check out the GPL text as CRLF while the upstream
    # archive and npm package use LF. Compare every byte after *only* this
    # normalization; preserve original source/license bytes in the ZIP.
    return (isinstance(left, bytes) and isinstance(right, bytes)
            and left.replace(b'\r\n', b'\n') == right.replace(b'\r\n', b'\n'))

def regular(path):
    if path.is_symlink() or not path.is_file() or path.stat().st_nlink != 1:
        fail('File non regolare: '+path.name)
    return path.read_bytes()

def files(root):
    if root.is_symlink() or not root.is_dir():
        fail('Directory non valida')
    out = {}
    for p in root.rglob('*'):
        if p.is_symlink():
            fail('Link non ammesso')
        if not p.is_dir():
            out[p.relative_to(root).as_posix()] = regular(p)
    return out

def check_web(web):
    import base64
    app = {re.sub(r'^assets/index-[\w-]+\.', 'assets/index.', n) for n in web}
    expected = {'index.html','offline.js','sw.js','manifest.webmanifest','icon-192.png','icon-512.png','assets/index.js','assets/index.css'}
    if len(web) != 8 or app != expected or any(not APP.fullmatch(n) for n in web):
        fail('Risorse applicative inattese')
    lines = web['sw.js'].decode().splitlines()
    integrity = json.loads(lines[0].removeprefix('const integrity = '))
    hashes = {n:'sha256-'+base64.b64encode(hashlib.sha256(b).digest()).decode() for n,b in web.items() if n != 'sw.js'}
    if integrity != hashes:
        fail('Impronte del worker incoerenti')
    if not all(('href="./'+n+'"').encode() in web['index.html'] for n in ('avvisi.txt','sorgenti.zip')):
        fail('Collegamenti licenze assenti')

def dependency_notices(root):
    lock = json.loads(regular(root/'package-lock.json'))['packages']
    runtime = [n for n,p in lock.items() if n and not p.get('dev')]
    if runtime != ['node_modules/chordsheetjs']:
        fail('Dipendenze runtime da riesaminare')
    for name,version,lic in [('chordsheetjs','18.0.0','GPL-2.0-only'),('vite','8.4.5','MIT')]:
        for info in (lock['node_modules/'+name],json.loads(regular(root/'node_modules'/name/'package.json'))):
            if (info['version'],info['license']) != (version,lic):
                fail('Dipendenza da riesaminare: '+name)
    gpl = regular(root/'LICENSE')
    if not same_license(gpl, regular(root/'node_modules/chordsheetjs/LICENSE')):
        fail('Testo GPL non corrispondente')
    mit = regular(root/'node_modules/vite/LICENSE.md').decode().split('# Licenses of bundled dependencies')[0]
    if 'THE SOFTWARE IS PROVIDED' not in mit:
        fail('Avviso MIT incompleto')
    return regular(root/'LICENSING.md')+b'\n\n'+(
        f'ChordSheetJS 18.0.0 · Martijn Versluis · GPL-2.0-only\nRevisione {REVISION}\n'
    ).encode()+gpl+'\n\nVite 8.4.5 · modulepreload polyfill · MIT\n'.encode()+mit.encode()

def add(entries,name,data):
    rel = PurePosixPath(name)
    if rel.is_absolute() or '..' in rel.parts or '\\' in name or name in entries or rel.as_posix() != name:
        fail('Percorso archivio inatteso o duplicato')
    entries[name] = data

def vendor_sources(root, upstream):
    if sha(regular(upstream)) != UPSTREAM_SHA:
        fail('Archivio upstream diverso dalla revisione verificata')
    entries = {}
    mapping = json.loads(regular(root/'node_modules/chordsheetjs/lib/module.js.map'))
    for name,content in zip(mapping['sources'],mapping['sourcesContent'],strict=True):
        if not name.startswith('src/') or not isinstance(content,str) or not content:
            fail('Mappa dei sorgenti non valida')
        add(entries,'vendor/module-source/'+name,content.encode())
    with tarfile.open(upstream,'r:gz') as archive:
        for entry in archive:
            if not entry.isfile():
                continue
            rel = PurePosixPath(entry.name).relative_to('ChordSheetJS-'+REVISION)
            if '..' in rel.parts or '\\' in str(rel) or not rel.parts:
                fail('Percorso upstream non valido')
            if rel.parts[0] not in {'src','data','script','LICENSE','package.json','yarn.lock','tsconfig.json','unibuild.ts','.yarnrc.yml'}:
                continue
            if 'pdf_formatter' in rel.parts and rel.name != 'ChordSheetSymbols.OFL.txt':
                continue
            add(entries,'vendor/ChordSheetJS/'+str(rel),archive.extractfile(entry).read())
    if not same_license(entries.get('vendor/ChordSheetJS/LICENSE'), regular(root/'LICENSE')):
        fail('Licenza upstream non corrispondente')
    return entries

def source_entries(root, stage, notices, vendor):
    entries = {}
    captured = files(stage/'sources')
    if set(captured) != set(SOURCES):
        fail('Elenco sorgenti della build non corrispondente')
    for name in SOURCES:
        if captured[name] != regular(root/name):
            fail('Sorgente modificato durante la build: '+name)
        add(entries,name,captured[name])
    add(entries,'avvisi.txt',notices)
    add(entries,'vendor/vite/modulepreload-polyfill.js',regular(stage/'polyfill.js'))
    for name,data in vendor.items():
        add(entries,name,data)
    add(entries,'BUILD.txt',(
        'Node 24, Python 3.11+, npm ci con il lockfile incluso.\n'
        'Fornire separatamente la directory di input autorizzata con release-config.json, manifest.json, '
        'snapshot indicato dal manifest, playlists.json e preferences.json.\n'
        'I metadati release.json indicano configurazione e hash degli input necessari; nessun dato musicale nello ZIP.\n'
        'Eseguire node build-release.mjs DIRECTORY_INPUT per ricostruire gli otto file web.\n'
        'Per ricostruire il pacchetto completo: python prepare-official.py DIRECTORY_INPUT ARCHIVIO_UPSTREAM --reconstruct\n'
        f'Archivio ChordSheetJS: revisione {REVISION}, SHA-256 {UPSTREAM_SHA}.\n'
        'Sorgenti del modulo, grammatiche e strumenti inclusi; modulo PDF opzionale non distribuito.\n'
        'Gli input font upstream conservano la licenza OFL.\n'
    ).encode())
    return entries

def write_zip(path, entries):
    with ZipFile(path,'w',compression=ZIP_DEFLATED,compresslevel=9) as z:
        for name,data in sorted(entries.items()):
            info = ZipInfo(name,date_time=(1980,1,1,0,0,0))
            info.compress_type = ZIP_DEFLATED
            info.create_system = 3
            info.external_attr = (stat.S_IFREG | 0o644) << 16
            z.writestr(info,data,compress_type=ZIP_DEFLATED,compresslevel=9)

def verify_site(site, web, meta, entries):
    actual = files(site)
    expected_names = set(web)|{'avvisi.txt','sorgenti.zip','release.json'}
    if set(actual) != expected_names or any(actual[n] != b for n,b in web.items()):
        fail('Pacchetto con risorse inattese o alterate')
    check_web(web)
    if actual['avvisi.txt'] != entries['avvisi.txt']:
        fail('Avvisi non corrispondenti')
    with ZipFile(site/'sorgenti.zip') as archive:
        if archive.testzip() or archive.namelist() != sorted(entries) or any(archive.read(n) != b for n,b in entries.items()):
            fail('Archivio sorgenti non corrispondente')
    release = json.loads(actual.pop('release.json'))
    expected = {'schemaVersion':1, **meta, 'files':{n:sha(b) for n,b in sorted(actual.items())}}
    if release != expected:
        fail('Manifest release non corrispondente')

def package(root, stage, destination, upstream):
    if destination.exists():
        fail('Destinazione già esistente')
    web = files(stage/'web')
    check_web(web)
    meta = json.loads(regular(stage/'metadata.json'))
    vendor = vendor_sources(root,upstream)
    notices = dependency_notices(root)
    entries = source_entries(root,stage,notices,vendor)
    destination.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=destination.parent,prefix='.package-') as tmp:
        site = Path(tmp)/'site'
        shutil.copytree(stage/'web',site)
        (site/'avvisi.txt').write_bytes(notices)
        write_zip(site/'sorgenti.zip',entries)
        release = {'schemaVersion':1,**meta,'files':{n:sha(b) for n,b in sorted(files(site).items())}}
        (site/'release.json').write_text(json.dumps(release,ensure_ascii=False,sort_keys=True,indent=2)+'\n',encoding='utf8')
        verify_site(site,web,meta,entries)
        site.rename(destination)

def main():
    if len(sys.argv) not in (3,4) or (len(sys.argv)==4 and sys.argv[3]!='--reconstruct'):
        fail('Uso: python prepare-official.py DIRECTORY_INPUT ARCHIVIO_UPSTREAM [--reconstruct]')
    directory,upstream = map(lambda p:Path(p).resolve(),sys.argv[1:3])
    reconstruct = len(sys.argv)==4
    if sha(regular(upstream)) != UPSTREAM_SHA:
        fail('Archivio upstream non verificato')
    config = json.loads(regular(directory/'release-config.json'))
    mode = config.get('mode')
    if mode not in ('official','fixture'):
        fail('Modalità non valida')
    if mode == 'official' and not reconstruct:
        head = subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip()
        dirty = subprocess.check_output(['git','status','--porcelain','--untracked-files=no'],cwd=ROOT,text=True)
        subprocess.run(['git','ls-files','--error-unmatch','--',*SOURCES],cwd=ROOT,check=True,stdout=subprocess.DEVNULL)
        if head != config['appRevision'] or dirty:
            fail('Checkout applicativo non corrispondente o modificato')
        # Un albero pulito non dimostra l’autorizzazione dei dati: gli hash
        # della configurazione devono provenire dall'approvazione esplicita.
    stage = ROOT/'dist'/('release-stage' if mode=='official' else 'release-test-stage')
    destination = ROOT/'dist'/('reconstructed-site' if reconstruct else 'site' if mode=='official' else 'release-test/site')
    if destination.exists() or stage.exists():
        fail('Spostare il precedente output; nessuna sovrascrittura')
    subprocess.run(['node','build-release.mjs',str(directory)],cwd=ROOT,check=True)
    try:
        if json.loads(regular(stage/'metadata.json'))['config'] != config:
            fail('Configurazione cambiata durante la build')
        package(ROOT,stage,destination,upstream)
    finally:
        shutil.rmtree(stage)
    print('Pacchetto locale verificato:',destination)

if __name__ == '__main__':
    main()
