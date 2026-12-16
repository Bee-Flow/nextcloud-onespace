# SPDX-License-Identifier: AGPL-3.0-or-later
"""Check the install archive without extracting untrusted entries."""
import hashlib
from pathlib import Path
import sys
import tarfile
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / 'onespace'
ARCHIVE = ROOT / 'onespace.tar.gz'
sys.path.insert(0, str(ROOT / 'scripts'))
from pakketcontrole import validate


class PackageTests(unittest.TestCase):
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
