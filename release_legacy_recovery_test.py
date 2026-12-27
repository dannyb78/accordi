"""I05.5: prova sintetica della composizione legacy già esistente, senza deploy."""
import base64
import hashlib
import io
import json
import runpy
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from zipfile import ZipFile

SCRIPT = Path(__file__).with_name('prepare-preview.py').resolve()
SOURCES = ('LICENSE LICENSING.md package.json package-lock.json build-web.mjs build-preview.mjs '
           'catalog.mjs collections.mjs collections.ts repertoire-loader.ts repertoire.ts repertoire-store.ts '
           'repertoire-sync.ts repertoire-session.ts index.html style.css main.ts wake.ts metadata.ts music.ts '
           'web/manifest.webmanifest web/sw.js web/offline.js web/icon-192.png web/icon-512.png '
           'preferences.ts playlist-ui.ts playlists.ts playlist-store.ts').split()
NAMES = ['index.html','manifest.webmanifest','offline.js','icon-192.png','icon-512.png',
         'assets/synthetic.js','assets/synthetic.css']
def digest(data):
    return 'sha256-'+base64.b64encode(hashlib.sha256(data).digest()).decode()

class RecoveryLegacy(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root=Path(tmp.name)
        self.demo=self.root/'demo'
        self.app=self.root/'app'
        self.preview=self.app/'dist/preview'
        self.dest=self.root/'site'
        for name in SOURCES:
            f=self.app/name
            f.parent.mkdir(parents=True,exist_ok=True)
            f.write_bytes(b'synthetic source')
        for folder in [self.demo,self.preview]:
            for n in NAMES:
                f=folder/n
                f.parent.mkdir(parents=True,exist_ok=True)
                f.write_bytes(('synthetic '+folder.name+' '+n).encode())
            integrity={n:digest((folder/n).read_bytes()) for n in NAMES}
            (folder/'sw.js').write_text('const integrity = '+json.dumps(integrity)+'\n')
        (self.demo/'avvisi.txt').write_text('Synthetic notices')
        with ZipFile(self.demo/'sorgenti.zip','w') as z:
            z.writestr('vendor/synthetic.txt','vendor fixture')
            z.writestr('BUILD.txt','synthetic instructions')
    def compose(self,live=False):
        args=[str(SCRIPT),str(self.demo),str(self.app),str(self.dest),'a'*40,
              '--playlists','--preferences','--live-data']
        if live: args.append('--verify-live')
        with patch.object(sys,'argv',args),patch.dict('os.environ',{'CHORDS_RELEASE':'recovery-test'}):
            runpy.run_path(str(SCRIPT),run_name='__main__')
    def test_explicit_recovery_local_composition_without_network(self):
        with patch('urllib.request.urlopen',side_effect=AssertionError('unexpected network')):
            self.compose()
        files={p.relative_to(self.dest).as_posix() for p in self.dest.rglob('*') if p.is_file()}
        self.assertEqual(len(files),20)
        for n in NAMES+['sw.js','avvisi.txt','sorgenti.zip']:
            self.assertEqual((self.demo/n).read_bytes(),(self.dest/n).read_bytes())
        with ZipFile(self.dest/'preview/sorgenti.zip') as z:
            self.assertIn(b'--live-data',z.read('BUILD.txt'))
            self.assertIn(b'CHORDS_RELEASE=recovery-test',z.read('BUILD.txt'))
            self.assertFalse(any(n.endswith('.crd') or n in ['playlists.json','preferences.json','song-ids.json'] for n in z.namelist()))
    def test_old_live_comparison_rejects_replaced_root(self):
        def response(url,**kwargs):
            if url.endswith('/sorgenti.zip'):
                return io.BytesIO((self.demo/'sorgenti.zip').read_bytes())
            return io.BytesIO(b'official root different from Demo')
        with patch('urllib.request.urlopen',side_effect=response):
            with self.assertRaisesRegex(AssertionError,'Demo D18 cambiata'):
                self.compose(live=True)
    def test_recovery_still_rejects_corrupted_preview(self):
        (self.preview/'assets/synthetic.js').write_bytes(b'changed')
        with patch('urllib.request.urlopen',side_effect=AssertionError('unexpected network')):
            with self.assertRaises(AssertionError):
                self.compose()
    def test_recovery_rejects_existing_output(self):
        self.dest.mkdir()
        (self.dest/'sentinel').write_text('keep')
        with self.assertRaises(AssertionError):
            self.compose()
        self.assertEqual((self.dest/'sentinel').read_text(),'keep')

if __name__=='__main__':
    unittest.main()
