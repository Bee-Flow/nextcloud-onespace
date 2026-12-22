// SPDX-License-Identifier: AGPL-3.0-or-later
export const themeIds = ['ocean', 'lagoon', 'forest', 'slate', 'ember', 'midnight']

export function themeId(value) {
  return themeIds.includes(value) ? value : 'ocean'
}

export function applyTheme(doc, value) {
  const theme = themeId(value)
  if (theme === 'ocean') delete doc.body.dataset.wpTheme
  else doc.body.dataset.wpTheme = theme
}
