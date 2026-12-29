// SPDX-License-Identifier: AGPL-3.0-or-later
// Quick access can wrap independently of the viewport in Nextcloud's modal.
// Follow the closest button in the adjacent row, including the Create actions.
function adjacentRow(buttons, current, down) {
  const box = current.getBoundingClientRect()
  const center = box.left + box.width / 2
  let nearest
  let distance = Infinity
  let row
  for (const button of down ? buttons : buttons.toReversed()) {
    const rect = button.getBoundingClientRect()
    if (down ? rect.top <= box.top : rect.top >= box.top) continue
    if (row !== undefined && rect.top !== row) break
    row = rect.top
    const gap = Math.abs(rect.left + rect.width / 2 - center)
    if (gap < distance) {
      nearest = button
      distance = gap
    }
  }
  return nearest
}

function destination(buttons, current, key) {
  if (!current) return buttons[0]
  if (key === 'ArrowUp' || key === 'ArrowDown') return adjacentRow(buttons, current, key === 'ArrowDown')
  const rtl = getComputedStyle(current).direction === 'rtl'
  const forward = (key === 'ArrowRight') !== rtl
  const index = buttons.indexOf(current) + (forward ? 1 : -1)
  return buttons[index % buttons.length]
}

export function bindQuickKeys(header, quick, input, show) {
  function onKey(event) {
    if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return
    const { target, key } = event
    const field = input()
    const fromInput = target === field
    // Reopen from the still-focused field only when native search has no results.
    if (fromInput && key === 'ArrowDown') show()
    if ((!fromInput && !quick.contains(target)) || !quick.offsetWidth) return
    if (key === 'Escape') {
      // Nextcloud handles Escape in its own field. From a shortcut, dismiss
      // just this panel and keep the field ready for the next search.
      if (!fromInput) {
        event.preventDefault()
        event.stopPropagation()
        field.focus({ preventScroll: true })
      }
      quick.remove()
      return
    }
    if (fromInput && key !== 'ArrowDown') return
    if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(key)) return
    const buttons = [...quick.querySelectorAll('button')].filter((el) => el.offsetWidth)
    if (!buttons.length) return
    event.preventDefault()
    event.stopPropagation()
    const next = destination(buttons, fromInput ? null : target.closest('button'), key)
    ;(next || field)?.focus()
  }
  header.addEventListener('keydown', onKey, true)
}
