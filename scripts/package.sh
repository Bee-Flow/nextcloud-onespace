#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
app=onespace
# Vite leaves the public booking script in place. Check the directory before
# writing anything, and verify again just before archiving.
python3 scripts/package_contents.py
npm run i18n -- check en
npm run build
mkdir -p "$app/licenses"
cp node_modules/@nextcloud/password-confirmation/LICENSES/MIT.txt "$app/licenses/Nextcloud-Password.txt"
cp node_modules/semver/LICENSE "$app/licenses/semver.txt"
cp node_modules/ical.js/LICENSE "$app/licenses/ical.js.txt"
cp node_modules/luxon/LICENSE.md "$app/licenses/Luxon.txt"
cp node_modules/marked/LICENSE "$app/licenses/Marked.txt"
cp node_modules/dompurify/LICENSE "$app/licenses/DOMPurify.txt"
cp node_modules/dompurify/LICENSE-MPL "$app/licenses/DOMPurify-MPL.txt"
cp node_modules/sortablejs/LICENSE "$app/licenses/SortableJS.txt"
cp node_modules/fflate/LICENSE "$app/licenses/fflate.txt"
cp node_modules/typescript-event-target/LICENSE "$app/licenses/TypeScript-Event-Target.txt"
cp node_modules/@nextcloud/timezones/LICENSES/CC0-1.0.txt "$app/licenses/Nextcloud-Timezones-CC0.txt"
cp node_modules/@nextcloud/timezones/LICENSES/MIT.txt "$app/licenses/Nextcloud-Timezones-MIT.txt"
cp node_modules/vue/LICENSE "$app/licenses/Vue.txt"
cp node_modules/@fortawesome/free-brands-svg-icons/LICENSE.txt "$app/licenses/Font-Awesome-Free.txt"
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
    raise SystemExit('The app ID does not match the directory name.')
lock = json.loads(Path('package-lock.json').read_text())
version = json.loads(Path('package.json').read_text())['version']
if not version or not (xml.findtext('version') == version == lock['version'] == lock['packages']['']['version']):
    raise SystemExit('App and package versions must match.')
for f in app.glob('img/*.svg'):
    ET.parse(f)
for file in ['appinfo/info.xml', 'js/mail.js', 'css/mail.css', 'js/mail-share.js', 'css/mail-share.css', 'templates/mail.php', 'js/extensions.js', 'css/extensions.css', 'templates/extensions.php', 'js/home.js', 'js/editors.js', 'css/editors.css', 'js/layout.js', 'js/file-actions.js', 'js/bookings-public.js',
             'lib/AppInfo/Application.php', 'lib/Event/RegisterPanelEvent.php', 'translations/en.json']:
    if not (app/file).is_file() or (app/file).stat().st_size == 0:
        raise SystemExit(f'Missing or empty file. {file}')
PY
python3 scripts/package_contents.py
bash scripts/archive.sh
