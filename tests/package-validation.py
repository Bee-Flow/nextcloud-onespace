# SPDX-License-Identifier: AGPL-3.0-or-later
"""Check the install archive without extracting untrusted entries."""
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tarfile
import tempfile
import unittest
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / 'onespace'
ARCHIVE = ROOT / 'onespace.tar.gz'
sys.path.insert(0, str(ROOT / 'scripts'))
from package_contents import validate


class PackageTests(unittest.TestCase):
    def test_repack_rejects_an_existing_signature(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            (root / 'scripts').mkdir()
            script = shutil.copy(ROOT / 'scripts/archive.sh', root / 'scripts')
            shutil.copytree(APP, root / 'onespace')
            (root / 'onespace/appinfo/signature.json').write_text('{}')
            result = subprocess.run(['bash', script], capture_output=True, text=True)
            self.assertNotEqual(result.returncode, 0)
            self.assertIn('Sign a clean copy', result.stderr)
            self.assertFalse((root / ARCHIVE.name).exists())

    def test_store_listing(self):
        info = ET.parse(APP / 'appinfo/info.xml')
        metadata = json.loads((ROOT / 'package.json').read_text())
        self.assertEqual(info.findtext('licence'), metadata['license'])
        self.assertEqual(info.findtext('name'), 'OneSpace')
        for field in ('summary', 'description'):
            self.assertEqual([item.get('lang') for item in info.findall(field)], ['en'])
            self.assertTrue(info.findtext(field, '').strip())
        for guide in ('screenshots.md', 'bee-flow.md'):
            url = f'https://github.com/Bee-Flow/nextcloud-onespace/blob/main/docs/{guide}'
            self.assertIn(f']({url})', info.findtext('description'))
            self.assertTrue((ROOT / 'docs' / guide).is_file())
        shots = [element.text for element in info.findall('screenshot')]
        self.assertTrue(1 <= len(shots) <= 10)
        self.assertEqual(len(shots), len(set(shots)))
        self.assertTrue(shots[0].endswith('/docs/screenshots/home.png'))
        self.assertEqual([i for i, url in enumerate(shots, 1) if '/images/bee-flow/' in url], [4])
        for url in shots:
            with self.subTest(screenshot=url):
                self.assertRegex(url, r'^https://raw\.githubusercontent\.com/Bee-Flow/'
                                      r'nextcloud-onespace/[0-9a-f]{40}/docs/(?:screenshots|images/bee-flow)/[a-z0-9-]+\.png$')
                image = ROOT / 'docs' / url.split('/docs/', 1)[1]
                self.assertLessEqual(image.stat().st_size, 2 * 1024 * 1024)
                self.assertTrue(image.read_bytes().startswith(b'\x89PNG\r\n\x1a\n'))

    def test_archive_contains_only_the_installable_app(self):
        validate(APP)
        checksum = (ROOT / 'onespace.tar.gz.sha256').read_text().split()
        self.assertEqual(checksum, [hashlib.sha256(ARCHIVE.read_bytes()).hexdigest(), ARCHIVE.name])
        expected = {p.relative_to(ROOT).as_posix(): p for p in APP.rglob('*')}
        with tarfile.open(ARCHIVE, 'r:gz') as package:
            for entry in package:
                self.assertIn(entry.name, expected, 'Unexpected or duplicate entry')
                path = expected.pop(entry.name)
                self.assertEqual(entry.mtime, 0)
                self.assertEqual((entry.uid, entry.gid), (0, 0))
                if path.is_dir():
                    self.assertTrue(entry.isdir())
                else:
                    self.assertTrue(entry.isfile())
                    self.assertEqual(entry.size, path.stat().st_size)
                    with package.extractfile(entry) as data:
                        self.assertEqual(data.read(), path.read_bytes(), entry.name)
        self.assertFalse(expected, 'Missing app files')

    def test_rejects_unexpected_files_and_symlinks(self):
        paths = ['.env', 'lib/.private.php', 'copy.zip', 'css/integrations.css',
                 'lib/Controller/OfficeFileController.php', 'js/other.js']
        for name in paths:
            with self.subTest(path=name), tempfile.TemporaryDirectory() as temp:
                path = Path(temp) / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.touch()
                with self.assertRaises(SystemExit):
                    validate(Path(temp))
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / 'config.php'
            path.symlink_to(APP / 'appinfo/info.xml')
            with self.assertRaises(SystemExit):
                validate(Path(temp))


if __name__ == '__main__':
    unittest.main()
