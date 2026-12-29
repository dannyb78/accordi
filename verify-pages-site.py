"""Independent final gate, after I03 packaging and before the single Pages upload."""
import importlib.util
import json
import re
import sys
from pathlib import Path
from zipfile import ZipFile

spec = importlib.util.spec_from_file_location('prepare_official', Path(__file__).with_name('prepare-official.py'))
p = importlib.util.module_from_spec(spec)
spec.loader.exec_module(p)


def verify(root, site, input_dir, vendor, notices):
    actual = p.files(site)
    if len(actual) != 11 or not {'release.json', 'avvisi.txt', 'sorgenti.zip'} <= set(actual):
        p.fail('Attesi esattamente 11 file Pages')
    release = json.loads(actual.pop('release.json'))
    config = json.loads(p.regular(input_dir/'release-config.json'))
    manifest = json.loads(p.regular(input_dir/'manifest.json'))
    if config.get('mode') != 'official':
        p.fail('Fixture non pubblicabile')
    expected = {'schemaVersion': 1, 'config': config, 'manifest': manifest,
                'files': {n: p.sha(b) for n, b in sorted(actual.items())}}
    version = re.match(r'^v?(\d+)\.(\d+)', config.get('version',''))
    if version and (int(version[1]) > 0 or int(version[2]) >= 8):
        expected['clientSchemaVersion'] = 2
    if release != expected:
        p.fail('Metadati o impronte artefatto diversi dagli input approvati')
    web = {n: b for n, b in actual.items() if n not in {'avvisi.txt', 'sorgenti.zip'}}
    p.check_web(web)
    if actual['avvisi.txt'] != notices:
        p.fail('Avvisi diversi dalle dipendenze verificate')
    revision = manifest.get('repertoireRevision')
    if type(revision) is not int or revision < 1 or manifest.get('schemaVersion') not in (1, 2) or (manifest.get('schemaVersion') == 2 and expected.get('clientSchemaVersion') != 2) or manifest['snapshot']['path'] != f'snapshots/{revision}/repertoire.json' or manifest.get('sourceRevision') != config['sourceRevision'] or manifest['snapshot']['sha256'] != config['snapshotSha256']:
        p.fail('Manifest input incoerente')
    input_snapshot = p.regular(input_dir/manifest['snapshot']['path'])
    if p.sha(input_snapshot) != config['snapshotSha256'] or len(input_snapshot) != manifest['snapshot']['bytes']:
        p.fail('Snapshot input alterato')
    for name in ('playlists', 'preferences'):
        if p.sha(p.regular(input_dir/(name+'.json'))) != config[name+'Sha256']:
            p.fail('Dati condivisi input alterati')
    expected_entries = {n: p.regular(root/n) for n in p.SOURCES} | vendor | {'avvisi.txt': notices}
    extra = {'BUILD.txt', 'vendor/vite/modulepreload-polyfill.js'}
    with ZipFile(site/'sorgenti.zip') as archive:
        if archive.testzip() or archive.namelist() != sorted(set(expected_entries)|extra):
            p.fail('ZIP con risorse mancanti, inattese o duplicate')
        for name, data in expected_entries.items():
            if archive.read(name) != data:
                p.fail('Sorgente ZIP non corrispondente: '+name)
        if any(not archive.read(n) for n in extra):
            p.fail('Istruzioni o polyfill mancanti')
    return p.sha(p.regular(site/'release.json'))


def main():
    if len(sys.argv) != 4:
        p.fail('Uso: python verify-pages-site.py SITE INPUT ARCHIVIO_UPSTREAM')
    site, inputs, upstream = (Path(arg).resolve() for arg in sys.argv[1:])
    if site != p.ROOT/'dist'/'site':
        p.fail('Solo dist/site è pubblicabile')
    digest = verify(p.ROOT, site, inputs, p.vendor_sources(p.ROOT, upstream), p.dependency_notices(p.ROOT))
    print('PAGES-SITE OK: 11 file, manifest, worker, avvisi e sorgenti; release.json SHA-256 '+digest)


if __name__ == '__main__':
    main()
