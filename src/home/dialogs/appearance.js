// SPDX-License-Identifier: AGPL-3.0-or-later
import { appUrl, request } from '../../shared/nextcloud.js'
import { applyTheme } from '../../shared/theme.js'

export function previewTheme(theme) {
  applyTheme(document, theme)
  window.dispatchEvent(new CustomEvent('wp:theme-preview', { detail: theme }))
}

export async function saveAppearance(settings, previous) {
  await request(appUrl('layout'), 'PUT', {
    ...settings,
    start: settings.start === previous.start ? undefined : settings.start,
  })
  const { enabled, preload, theme } = settings
  window.dispatchEvent(new CustomEvent('wp:preference-saved', { detail: { enabled, preload, theme } }))
}
