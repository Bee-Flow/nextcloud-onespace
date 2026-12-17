# SPDX-License-Identifier: AGPL-3.0-or-later
"""Offline checks for the PRD release gate, with no GitHub credentials or npm."""
import io
import json
import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch
import zipfile

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import release as gate

REPO = 'example/onespace'
SHA = 'a' * 40
RUN = {
    'id': 42, 'path': '.github/workflows/build-prd.yml',
    'head_branch': 'main', 'head_sha': SHA, 'event': 'workflow_dispatch',
    'status': 'completed', 'conclusion': 'success', 'run_attempt': 2,
    'repository': {'full_name': REPO}, 'head_repository': {'full_name': REPO},
}


class ReleaseTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.addCleanup(os.chdir, Path.cwd())
        os.chdir(temp.name)
        Path('onespace/appinfo').mkdir(parents=True)
        Path('onespace/appinfo/info.xml').write_text(
            '<info><id>onespace</id><version>2.6.1</version><dependencies>'
            '<nextcloud min-version="35" max-version="35"/></dependencies></info>')
        Path(gate.ARCHIVE).write_bytes(b'tested archive')
        Path(gate.CHECKSUM).write_text(f"{gate.digest(b'tested archive')}  {gate.ARCHIVE}\n")
        self.info = gate.manifest(REPO, SHA, 42, 2)

    def candidate(self, **overrides):
        files = {gate.ARCHIVE: Path(gate.ARCHIVE).read_bytes(),
                 gate.CHECKSUM: Path(gate.CHECKSUM).read_bytes(),
                 gate.MANIFEST: json.dumps(self.info)}
        buffer = io.BytesIO()
        with zipfile.ZipFile(buffer, 'w') as package:
            for name, value in (files | overrides).items():
                package.writestr(name, value)
        data = buffer.getvalue()
        artifact = {'id': 1, 'name': 'onespace-prd-2', 'workflow_run': {'id': 42},
                    'expired': False, 'digest': 'sha256:' + gate.digest(data)}
        return artifact, data

    def test_only_green_dispatched_main_build(self):
        self.assertEqual(gate.check_run(RUN, REPO, SHA, 42), 2)
        for key, value in {
            'id': 43, 'path': '.github/workflows/check.yml', 'head_sha': 'b' * 40,
            'head_branch': 'feature', 'event': 'pull_request', 'status': 'in_progress',
            'conclusion': 'failure', 'repository': {'full_name': 'another/repo'},
            'head_repository': {'full_name': 'untrusted/fork'},
        }.items():
            with self.subTest(key=key), self.assertRaises(ValueError):
                gate.check_run(RUN | {key: value}, REPO, SHA, 42)

    def test_artifact_must_match_attempt_and_digest(self):
        artifact, data = self.candidate()
        gate.check_artifact(artifact, data, self.info)
        for key, value in {'name': 'onespace-prd-1', 'workflow_run': {'id': 43},
                           'expired': True, 'digest': 'sha256:wrong'}.items():
            with self.subTest(key=key), self.assertRaises(ValueError):
                gate.check_artifact(artifact | {key: value}, data, self.info)

    def test_tampering_is_rejected_even_with_valid_zip_digest(self):
        for name, value in {gate.ARCHIVE: b'forged archive', gate.CHECKSUM: 'bad',
                            gate.MANIFEST: json.dumps(self.info | {'sha': 'wrong'}),
                            '../extra': 'bad'}.items():
            with self.subTest(name=name), self.assertRaises(ValueError):
                gate.check_artifact(*self.candidate(**{name: value}), self.info)

    def test_strictly_increasing_version(self):
        tags = ['v2.6.1', 'v2.9.4', 'preview']
        self.assertTrue(gate.version_available('2.10.0', tags))
        self.assertFalse(gate.version_available('2.9.4', tags))
        self.assertFalse(gate.version_available('2.4.0', tags))
        with self.assertRaises(ValueError):
            gate.version_available('2.9.5-beta', tags)

    def test_check_reports_existing_version_but_publish_refuses(self):
        artifact, data = self.candidate()
        responses = {
            'commits/main': {'sha': SHA}, 'actions/runs/42': RUN,
            'actions/runs/42/artifacts?name=onespace-prd-2': {'artifacts': [artifact]},
            'actions/artifacts/1/zip': data,
            'git/matching-refs/tags/v': [{'ref': 'refs/tags/v2.6.1'}],
        }

        def request(args):
            path = args[2].removeprefix('repos/' + REPO + '/')
            value = responses[path]
            return value if isinstance(value, bytes) else json.dumps(value).encode()

        env = {'GITHUB_REF': 'refs/heads/main', 'GITHUB_REPOSITORY': REPO, 'GITHUB_SHA': SHA,
               'GITHUB_RUN_ID': '42', 'GITHUB_RUN_ATTEMPT': '2', 'GITHUB_OUTPUT': 'output',
               'GITHUB_STEP_SUMMARY': 'summary', 'BUILD_RUN_ID': '42', 'MODE': 'check'}
        with patch.dict(os.environ, env), patch.object(sys, 'argv', ['release.py', 'candidate']), \
                patch.object(gate.subprocess, 'check_output', side_effect=request):
            gate.main()
            self.assertEqual(json.loads(Path(gate.MANIFEST).read_text()), self.info)
            sys.argv[1] = 'verify'
            gate.main()
            self.assertIn('Publication blocked', Path('summary').read_text())
            os.environ['MODE'] = 'publish'
            with self.assertRaisesRegex(ValueError, 'blocked'):
                gate.main()
            responses['git/matching-refs/tags/v'] = []
            gate.main()
            self.assertIn('Ready to publish', Path('summary').read_text())
            responses['commits/main'] = {'sha': 'new'}
            with self.assertRaisesRegex(ValueError, 'Main has changed'):
                gate.main()


if __name__ == '__main__':
    unittest.main()
