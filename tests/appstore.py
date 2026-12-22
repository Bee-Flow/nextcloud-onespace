# SPDX-License-Identifier: AGPL-3.0-or-later
"""Offline checks for the App Store release gate."""
import io
import json
import os
from pathlib import Path
import sys
import tarfile
import tempfile
import unittest
from unittest.mock import patch
import xml.etree.ElementTree as ET

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import appstore as store

INFO = '<info><id>onespace</id><name>OneSpace</name><version>2.6.3</version></info>'
LATEST = {'tag_name': 'v2.6.3', 'draft': False, 'prerelease': False}
# Stand-ins for certificate bytes. The real chain is checked by OpenSSL and Nextcloud.
CERT = '-----BEGIN CERTIFICATE-----\nYWJj\n-----END CERTIFICATE-----\n'
APP = [('onespace/appinfo/info.xml', INFO.encode()), ('onespace/js/app.js', b'hello')]
MANIFEST = (store.SIGNATURE, json.dumps({'certificate': CERT}).encode())


def package(path, entries):
    with tarfile.open(path, 'w:gz') as archive:
        for name, data in entries:
            entry = tarfile.TarInfo(name)
            if data is None:
                entry.type = tarfile.SYMTYPE
                entry.linkname = 'target'
                archive.addfile(entry)
            else:
                entry.size = len(data)
                archive.addfile(entry, io.BytesIO(data))


class AppStoreGate(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.base = self.root / store.ARCHIVE
        self.signed = self.root / store.SIGNED
        self.cert = self.root / 'onespace.crt'
        self.cert.write_text(CERT)
        package(self.base, APP)

    def test_only_latest_stable_release_with_matching_id_and_name(self):
        info = ET.fromstring(INFO)
        for version in ('2.6.3', 'v2.6.3'):
            self.assertEqual(store.release_tag(version, LATEST, info), 'v2.6.3')
        for bad in ('2.6', '2.6.2', '2.6.4', '2.6.3-rc1', 'v2.6.3\n', '../main'):
            with self.subTest(version=bad), self.assertRaises(ValueError):
                store.release_tag(bad, LATEST, info)
        for field in ('draft', 'prerelease'):
            with self.assertRaises(ValueError):
                store.release_tag('2.6.3', dict(LATEST, **{field: True}), info)
        for field in ('id', 'name', 'version'):
            wrong = ET.fromstring(INFO)
            wrong.find(field).text = 'other'
            with self.assertRaises(ValueError):
                store.release_tag('2.6.3', LATEST, wrong)

    def test_calendar_tag_must_match_the_exact_app_version(self):
        for version, tag in [('2026.1222.1', 'v2026.12.22'), ('2026.1222.2', 'v2026.12.22.2'),
                             ('2027.105.1', 'v2027.01.05')]:
            info = ET.fromstring(INFO.replace('2.6.3', version))
            latest = dict(LATEST, tag_name=tag)
            for value in (tag, tag[1:]):
                self.assertEqual(store.release_tag(value, latest, info), tag)
            for wrong in [tag + '.1', 'v' + version, 'v2026.12.22.3', 'v2027.1.5', 'v2.6.3']:
                with self.subTest(wrong=wrong), self.assertRaises(ValueError):
                    store.release_tag(wrong, dict(LATEST, tag_name=wrong), info)

    def test_existing_package_keeps_all_files_and_only_adds_the_manifest(self):
        package(self.signed, APP + [MANIFEST])
        store.check_package(self.base, self.signed, self.cert)
        self.cert.write_text(CERT.replace('YWJj', 'eHl6'))
        with self.assertRaisesRegex(ValueError, 'different certificate'):
            store.check_package(self.base, self.signed, self.cert)

    def test_reject_modified_missing_duplicate_extra_and_linked_files(self):
        for entries in (APP, APP[:1] + [MANIFEST], APP + [MANIFEST] * 2,
                        APP + [APP[0], MANIFEST], APP + [('../bad', b'bad'), MANIFEST],
                        APP[:1] + [(APP[1][0], None), MANIFEST],
                        APP[:1] + [(APP[1][0], b'other'), MANIFEST]):
            with self.subTest(entries=entries), self.assertRaises(ValueError):
                package(self.signed, entries)
                store.check_package(self.base, self.signed, self.cert)

    def test_non_main_fails_before_network_or_signing(self):
        with patch.dict(os.environ, {'GITHUB_REF': 'refs/heads/feature'}), \
                patch.object(store.subprocess, 'check_output') as api:
            with self.assertRaisesRegex(ValueError, 'main'):
                store.prepare(self.root)
            api.assert_not_called()


if __name__ == '__main__':
    unittest.main()
