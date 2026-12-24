// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from './i18n.js'

export const editorKinds = ['diagrams', 'photoeditor', 'whiteboards']
export function editorFor(name) {
  if (typeof name !== 'string') return ''
  if (/\.(?:diagram\.svg|drawio(?:\.svg)?|vsdx|graphml)$/i.test(name)) return 'diagrams'
  if (/\.(?:png|jpe?g|webp)$/i.test(name)) return 'photoeditor'
  if (/\.osboard$/i.test(name)) return 'whiteboards'
  return ''
}

export function editorLabel(kind) {
  if (kind === 'diagrams') return t('Diagrammen')
  if (kind === 'photoeditor') return t('Fotobewerker')
  return t('Whiteboards')
}

export function editorAction(kind) {
  if (kind === 'photoeditor') return t('Foto bewerken')
  if (kind === 'diagrams') return t('Openen in Diagrammen')
  return t('Openen in Whiteboards')
}
