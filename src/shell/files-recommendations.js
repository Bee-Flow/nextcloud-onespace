// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { moveFileFocus, revealFileLink } from '../shared/file-strip.js'
import { button } from './dom.js'

// Files can replace either an individual card or the entire strip in one
// render. Only restore the same link, and only if removal caused focus loss.
function recommendationFocus() {
  let current
  function remember(event) {
    current = event.target.closest('a.recommendation[href]')
  }
  function forget(event) {
    const link = event.target
    queueMicrotask(() => {
      if (current === link && link.isConnected && document.activeElement !== link) current = null
    })
  }
  function restore(list) {
    if (!current || current.isConnected) return
    const href = current.href
    current = null
    if (list && document.activeElement === document.body) {
      const links = list.querySelectorAll('a.recommendation[href]')
      revealFileLink([...links].find((link) => link.href === href))
    }
  }
  return { remember, forget, restore }
}

// Files replaces the optional recommendations list on folder changes. Attach
// controls next to it without moving the links managed by the native app.
export function connectRecommendations() {
  let list, detach
  const focus = recommendationFocus()
  // Files binds keys to the last focused row at window capture. Restrict
  // keyboard overrides to the active recommendation strip and its arrows.
  window.addEventListener(
    'keydown',
    (event) => {
      if (
        !list ||
        event.defaultPrevented ||
        event.isComposing ||
        event.altKey ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey
      )
        return
      if (event.key === 'Enter') {
        const target = event.target
        const link = target?.closest?.('a.recommendation')
        if ((link && list.contains(link)) || target?.matches?.('.app-files :is(.wp-files-prev,.wp-files-next)'))
          event.stopImmediatePropagation()
        return
      }
      if (moveFileFocus(event, list, 'a.recommendation')) event.stopImmediatePropagation()
    },
    true,
  )
  function mount() {
    const next = document.querySelector('.app-files .files-list__header-recommendations #recommendations')
    if (next === list) return
    detach?.()
    list = next
    if (!list) return focus.restore(null)
    const prev = button(null, null, 'wp-files-prev', t('Vorige bestanden'))
    const more = button(null, null, 'wp-files-next', t('Volgende bestanden'))
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sign = getComputedStyle(list).direction === 'rtl' ? -1 : 1
    function update() {
      const offset = sign * list.scrollLeft
      const focused = document.activeElement
      prev.disabled = offset < 2
      more.disabled = list.scrollWidth - list.clientWidth - offset < 2
      if ((focused === prev || focused === more) && focused.disabled) {
        const next = prev.disabled ? more : prev
        const destination = next.disabled ? list.querySelector('a[href]') : next
        destination?.focus({ preventScroll: true })
      }
    }
    function slide(by) {
      list.scrollBy({ left: sign * by * list.clientWidth, behavior: motion.matches ? 'instant' : 'smooth' })
    }
    prev.onclick = () => slide(-1)
    more.onclick = () => slide(1)
    prev.setAttribute('aria-controls', list.id)
    more.setAttribute('aria-controls', list.id)
    list.after(prev, more)
    list.addEventListener('focusin', focus.remember)
    list.addEventListener('focusout', focus.forget)
    list.addEventListener('scroll', update, { passive: true })
    const resize = new ResizeObserver(update)
    resize.observe(list)
    const changes = new MutationObserver(() => {
      focus.restore(list)
      update()
    })
    changes.observe(list, { childList: true, subtree: true })
    focus.restore(list)
    update()
    detach = () => {
      list.removeEventListener('focusin', focus.remember)
      list.removeEventListener('focusout', focus.forget)
      list.removeEventListener('scroll', update)
      changes.disconnect()
      resize.disconnect()
      prev.remove()
      more.remove()
      detach = null
    }
  }
  // Wait for the Files app to mount. Ignore row updates in long listings.
  const watcher = new MutationObserver((records) => {
    if (list?.isConnected) return
    if (
      list ||
      records.some((r) =>
        [...r.addedNodes].some(
          (el) => el.nodeType === 1 && (el.id === 'recommendations' || el.querySelector('#recommendations')),
        ),
      )
    )
      mount()
  })
  watcher.observe(document.getElementById('content-vue') || document.body, { childList: true, subtree: true })
  mount()
}
