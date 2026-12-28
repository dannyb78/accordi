"""Test isolati del packaging; non sostituiscono il controllo dell'archivio upstream."""
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
from zipfile import ZipFile

spec = importlib.util.spec_from_file_location('prepare_official',Path(__file__).with_name('prepare-official.py'))
p = importlib.util.module_from_spec(spec)
spec.loader.exec_module(p)


class Packaging(unittest.TestCase):
    def test_zip_repeatable(self):
        with tempfile.TemporaryDirectory() as tmp:
            a,b = Path(tmp)/'a.zip',Path(tmp)/'b.zip'
            p.write_zip(a,{'z/file.txt':b'Z','a.txt':b'A'})
            p.write_zip(b,{'a.txt':b'A','z/file.txt':b'Z'})
            self.assertEqual(a.read_bytes(),b.read_bytes())
            with ZipFile(a) as z:
                self.assertEqual(z.namelist(),['a.txt','z/file.txt'])
                self.assertIsNone(z.testzip())

    def test_path_and_duplicate_rejected(self):
        for name in ('../outside','/absolute','a\\b','a//b'):
            with self.subTest(name=name),self.assertRaises(ValueError):
                p.add({},name,b'X')
        with self.assertRaises(ValueError):
            p.add({'a':b'A'},'a',b'B')

    def test_license_crlf_only(self):
        original = (p.ROOT/'LICENSE').read_bytes().replace(b'\r\n', b'\n')
        windows = original.replace(b'\n', b'\r\n')
        self.assertTrue(p.same_license(original, windows))
        self.assertTrue(p.same_license(windows, original))
        self.assertFalse(p.same_license(original, windows+b'altered'))
        self.assertFalse(p.same_license(original, original.replace(b' ', b'', 1)))
        self.assertFalse(p.same_license(original, original.replace(b'\n', b'\r')))
        self.assertFalse(p.same_license(original, None))
        self.assertFalse(p.same_license(original, original.rstrip(b'\n')))

    def test_bad_upstream_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            file = Path(tmp)/'bad.tar.gz'
            file.write_bytes(b'wrong')
            with self.assertRaisesRegex(ValueError,'Archivio upstream diverso'):
                p.vendor_sources(p.ROOT,file)

    def test_worker_corruption_and_site_integrity(self):
        import base64,hashlib
        web = {n:b'data' for n in ('offline.js','manifest.webmanifest','icon-192.png','icon-512.png','assets/index-a.js','assets/index-a.css')}
        web['index.html']=b'<a href="./avvisi.txt"></a><a href="./sorgenti.zip"></a>'
        web['sw.js']=('const integrity = '+json.dumps({n:'sha256-'+base64.b64encode(hashlib.sha256(b).digest()).decode() for n,b in web.items()})+'\n').encode()
        p.check_web(web)
        with self.assertRaises(ValueError):
            p.check_web({**web,'offline.js':b'corrupt'})
        with self.assertRaises(ValueError):
            p.check_web({**web,'private.crd':b'X'})
        with tempfile.TemporaryDirectory() as tmp:
            site=Path(tmp)
            for name,data in web.items():
                target=site/name
                target.parent.mkdir(parents=True,exist_ok=True)
                target.write_bytes(data)
            entries={'avvisi.txt':b'notice','LICENSE':b'license'}
            (site/'avvisi.txt').write_bytes(entries['avvisi.txt'])
            p.write_zip(site/'sorgenti.zip',entries)
            meta={'config':{'mode':'fixture'},'manifest':{}}
            release={'schemaVersion':1,**meta,'files':{n:p.sha(b) for n,b in p.files(site).items()}}
            (site/'release.json').write_text(json.dumps(release))
            p.verify_site(site,web,meta,entries)
            (site/'offline.js').write_bytes(b'different')
            with self.assertRaises(ValueError):
                p.verify_site(site,web,meta,entries)
            (site/'offline.js').write_bytes(web['offline.js'])
            p.write_zip(site/'sorgenti.zip',{**entries,'private.txt':b'X'})
            with self.assertRaises(ValueError):
                p.verify_site(site,web,meta,entries)


if __name__ == '__main__':
    unittest.main()
