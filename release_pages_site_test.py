"""Synthetic gate tests; the genuine I03 package is exercised separately."""
import base64
import hashlib
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest

spec = importlib.util.spec_from_file_location('verify_pages_site', Path(__file__).with_name('verify-pages-site.py'))
v = importlib.util.module_from_spec(spec)
spec.loader.exec_module(v)


class PagesSite(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        base = Path(tmp.name)
        self.root, self.site, self.inputs = (base/n for n in ('root','site','input'))
        for directory in (self.root,self.site,self.inputs):
            directory.mkdir()
        self.vendor = {'vendor/ChordSheetJS/src/fixture.ts':b'fixture vendor'}
        self.notices = b'fixture notice'
        self.entries = {n:('fixture '+n).encode() for n in v.p.SOURCES}
        for name, body in self.entries.items():
            dest=self.root/name;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(body)
        self.entries |= self.vendor | {'avvisi.txt':self.notices,'BUILD.txt':b'fixture build','vendor/vite/modulepreload-polyfill.js':b'fixture polyfill'}
        web = {n:b'fixture web' for n in ('offline.js','manifest.webmanifest','icon-192.png','icon-512.png','assets/index-a.js','assets/index-a.css')}
        web['index.html']=b'<a href="./avvisi.txt"></a><a href="./sorgenti.zip"></a>'
        web['sw.js']=('const integrity = '+json.dumps({n:'sha256-'+base64.b64encode(hashlib.sha256(b).digest()).decode() for n,b in web.items()})+'\n').encode()
        for name, body in web.items():
            dest=self.site/name;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(body)
        (self.site/'avvisi.txt').write_bytes(self.notices)
        self.write_zip()
        snapshot=b'fixture snapshot'
        (self.inputs/'snapshots/1').mkdir(parents=True)
        (self.inputs/'snapshots/1/repertoire.json').write_bytes(snapshot)
        (self.inputs/'playlists.json').write_bytes(b'fixture playlists')
        (self.inputs/'preferences.json').write_bytes(b'fixture preferences')
        self.config={'mode':'official','sourceRevision':'a'*40,'snapshotSha256':v.p.sha(snapshot),
            'playlistsSha256':v.p.sha(b'fixture playlists'),'preferencesSha256':v.p.sha(b'fixture preferences')}
        self.manifest={'schemaVersion':1,'repertoireRevision':1,'sourceRevision':'a'*40,
            'snapshot':{'path':'snapshots/1/repertoire.json','bytes':len(snapshot),'sha256':v.p.sha(snapshot)}}
        (self.inputs/'release-config.json').write_text(json.dumps(self.config))
        (self.inputs/'manifest.json').write_text(json.dumps(self.manifest))
        self.rehash()

    def write_zip(self):
        v.p.write_zip(self.site/'sorgenti.zip',self.entries)

    def rehash(self):
        files=v.p.files(self.site);files.pop('release.json',None)
        (self.site/'release.json').write_text(json.dumps({'schemaVersion':1,'config':self.config,'manifest':self.manifest,
            'files':{n:v.p.sha(b) for n,b in sorted(files.items())}}))

    def verify(self):
        return v.verify(self.root,self.site,self.inputs,self.vendor,self.notices)

    def test_valid(self):
        self.assertEqual(self.verify(),v.p.sha((self.site/'release.json').read_bytes()))

    def test_schema2_requires_compatible_client_marker(self):
        self.config['version']='v0.8.0'
        self.manifest['schemaVersion']=2
        (self.inputs/'release-config.json').write_text(json.dumps(self.config))
        (self.inputs/'manifest.json').write_text(json.dumps(self.manifest))
        self.rehash()
        with self.assertRaisesRegex(ValueError,'Metadati'):
            self.verify()
        release=json.loads((self.site/'release.json').read_text())
        release['clientSchemaVersion']=2
        (self.site/'release.json').write_text(json.dumps(release))
        self.verify()
        self.config['version']='v0.7.2'
        (self.inputs/'release-config.json').write_text(json.dumps(self.config))
        self.rehash()
        with self.assertRaisesRegex(ValueError,'Manifest input incoerente'):
            self.verify()

    def test_extra_file(self):
        (self.site/'unexpected.txt').write_bytes(b'X')
        self.rehash()
        with self.assertRaisesRegex(ValueError,'11 file'):
            self.verify()

    def test_wrong_hash(self):
        (self.site/'offline.js').write_bytes(b'X')
        with self.assertRaisesRegex(ValueError,'impronte'):
            self.verify()

    def test_worker_mismatch_even_if_rehashed(self):
        (self.site/'offline.js').write_bytes(b'X')
        self.rehash()
        with self.assertRaisesRegex(ValueError,'worker incoerenti'):
            self.verify()

    def test_source_leak_even_if_rehashed(self):
        self.entries['songs/private.crd']=b'fixture'
        self.write_zip();self.rehash()
        with self.assertRaisesRegex(ValueError,'ZIP con risorse'):
            self.verify()

    def test_source_mismatch_even_if_rehashed(self):
        self.entries['main.ts']=b'other source'
        self.write_zip();self.rehash()
        with self.assertRaisesRegex(ValueError,'Sorgente ZIP'):
            self.verify()

    def test_fixture_refused(self):
        self.config['mode']='fixture'
        (self.inputs/'release-config.json').write_text(json.dumps(self.config));self.rehash()
        with self.assertRaisesRegex(ValueError,'Fixture non pubblicabile'):
            self.verify()

    def test_input_corruption(self):
        (self.inputs/'preferences.json').write_bytes(b'X')
        with self.assertRaisesRegex(ValueError,'input alterati'):
            self.verify()

if __name__=='__main__':
    unittest.main()
