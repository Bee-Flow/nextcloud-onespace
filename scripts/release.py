# SPDX-License-Identifier: AGPL-3.0-or-later
"""Bind a OneSpace PRD archive to a specific successful main workflow attempt."""
from datetime import date
import hashlib
import io
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import xml.etree.ElementTree as ET
import zipfile

ARCHIVE = 'onespace.tar.gz'
CHECKSUM = ARCHIVE + '.sha256'
MANIFEST = 'release-candidate.json'
VERSION = r'(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)'
CALENDAR_TAG = r'v([2-9][0-9]{3})\.([0-9]{2})\.([0-9]{2})(?:\.([1-9][0-9]*))?'


def require(ok, message):
    if not ok:
        raise ValueError(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def github_version(version):
    """Map the stable Nextcloud version year.(month * 100 + day).N to YYYY.MM.DD[.N]."""
    require(re.fullmatch(VERSION, version), 'Invalid app version.')
    year, month_day, sequence = map(int, version.split('.'))
    if year < 2000:  # Existing OneSpace releases use the same version on both platforms.
        return version
    require(year <= 9999, 'Use a four-digit year.')
    require(sequence > 0, 'Daily releases start at 1.')
    month, day = divmod(month_day, 100)
    stamp = date(year, month, day).strftime('%Y.%m.%d')
    return stamp if sequence == 1 else f'{stamp}.{sequence}'


def tag_order(tag):
    """Compare GitHub tags in the same numeric order as Nextcloud upgrades."""
    calendar = re.fullmatch(CALENDAR_TAG, tag)
    if calendar:
        year, month, day, sequence = calendar.groups()
        return int(year), int(month + day), int(sequence or 1)
    if re.fullmatch('v' + VERSION, tag):
        return tuple(map(int, tag[1:].split('.')))
    return None


def manifest(repo, sha, run_id, attempt):
    app = ET.parse('onespace/appinfo/info.xml')
    version = app.findtext('version', '')
    require(app.findtext('id') == 'onespace' and re.fullmatch(VERSION, version),
            'Expected the OneSpace app with a stable X.Y.Z version.')
    archive = Path(ARCHIVE).read_bytes()
    checksum = digest(archive)
    require(Path(CHECKSUM).read_bytes() == f'{checksum}  {ARCHIVE}\n'.encode(),
            'Checksum or archive name does not match.')
    return {
        'repository': repo, 'sha': sha, 'run_id': run_id, 'attempt': attempt,
        'version': version, 'tag': 'v' + github_version(version),
        'sha256': checksum, 'size': len(archive),
        'nextcloud': app.find('dependencies/nextcloud').attrib,
    }


def check_run(run, repo, sha, run_id):
    expected = {
        'id': run_id, 'path': '.github/workflows/build-prd.yml',
        'head_branch': 'main', 'head_sha': sha, 'event': 'workflow_dispatch',
        'status': 'completed', 'conclusion': 'success',
    }
    for key, value in expected.items():
        require(run.get(key) == value, f'Wrong build {key}. Select a successful PRD build of current main.')
    for key in ('repository', 'head_repository'):
        require(run[key]['full_name'] == repo, 'The build must come from this repository.')
    return run['run_attempt']


def check_artifact(artifact, data, expected):
    require(not artifact['expired'], 'This build has expired. Run Build OneSpace PRD again.')
    require(artifact['name'] == f"onespace-prd-{expected['attempt']}", 'Wrong build attempt.')
    require(artifact['workflow_run']['id'] == expected['run_id'], 'Wrong build ID.')
    require(artifact['digest'] == 'sha256:' + digest(data), 'GitHub artifact digest mismatch.')
    # Compare against a clean repack of the tracked app. Never unpack or execute build inputs.
    with zipfile.ZipFile(io.BytesIO(data)) as package:
        require(sorted(package.namelist()) == sorted([ARCHIVE, CHECKSUM, MANIFEST]),
                'Unexpected, missing or duplicate files in the candidate.')
        for name in (ARCHIVE, CHECKSUM):
            require(package.getinfo(name).file_size == Path(name).stat().st_size
                    and package.read(name) == Path(name).read_bytes(),
                    f'{name} differs from the app on main.')
        require(package.getinfo(MANIFEST).file_size < 4096
                and json.loads(package.read(MANIFEST)) == expected,
                'The release manifest does not match this build.')


def version_available(version, tags):
    current = tag_order('v' + github_version(version))
    latest = max((key for key in map(tag_order, tags) if key is not None), default=(-1, 0, 0))
    if current <= latest:
        return False
    if current[0] < 2000:
        return True
    expected = latest[2] + 1 if current[:2] == latest[:2] else 1
    return current[2] == expected


def summary(text):
    print(text)
    with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as output:
        print(text, file=output)


def main():
    env = os.environ
    require(env['GITHUB_REF'] == 'refs/heads/main', 'Select main.')
    repo, sha = env['GITHUB_REPOSITORY'], env['GITHUB_SHA']
    if sys.argv[1:] == ['candidate']:
        info = manifest(repo, sha, int(env['GITHUB_RUN_ID']), int(env['GITHUB_RUN_ATTEMPT']))
        Path(MANIFEST).write_text(json.dumps(info, indent=2) + '\n')
        summary(f"### OneSpace {info['tag']} · build {info['run_id']}\n"
                f"Nextcloud version `{info['version']}`\n\n"
                f"Commit `{sha}` · SHA-256 `{info['sha256']}`\n\n"
                f"Use **Release OneSpace PRD** with build ID **{info['run_id']}** to check or publish.")
        return

    require(sys.argv[1:] == ['verify'] and re.fullmatch(r'[1-9][0-9]{0,19}', env['BUILD_RUN_ID']),
            'Enter a numeric PRD build run ID.')
    run_id = int(env['BUILD_RUN_ID'])

    def api(path, binary=False):
        result = subprocess.check_output(['gh', 'api', f'repos/{repo}/{path}'])
        return result if binary else json.loads(result)

    require(api('commits/main')['sha'] == sha, 'Main has changed. Rebuild before releasing.')
    run = api(f'actions/runs/{run_id}')
    attempt = check_run(run, repo, sha, run_id)
    name = f'onespace-prd-{attempt}'
    candidates = api(f'actions/runs/{run_id}/artifacts?name={name}')['artifacts']
    require(len(candidates) == 1, 'Expected one PRD artifact from the latest attempt.')
    artifact = candidates[0]
    info = manifest(repo, sha, run_id, attempt)
    data = api(f"actions/artifacts/{artifact['id']}/zip", binary=True)
    check_artifact(artifact, data, info)

    version = info['version']
    tags = [ref['ref'].removeprefix('refs/tags/') for ref in api('git/matching-refs/tags/v')]
    available = version_available(version, tags)
    result = ('Ready to publish.' if available else
              'Publication blocked. Use a newer date starting at 1 or the next daily release number.')
    summary(f"### OneSpace {info['tag']} · verified build {run_id}, attempt {attempt}\n"
            f"Nextcloud version `{version}`\n\n"
            f"Commit `{sha}` · SHA-256 `{info['sha256']}`\n\n{result}")
    require(available or env['MODE'] == 'check', result)
    with open(env['GITHUB_OUTPUT'], 'a', encoding='utf-8') as output:
        print(f"version={info['tag'][1:]}\napp_version={version}", file=output)
        print(f"artifact={artifact['id']}\nzip_hash={digest(data)}", file=output)
        print(f"checksum={info['sha256']}", file=output)


if __name__ == '__main__':
    try:
        main()
    except (ValueError, KeyError, zipfile.BadZipFile) as error:
        sys.exit(f'Release check failed. {error}')
