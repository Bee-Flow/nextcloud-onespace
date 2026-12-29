// SPDX-License-Identifier: AGPL-3.0-or-later

export function revealFileLink(link) {
  link?.focus({ preventScroll: true })
  link?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
}

// Home cards and native Files recommendations use different markup. Only
// move between their main links, leaving action buttons and menus alone.
export function moveFileFocus(event, strip, selector) {
  if (event.defaultPrevented || event.isComposing || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key))
    return false
  const link = event.target?.closest?.(selector)
  if (!link || !strip.contains(link)) return false
  event.preventDefault()
  const links = [...strip.querySelectorAll(selector)].filter((item) => item.getClientRects().length)
  const step = getComputedStyle(strip).direction === 'rtl' ? -1 : 1
  const index = links.indexOf(link)
  const next = {
    Home: 0,
    End: links.length - 1,
    ArrowLeft: index - step,
    ArrowRight: index + step,
  }
  revealFileLink(links[next[event.key]])
  return true
}
