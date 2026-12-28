// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../../shared/i18n.js'
import { icon, node } from '../dom.js'
import { connectQuickAccess } from './quick-access.js'

// Keep Nextcloud's native triggers, keyboard shortcuts, notification updates,
// search providers, filters and account actions. Add our own presentation and
// shortcuts only to the outer workspace, never to the individual app frames.
export function connectHeader(state, apps, go) {
  const header = document.querySelector('#body-user > #header')
  const end = header?.querySelector('.header-end')
  if (!end) return () => {}
  const adorn = () => {
    const field = header.querySelector('.unified-search-input__input')
    const label = header.querySelector('.unified-search-input__label')
    if (field && label) {
      if (label.textContent !== t('Zoeken in OneSpace')) label.textContent = t('Zoeken in OneSpace')
      field.setAttribute('aria-label', t('Zoeken in apps, bestanden en berichten'))
    }
    for (const [id, symbol] of [
      ['notifications', 'bell'],
      ['contactsmenu', 'address'],
    ]) {
      const trigger = end.querySelector('#' + id + ' .header-menu__trigger')
      if (!trigger || trigger.querySelector('.wp-tool-symbol')) continue
      const svg = icon(symbol)
      svg.classList.add('wp-tool-symbol')
      trigger.append(svg)
    }
    const trigger = end.querySelector('#user-menu .header-menu__trigger')
    if (trigger && !trigger.querySelector('.wp-account')) {
      const identity = node('span', 'wp-account')
      identity.setAttribute('aria-hidden', 'true')
      const name = String(state.displayName || '').trim()
      if (name && !name.includes('@')) identity.append(node('span', 'wp-account-name', name))
      identity.append(icon('angle'))
      trigger.append(identity)
    }
  }
  // These apps mount asynchronously and can update their triggers in place.
  const watcher = new MutationObserver((changes) => {
    if (
      changes.some(
        (c) =>
          !c.target.closest?.('.header-menu__wrapper') &&
          [...c.addedNodes].some((el) => el.nodeType === 1 && !el.matches('.wp-account,.wp-tool-symbol')),
      )
    )
      adorn()
  })
  watcher.observe(end, { subtree: true, childList: true })
  const center = header.querySelector('.header-center')
  if (center) watcher.observe(center, { subtree: true, childList: true })
  adorn()
  return connectQuickAccess(header, apps, go)
}
