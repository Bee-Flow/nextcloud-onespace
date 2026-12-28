// SPDX-License-Identifier: AGPL-3.0-or-later
import { local } from '../shared/workspace-url.js'
import mark from '../../onespace/img/mark.svg?raw'
import sprite from '../../onespace/img/apps.svg?raw'

export const node = (tag, cls, text) => {
  const el = document.createElement(tag)
  if (cls) el.className = cls
  if (text) el.textContent = text
  return el
}
export function setupIcons() {
  const brand = mark
    .replace(/<svg [^>]+>/, '<symbol id="brand" viewBox="0 0 1000 1000">')
    .replace('</svg>', '</symbol>')
  const source = sprite
    .replace('</svg>', brand + '</svg>')
    .replaceAll('id="', 'id="wp-icon-')
    .replaceAll('url(#', 'url(#wp-icon-')
  const icons = new DOMParser().parseFromString(source, 'image/svg+xml').documentElement
  icons.setAttribute('aria-hidden', 'true')
  icons.setAttribute('width', '0')
  icons.setAttribute('height', '0')
  icons.style.position = 'absolute'
  document.body.append(icons)
}
export function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('aria-hidden', 'true')
  const use = document.createElementNS(svg.namespaceURI, 'use')
  use.setAttribute('href', '#wp-icon-' + name)
  svg.append(use)
  return svg
}
export function button(text, symbol, cls, title) {
  const btn = node('button', cls)
  btn.type = 'button'
  if (symbol) btn.append(icon(symbol))
  if (text) btn.append(text)
  if (title) {
    btn.title = title
    btn.setAttribute('aria-label', title)
  }
  return btn
}

export function appIcon(entry) {
  if (!entry.symbol && entry.icon && local(entry.icon)) {
    const image = node('img', entry.assistant ? 'wp-assistant-logo' : 'wp-custom-icon')
    image.src = entry.icon
    image.alt = ''
    return image
  }
  return icon(entry.symbol || 'grid')
}
