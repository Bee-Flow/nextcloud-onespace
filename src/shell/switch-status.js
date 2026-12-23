// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { button, node } from './dom.js'

// A new navigation, including cancellation, invalidates the previous token.
// Keep loading, error presentation and accessibility state in sync.
export function createSwitchStatus({ views, rail, panel }) {
  const { panes, stage, preload } = views
  const { invoke } = panel
  let token = 0,
    busyTimer
  const pending = node('div')
  pending.id = 'wp-wait'
  pending.setAttribute('role', 'status')
  const caption = node('span')
  const fallback = node('a', '', t('Apart openen'))
  fallback.target = '_blank'
  fallback.rel = 'noopener'
  const cancel = button(null, 'close', 'wp-dismiss', t('Annuleren'))
  pending.append(caption, fallback, cancel)
  document.body.append(pending)
  let opening
  function stopWaiting() {
    clearTimeout(busyTimer)
    if (opening) {
      opening.removeAttribute('aria-busy')
      opening = null
    }
    delete document.body.dataset.wpOpening
    document.body.classList.remove('wp-switching')
    pending.className = ''
    stage.removeAttribute('aria-busy')
  }
  function beginSwitch() {
    preload.pause()
    for (const { frame } of panes.values()) frame.dataset.requested = 'false'
    stopWaiting()
    return ++token
  }
  cancel.onclick = () => {
    beginSwitch()
    invoke('resume')
  }
  function waiting(info) {
    // A dated Calendar link can wait for both a preload and its destination.
    // Keep a single timer and a single suspension for the entire switch.
    if (document.body.dataset.wpOpening === info.id) return
    invoke('suspend', info.id)
    document.body.dataset.wpOpening = info.id
    opening = [...rail.querySelectorAll('a[data-app]')].find((item) => item.dataset.app === (info.parent || info.id))
    opening?.setAttribute('aria-busy', 'true')
    document.body.classList.add('wp-switching')
    stage.setAttribute('aria-busy', 'true')
    caption.textContent = t('{name} openen…', { name: info.name })
    fallback.href = info.href
    busyTimer = setTimeout(() => {
      pending.className = 'wp-wait-visible'
    }, 900)
  }
  function blocked(info) {
    invoke('resume')
    stopWaiting()
    caption.textContent = t('{name} kon hier niet worden geladen.', { name: info.name })
    fallback.href = info.href
    pending.className = 'wp-wait-visible wp-wait-error'
  }

  return {
    beginSwitch,
    waiting,
    stopWaiting,
    blocked,
    get token() {
      return token
    },
  }
}
