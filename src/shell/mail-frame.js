// SPDX-License-Identifier: AGPL-3.0-or-later
// Mail sizes each HTML message to its contents. A newsletter sized to the
// frame's own viewport plus a footer can make every resize request another.
export function watchMessageFrames() {
  const selector = '#mail-message .html-message-body iframe.message-frame'
  const readers = new WeakMap()

  function watch(frame) {
    const doc = frame.contentDocument
    const previous = readers.get(frame)
    if (previous?.doc === doc) return
    previous?.observer.disconnect()
    previous?.restore?.()
    if (!doc?.documentElement) return

    let last
    let steps = 0
    const observer = new ResizeObserver(() => {
      if (!frame.isConnected || frame.contentDocument !== doc) return observer.disconnect()
      const { clientHeight: height, clientWidth: width } = frame
      const root = doc.documentElement
      const overflow = root.scrollHeight - height
      // Only count growth that follows the previous overflow and produces
      // more overflow at the same width. Ordinary long messages settle once.
      if (
        last &&
        width === last.width &&
        height > last.height &&
        last.overflow > 0 &&
        Math.abs(height - last.height - last.overflow) <= 2 &&
        overflow >= last.overflow - 1
      )
        steps++
      else steps = 0
      last = { height, width, overflow }
      if (steps < 4 || overflow <= 0) return

      observer.disconnect()
      // Mail normally hides inner scrolling. Keep the end of the message
      // reachable even when its layout can never fit its own viewport.
      root.style.setProperty('overflow-y', 'auto', 'important')
      frame.style.maxHeight = 'min(65vh, 640px)'
      const stopFocus = trackFrameFocus(frame, doc)
      readers.get(frame).restore = () => {
        stopFocus()
        frame.style.removeProperty('max-height')
      }
    })
    readers.set(frame, { doc, observer })
    observer.observe(frame)
  }

  document.addEventListener(
    'load',
    ({ target }) => {
      if (target.matches?.(selector)) watch(target)
    },
    true,
  )
  document.querySelectorAll(selector).forEach(watch)
}

function trackFrameFocus(frame, doc) {
  // Focus is inside the message document, where the parent iframe's focus
  // selectors may not match.
  const events = new AbortController()
  const { signal } = events
  const focus = () => frame.classList.add('wp-mail-frame-focused')
  const blur = () => frame.classList.remove('wp-mail-frame-focused')
  doc.defaultView.addEventListener('focus', focus, { signal })
  doc.defaultView.addEventListener('blur', blur, { signal })
  if (doc.hasFocus()) focus()
  return () => {
    events.abort()
    blur()
  }
}
