# SPDX-License-Identifier: AGPL-3.0-or-later
"""Houd achtergebleven bestanden uit eerdere versies buiten beide pakketten."""
from pathlib import Path

SCRIPTS = {'js/home.js', 'js/layout.js', 'js/bookings-public.js'}
REMOVED = {
    'css/integrations.css', 'lib/Controller/OfficeFileController.php',
    'lib/Controller/DocumentController.php', 'lib/Service/DocumentAccess.php',
    'lib/Service/DocumentExcerpt.php', 'lib/Service/OfficePackage.php',
}


def validate(app):
    if app.is_symlink() or not app.is_dir():
        raise SystemExit(f'Ongeldige appmap. {app}')
    for file in app.rglob('*'):
        if file.is_symlink() or file.name.startswith('.') or not (file.is_file() or file.is_dir()):
            raise SystemExit(f'Ongeldig bestand in de appmap. {file}')
        name = file.relative_to(app).as_posix()
        if name in REMOVED or (file.suffix == '.js' and name not in SCRIPTS):
            raise SystemExit(f'Onverwachte uitbreidingsbestanden. {name}')
        if file.is_file() and name != 'LICENSE' and file.suffix not in {
            '.css', '.js', '.json', '.md', '.php', '.svg', '.txt', '.woff2', '.xml'
        }:
            raise SystemExit(f'Onverwacht bestand in de appmap. {file}')


if __name__ == '__main__':
    validate(Path(__file__).resolve().parents[1] / 'onespace')
