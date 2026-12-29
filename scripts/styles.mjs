// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

// Preserve the cascade and public asset URLs without adding requests to Nextcloud.
const bundles = {
  shell: { feature: 'shell/chrome', parts: ['frame', 'panes', 'rail', 'launcher', 'unread', 'notices'] },
  topbar: {
    feature: 'shell/header',
    parts: ['brand', 'account', 'search', 'menus', 'quick-access', 'responsive', 'themes'],
  },
  apps: { feature: 'shell', parts: ['native', 'calendar', 'mail', 'talk', 'other-apps', 'tables'] },
  files: { feature: 'shell/files', parts: ['layout', 'recommendations', 'rows', 'sidebar', 'responsive'] },
  home: {
    feature: 'home',
    parts: [
      'base',
      'recent',
      'controls',
      'files',
      'day',
      'day-items',
      'dialogs',
      'workspace-layout',
      'library-layout',
      'themes',
    ],
  },
  planner: {
    feature: 'planner',
    parts: ['base', 'navigation', 'kanban', 'dialogs', 'cards', 'planning', 'worklist', 'poker', 'responsive'],
  },
  tasks: {
    feature: 'tasks',
    parts: ['base', 'toolbar', 'quick', 'rows', 'editor', 'notice', 'sidebar', 'workspace', 'agenda'],
  },
  bookings: { feature: 'bookings', parts: ['base', 'overview', 'editor', 'feedback', 'responsive'] },
}

const license = '/* SPDX-License-Identifier: AGPL-3.0-or-later */\n'
for (const [name, { feature, parts }] of Object.entries(bundles)) {
  const root = new URL('../src/' + feature + '/styles/', import.meta.url)
  const output = new URL('../onespace/css/' + name + '.css', import.meta.url)
  const files = parts.map((part) => part + '.css')
  const sources = readdirSync(root).filter((file) => file.endsWith('.css'))
  assert.deepEqual(files.toSorted(), sources.toSorted(), 'List each stylesheet once in the ' + name + ' bundle')
  const css = files.map((file) => {
    const source = readFileSync(new URL(file, root), 'utf8')
    return source.startsWith(license) ? source.slice(license.length) : source
  })
  writeFileSync(output, license + css.join(''))
}
