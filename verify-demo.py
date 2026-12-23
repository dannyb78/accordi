"""Verifica il pacchetto prima del caricamento su Pages."""
import json
from pathlib import Path
from zipfile import ZipFile

root = Path('dist/m07/site')
files = {}
for path in root.rglob('*'):
    if path.is_symlink() or (not path.is_dir() and
            (not path.is_file() or path.stat().st_nlink != 1)):
        raise SystemExit('Elemento non ammesso')
    if path.is_file():
        files[path.relative_to(root).as_posix()] = path.read_bytes()

expected = {p.relative_to('dist-web').as_posix(): p.read_bytes()
            for p in Path('dist-web').rglob('*') if p.is_file()}
if len(expected) != 8 or set(files) != set(expected) | {'avvisi.txt', 'sorgenti.zip'}:
    raise SystemExit('Contenuto del sito inatteso')
if any(files[name] != data for name, data in expected.items()):
    raise SystemExit('Risorse modificate dopo il controllo')
for name in ['avvisi.txt', 'sorgenti.zip']:
    if f'href="./{name}"'.encode() not in files['index.html']:
        raise SystemExit('Collegamento mancante')
with ZipFile(root/'sorgenti.zip') as archive:
    names = archive.namelist()
    if any('songs' in Path(n).parts or Path(n).name in {'song-ids.json','collections.json','collections.mjs','vite.config.mjs'}
           or n.lower().endswith(('.crd', '.test.mjs')) for n in names):
        raise SystemExit('Archivio reale non ammesso')
    if archive.read('avvisi.txt') != files['avvisi.txt']:
        raise SystemExit('Avvisi non corrispondenti')
    for name in ['build-web.mjs','index.html','main.ts','playlist-ui.ts','playlists.ts','preferences.ts','playlist-store.ts','style.css','collections.ts','metadata.ts','music.ts','wake.ts']:
        if archive.read(name) != Path(name).read_bytes():
            raise SystemExit('Sorgente non corrispondente: '+name)
    contents = b'\0'.join(archive.read(n) for n in names)
# Marcatori stabili dei dati sintetici M02 e M03, anche nel JS compilato.
markers = (b'ab71cb23-4aea-41f0-b938-1583b515402', b'd214bd1d-f4e2-4595-986b-277af0181386',
           b'7c81f512-559a-4212-848d-', b'a003a003-0e61-4ba0-9c31-00000000000',
           b'Orbita M03', b'Coro delle Vette', b'Coro del Porto')
if any(marker in data for data in [*expected.values(), files['avvisi.txt'], contents]
       for marker in markers):
    raise SystemExit('Fixture multiraccolta nella demo')
for ident, path in json.loads(Path('song-ids.json').read_bytes()):
    tokens = [ident.encode()]
    if path:
        tokens.extend([path.encode(), Path(path).read_bytes()])
    if any(token.strip() and token in contents for token in tokens):
        raise SystemExit('Possibile presenza di contenuti reali nello ZIP')
print('Verificati 10 file e ZIP della demo')
