#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
app=onespace
# Vite leaves the public booking script in place. Check the directory before
# writing anything, and verify again just before archiving.
python3 scripts/pakketcontrole.py
npm run i18n -- check en
npm run build
mkdir -p "$app/licenses"
cp node_modules/semver/LICENSE "$app/licenses/semver.txt"
cp node_modules/ical.js/LICENSE "$app/licenses/ical.js.txt"
cp node_modules/luxon/LICENSE.md "$app/licenses/Luxon.txt"
cp node_modules/marked/LICENSE "$app/licenses/Marked.txt"
cp node_modules/dompurify/LICENSE "$app/licenses/DOMPurify.txt"
cp node_modules/dompurify/LICENSE-MPL "$app/licenses/DOMPurify-MPL.txt"
cp node_modules/sortablejs/LICENSE "$app/licenses/SortableJS.txt"
cp node_modules/vue/LICENSE "$app/licenses/Vue.txt"
cp node_modules/@lucide/vue/LICENSE "$app/licenses/Lucide.txt"
cp node_modules/@nextcloud/initial-state/LICENSE "$app/licenses/Nextcloud-GPL.txt"
cp node_modules/@fontsource-variable/source-sans-3/LICENSE "$app/fonts/OFL.txt"
cp node_modules/@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2 "$app/fonts/"
python3 - <<'PY'
import json
from xml.etree import ElementTree as ET
from pathlib import Path
app = Path('onespace')
xml = ET.parse(app/'appinfo/info.xml')
if xml.findtext('id') != app.name:
    raise SystemExit('De app-ID komt niet overeen.')
lock = json.loads(Path('package-lock.json').read_text())
version = json.loads(Path('package.json').read_text())['version']
if not version or not (xml.findtext('version') == version == lock['version'] == lock['packages']['']['version']):
    raise SystemExit('De versies komen niet overeen.')
for f in app.glob('img/*.svg'):
    ET.parse(f)
for file in ['appinfo/info.xml', 'js/home.js', 'js/layout.js', 'js/bookings-public.js',
             'lib/AppInfo/Application.php', 'lib/Event/RegisterPanelEvent.php', 'translations/en.json']:
    if not (app/file).is_file() or (app/file).stat().st_size == 0:
        raise SystemExit(f'Ontbrekend bestand. {file}')
PY
python3 scripts/pakketcontrole.py
tmp="$(mktemp -d)"
trap 'rm -rf -- "$tmp"' EXIT
tar --sort=name --mtime='@0' --owner=0 --group=0 --numeric-owner --mode='u=rwX,go=rX' -cf - \
  "$app"/{appinfo,css,fonts,img,js,lib,licenses,templates,translations,LICENSE,README.md} | gzip -n > "$tmp/$app.tar.gz"
(cd "$tmp" && sha256sum "$app.tar.gz" > "$app.tar.gz.sha256")
mv "$tmp/$app.tar.gz" "$tmp/$app.tar.gz.sha256" .
sha256sum -c "$app.tar.gz.sha256"
