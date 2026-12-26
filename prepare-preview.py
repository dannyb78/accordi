"""Compone il sito locale: demo verificata + Preview. Nessun deploy."""
import hashlib
import io
import os
import json
from pathlib import Path
import shutil
import sys
import urllib.request
from zipfile import ZipFile, ZIP_DEFLATED

demo, app, destination = map(Path, sys.argv[1:4])
revision = sys.argv[4]
playlist_flag = ' --playlists' if '--playlists' in sys.argv else ''
if playlist_flag:
    assert (app/'playlist-store.ts').is_file()
if '--preferences' in sys.argv:
    assert playlist_flag and (app/'preferences.ts').is_file()
    playlist_flag += ' --preferences'
if '--live-data' in sys.argv:
    assert '--preferences' in sys.argv
    playlist_flag += ' --live-data'
preview = app/'dist/preview'
files = {p.relative_to(demo).as_posix():p for p in demo.rglob('*') if p.is_file()}
assert len(files) == 10 and 'sorgenti.zip' in files
assert not destination.exists()
shutil.copytree(demo,destination)
# Il workflow confronta tutti i file con D18 online; lo ZIP può avere timestamp
# diversi. Confrontare i membri, poi conservare esattamente lo ZIP online.
if '--verify-live' in sys.argv:
    for name,p in files.items():
        url = 'https://dannyb78.github.io/accordi/'+name
        with urllib.request.urlopen(url,timeout=30) as response:
            data = response.read()
        if name == 'sorgenti.zip':
            with ZipFile(p) as a, ZipFile(io.BytesIO(data)) as b:
                assert sorted(a.namelist()) == sorted(b.namelist())
                assert all(a.read(n) == b.read(n) for n in a.namelist())
            (destination/name).write_bytes(data)
        else:
            assert p.read_bytes() == data, 'Demo D18 cambiata: '+name
        print('D18 verificata:',name,flush=True)
target=destination/'preview'
shutil.copytree(preview,target)
names=[p.relative_to(target).as_posix() for p in target.rglob('*') if p.is_file()]
assert len(names)==8 and all(not n.endswith('.crd') for n in names)
worker=(target/'sw.js').read_text()
integrity=json.loads(worker.splitlines()[0].removeprefix('const integrity = '))
assert set(integrity)==set(names)-{'sw.js'}
import base64
for name,value in integrity.items():
    assert value == 'sha256-'+base64.b64encode(hashlib.sha256((target/name).read_bytes()).digest()).decode()
notices=(demo/'avvisi.txt').read_text()
(target/'avvisi.txt').write_text(notices+'\nPreview: repertorio di prova pubblico, escluso dalla GPL del software. Diritti dei rispettivi titolari.\n')
# Stessa versione delle dipendenze della D18. Sostituire tutti i sorgenti
# del progetto con la revisione applicativa effettivamente utilizzata.
with ZipFile(demo/'sorgenti.zip') as base, ZipFile(target/'sorgenti.zip','w',ZIP_DEFLATED) as out:
    for name in base.namelist():
        if name.startswith('vendor/'):
            out.writestr(name,base.read(name))
    for name in ('LICENSE LICENSING.md package.json package-lock.json build-web.mjs build-preview.mjs '
                 'catalog.mjs collections.mjs collections.ts repertoire-loader.ts repertoire.ts repertoire-store.ts repertoire-sync.ts repertoire-session.ts index.html style.css main.ts wake.ts metadata.ts '
                 'music.ts web/manifest.webmanifest web/sw.js web/offline.js web/icon-192.png web/icon-512.png').split():
        out.write(app/name,name)
    if (app/"preferences.ts").exists():
        out.write(app/"preferences.ts","preferences.ts")
    if (app/"playlist-ui.ts").exists():
        for name in ("playlist-ui.ts","playlists.ts","playlist-store.ts"):
            out.write(app/name,name)
    out.write(target/'avvisi.txt','avvisi.txt')
    out.writestr('BUILD.txt',f'Node 24. npm ci. Scaricare la revisione dati https://github.com/dannyb78/accordi/tree/{revision}\n'
                 f'Eseguire node build-preview.mjs PERCORSO_DATI {revision}{playlist_flag}\n'
                 'Il percorso contiene songs/, collections.json e song-ids.json. Repertorio escluso dalla licenza software.\n'
                 + ('Con --playlists serve anche playlists.json della medesima revisione.\n' if playlist_flag else '') +
                 ('Con --preferences serve preferences.json della stessa revisione.\n' if '--preferences' in sys.argv else '') +
                 f'Risorse ricostruite in dist/preview/. Impostare CHORDS_RELEASE={os.getenv("CHORDS_RELEASE") or revision} prima del comando.\n')
assert len([p for p in destination.rglob('*') if p.is_file()])==20
print('Sito combinato verificato: 10 file D18 e 10 Preview.')
