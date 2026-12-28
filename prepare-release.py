"""Crea solo un pacchetto locale della demo. Python 3.11+, Node 24, npm ci."""
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import shutil
import subprocess
import sys
import tarfile
import tempfile
from zipfile import ZipFile, ZIP_DEFLATED

revision = '445f38ee269313be8ba7bc00aa4636af277075da'
expected = '560ecde4ed65dc922123055f5d5a9919df3ee3fdb38b0ba40b87c51ba70da157'
upstream = Path(sys.argv[1])
if hashlib.sha256(upstream.read_bytes()).hexdigest() != expected:
    raise SystemExit('Archivio ChordSheetJS diverso da quello verificato. Controllare la provenienza.')
target = Path('dist/m07')
polyfill = target / 'polyfill.js'
polyfill.unlink(missing_ok=True)
subprocess.run(['node','build-web.mjs','--release'],check=True)
subprocess.run(['node','check-release.mjs'],check=True)
if not polyfill.stat().st_size:
    raise SystemExit('Polyfill Vite non disponibile')
license_file = Path('LICENSE')
if license_file.read_bytes() != Path('node_modules/chordsheetjs/LICENSE').read_bytes():
    raise SystemExit('Verificare il testo della GPL')
inputs = """LICENSE LICENSING.md package.json package-lock.json build-web.mjs
check-release.mjs prepare-release.py index.html style.css main.ts playlist-ui.ts playlists.ts playlist-store.ts preferences.ts wake.ts metadata.ts collections.ts repertoire-loader.ts repertoire.ts repertoire-store.ts repertoire-sync.ts repertoire-session.ts
music.ts web/manifest.webmanifest web/sw.js web/offline.js web/icon-192.png web/icon-512.png""".split()
release = os.getenv('CHORDS_RELEASE','')
if release and not all(c.isascii() and (c.isalnum() or c in '-._') for c in release):
    raise SystemExit('Usare un identificatore di rilascio pubblico alfanumerico con trattini, punti o underscore')
with tempfile.TemporaryDirectory(dir=target) as tmp:
    site = Path(tmp)/'site'
    shutil.copytree('dist-web',site)
    notices = Path('LICENSING.md').read_text(encoding='utf8')+'\n\n'+(target/'THIRD-PARTY-NOTICES.txt').read_text(encoding='utf8')
    (site/'avvisi.txt').write_text(notices,encoding='utf8')
    with ZipFile(site/'sorgenti.zip','w',ZIP_DEFLATED) as out:
        for name in inputs:
            path = Path(name)
            if path.is_symlink() or not path.is_file():
                raise SystemExit('Sorgente mancante o non regolare')
            out.write(path,name)
        out.write(site/'avvisi.txt','avvisi.txt')
        out.write(polyfill,'vendor/vite/modulepreload-polyfill.js')
        out.writestr('BUILD.txt',f"""Node 24. Eseguire npm ci e node build-web.mjs --release.
CHORDS_RELEASE={release} (lasciare non impostata se vuota).
La build del lettore usa le versioni npm fissate dal lockfile.
Non occorre alcun archivio musicale esterno. Gli altri comandi npm del
repository riguardano il progetto completo. Il controllo del repertorio
e la preparazione del pacchetto si eseguono nel repository originale.
Sorgenti ChordSheetJS del modulo principale: vendor/ChordSheetJS.
Revisione {revision}. Generatori e grammatiche inclusi.
I font di input per il generatore della libreria conservano la licenza
SIL OFL 1.1 in src/formatter/pdf_formatter/fonts/ChordSheetSymbols.OFL.txt.
Il modulo PDF opzionale non viene distribuito.
I sorgenti esatti della mappa del modulo npm sono in vendor/module-source.
""")
        mapping = json.loads(Path('node_modules/chordsheetjs/lib/module.js.map').read_bytes())
        for name,content in zip(mapping['sources'],mapping['sourcesContent'],strict=True):
            if not name.startswith('src/') or '..' in name or '\\' in name or not content:
                raise SystemExit('Verificare mappa sorgenti')
            out.writestr('vendor/module-source/'+name,content)
        with tarfile.open(upstream,'r:gz') as archive:
            for entry in archive:
                if not entry.isfile():
                    continue
                rel = PurePosixPath(entry.name).relative_to('ChordSheetJS-'+revision)
                if '..' in rel.parts or '\\' in str(rel):
                    raise SystemExit('Percorso inatteso')
                # Solo il modulo usato, senza PDF, esempi o test musicali.
                if rel.parts[0] not in {'src','data','script','LICENSE','package.json','yarn.lock',
                                        'tsconfig.json','unibuild.ts','.yarnrc.yml'}:
                    continue
                if 'pdf_formatter' in rel.parts and rel.name != 'ChordSheetSymbols.OFL.txt':
                    continue
                out.writestr('vendor/ChordSheetJS/'+str(rel),archive.extractfile(entry).read())
    with ZipFile(site/'sorgenti.zip') as check:
        if check.testzip() or 'vendor/ChordSheetJS/LICENSE' not in check.namelist():
            raise SystemExit('Pacchetto incompleto')
    destination = target/'site'
    if destination.exists():
        raise SystemExit('Spostare il precedente dist/m07/site prima di ripetere la preparazione')
    site.rename(destination)
print('Pacchetto locale pronto in dist/m07/site')
