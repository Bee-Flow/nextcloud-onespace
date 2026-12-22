# SPDX-License-Identifier: AGPL-3.0-or-later
"""Check an existing OneSpace GitHub release before allowing App Store signing."""
import json
import os
from pathlib import Path
import ssl
import subprocess
import sys
import tarfile
import xml.etree.ElementTree as ET

from release import ARCHIVE, CHECKSUM, digest, github_version, require, summary

SIGNED = 'onespace-signed.tar.gz'
SIGNATURE = 'onespace/appinfo/signature.json'
CERT_URL = 'https://raw.githubusercontent.com/nextcloud/app-certificate-requests/master/onespace/onespace.crt'


def release_tag(version, latest, info):
    require(info.findtext('id') == 'onespace' and info.findtext('name') == 'OneSpace',
            'App ID or name mismatch.')
    release = github_version(info.findtext('version', ''))
    tag = 'v' + release
    require(version in (release, tag), 'GitHub release does not match the Nextcloud app version.')
    require(latest['tag_name'] == tag and not latest['draft'] and not latest['prerelease'],
            'Select the latest stable OneSpace GitHub release.')
    return tag


def fetch(url, target):
    subprocess.run(['curl', '--fail', '--silent', '--show-error', '--location',
                    '--proto', '=https', '--proto-redir', '=https', '--max-time', '45',
                    '--max-filesize', '16777216', '--retry', '2', '--output', target, url],
                   check=True)


def check_package(base, signed, certificate):
    """Never extract a downloaded archive. Only the integrity manifest may differ."""
    with tarfile.open(base, 'r:gz') as archive:
        expected = {item.name: item for item in archive}
        with tarfile.open(signed, 'r:gz') as candidate:
            manifest = None
            for item in candidate:
                if item.name == SIGNATURE:
                    require(manifest is None and item.isfile() and item.size < 512 * 1024,
                            'Invalid or duplicate app signature.')
                    manifest = json.loads(candidate.extractfile(item).read())
                    continue
                original = expected.pop(item.name, None)
                require(original is not None and (item.isfile() or item.isdir())
                        and (item.type, item.mode, item.size) == (original.type, original.mode, original.size),
                        'Unexpected or modified entry in the signed package.')
                if item.isfile():
                    require(candidate.extractfile(item).read() == archive.extractfile(original).read(),
                            'Signed package differs from the verified release.')
    require(not expected and manifest is not None, 'Incomplete signed package.')
    der = ssl.PEM_cert_to_DER_cert
    require(der(manifest['certificate']) == der(certificate.read_text()),
            'The signed release uses a different certificate. Publish a new version.')


def prepare(directory):
    env = os.environ
    require(env['GITHUB_REF'] == 'refs/heads/main', 'Select main.')
    repo = env['GITHUB_REPOSITORY']
    latest = json.loads(subprocess.check_output(['gh', 'api', f'repos/{repo}/releases/latest']))
    info = ET.parse('onespace/appinfo/info.xml')
    tag = release_tag(env['VERSION'], latest, info)
    ref = 'refs/tags/' + tag
    commit = subprocess.check_output(['git', 'rev-parse', '--verify', ref + '^{commit}'], text=True).strip()
    subprocess.run(['git', 'merge-base', '--is-ancestor', commit, env['GITHUB_SHA']], check=True)
    subprocess.run(['git', 'diff', '--exit-code', '--quiet', commit, env['GITHUB_SHA'], '--', 'onespace'], check=True)
    url = f'https://github.com/{repo}/releases/download/{tag}'
    names = {a['name'] for a in latest['assets']}
    require({ARCHIVE, CHECKSUM} <= names, 'Missing PRD release assets.')
    for file in (ARCHIVE, CHECKSUM):
        fetch(f'{url}/{file}', directory / file)
        require((directory / file).read_bytes() == Path(file).read_bytes(),
                f'Public {file} differs from the committed app.')
    fetch(CERT_URL, directory / 'onespace.crt')
    existing = SIGNED in names
    require(existing or SIGNED + '.sha256' not in names, 'Orphaned signed checksum.')
    if existing:
        fetch(f'{url}/{SIGNED}', directory / SIGNED)
        check_package(directory / ARCHIVE, directory / SIGNED, directory / 'onespace.crt')
        if SIGNED + '.sha256' in names:
            fetch(f'{url}/{SIGNED}.sha256', directory / (SIGNED + '.sha256'))
            checksum = digest((directory / SIGNED).read_bytes())
            require((directory / (SIGNED + '.sha256')).read_bytes() == f'{checksum}  {SIGNED}\n'.encode(),
                    'Wrong checksum for the signed archive.')
    with open(env['GITHUB_OUTPUT'], 'a', encoding='utf-8') as output:
        print(f'tag={tag}\ncommit={commit}\nchecksum={digest(Path(ARCHIVE).read_bytes())}', file=output)
    summary(f"### OneSpace {tag} · Nextcloud App Store · {info.findtext('version')}\n\n"
            f'Verified the public GitHub release against '
            f'commit `{commit}`.\n\nThe stable submission uses `{SIGNED}`.')


if __name__ == '__main__':
    folder = Path(os.environ['STORE'])
    try:
        if sys.argv[1:] == ['compare']:
            check_package(folder / ARCHIVE, folder / SIGNED, folder / 'onespace.crt')
        elif sys.argv[1:] == ['prepare']:
            prepare(folder)
        else:
            sys.exit('Expected prepare or compare.')
    except (ValueError, KeyError, tarfile.TarError, subprocess.CalledProcessError) as error:
        sys.exit(f'App Store check failed. {error}')
