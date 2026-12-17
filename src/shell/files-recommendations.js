// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { button } from './dom.js'

// Files replaces the optional recommendations list on folder changes. Attach
// controls next to it without moving the links managed by the native app.
export function connectRecommendations() {
  let list, detach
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
      const target = event.target
      const link = target?.closest?.('a.recommendation')
      const inStrip = link && list.contains(link)
      if (event.key === 'Enter' && (inStrip || target?.matches?.('.app-files :is(.wp-files-prev,.wp-files-next)'))) {
        return event.stopImmediatePropagation()
      }
      if (!inStrip || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
      event.preventDefault()
      event.stopImmediatePropagation()
      const links = [...list.querySelectorAll('a.recommendation')].filter((a) => a.getClientRects().length)
      const step = getComputedStyle(list).direction === 'rtl' ? -1 : 1
      const next = {
        Home: 0,
        End: links.length - 1,
        ArrowLeft: links.indexOf(link) - step,
        ArrowRight: links.indexOf(link) + step,
      }
      const destination = links[next[event.key]]
      destination?.focus({ preventScroll: true })
      destination?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
    },
    true,
  )
  function mount() {
    const next = document.querySelector('.app-files .files-list__header-recommendations #recommendations')
    if (next === list) return
    detach?.()
    list = next
    if (!list) return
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
    list.after(prev, more)
    list.addEventListener('scroll', update, { passive: true })
    const resize = new ResizeObserver(update)
    resize.observe(list)
    const changes = new MutationObserver(update)
    changes.observe(list, { childList: true })
    update()
    detach = () => {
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
