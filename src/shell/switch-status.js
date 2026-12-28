// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { button, icon, node } from './dom.js'

// A new navigation, including cancellation, invalidates the previous token.
// Keep loading, error presentation and accessibility state in sync.
export function createSwitchStatus({ views, rail, panel }) {
  const { panes, stage, preload } = views
  const { invoke } = panel
  let token = 0,
    busyTimer
  const pending = node('div')
  pending.id = 'wp-wait'
  const indicator = node('span', 'wp-notice-icon')
  indicator.setAttribute('aria-hidden', 'true')
  const caption = node('span', 'wp-notice-message')
  caption.setAttribute('role', 'status')
  const fallback = node('a', '', t('Apart openen'))
  fallback.target = '_blank'
  fallback.rel = 'noopener'
  fallback.append(icon('launch'))
  const cancel = button(null, 'close', 'wp-dismiss')
  pending.append(indicator, caption, fallback, cancel)
  document.body.append(pending)
  let opening, trigger

  function show(info, error) {
    indicator.textContent = error ? '!' : ''
    cancel.title = error ? t('Sluiten') : t('Annuleren')
    cancel.setAttribute('aria-label', cancel.title)
    fallback.href = info.href
    pending.classList.toggle('wp-wait-error', error)
    pending.classList.add('wp-wait-visible')
    caption.textContent = error
      ? t('{name} kon hier niet worden geladen.', { name: info.name })
      : t('{name} openen…', { name: info.name })
  }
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
    trigger = document.activeElement
    return ++token
  }
  function dismiss() {
    const origin = trigger
    const loading = !pending.classList.contains('wp-wait-error')
    beginSwitch()
    if (loading) invoke('resume')
    origin?.focus({ preventScroll: true })
    if (document.activeElement === document.body || pending.contains(document.activeElement)) {
      rail.querySelector('.wp-all')?.focus()
    }
  }
  cancel.addEventListener('click', dismiss)
  pending.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return
    event.preventDefault()
    event.stopPropagation()
    dismiss()
  })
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
    busyTimer = setTimeout(() => show(info, false), 900)
  }
  function blocked(info) {
    invoke('resume')
    stopWaiting()
    show(info, true)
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
