// SPDX-License-Identifier: AGPL-3.0-or-later
import Sortable from 'sortablejs'
const key = Symbol('sortable')
export const vSort = {
  mounted(el, binding) {
    const { change, drag, lock, ...options } = binding.value
    const state = { change, drag }
    state.sortable = new Sortable(el, {
      animation: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 145,
      ghostClass: 'pl-ghost',
      chosenClass: 'pl-picked',
      dragClass: 'pl-drag',
      fallbackClass: 'pl-drag',
      fallbackOnBody: false,
      swapThreshold: 0.68,
      delay: 220,
      delayOnTouchOnly: true,
      touchStartThreshold: 4,
      scrollSensitivity: 65,
      scrollSpeed: 16,
      bubbleScroll: true,
      filter: 'button, a, input, textarea, select, [popover]',
      preventOnFilter: false,
      disabled: Boolean(lock),
      ...options,
      onStart(e) {
        state.after = e.item.nextSibling
        state.drag?.(true)
      },
      onEnd(e) {
        const { from, to, item, oldDraggableIndex: oldIndex, newDraggableIndex: newIndex } = e
        // Vue owns the DOM. Restore its original tree before the server replaces the data.
        let next = item.nextElementSibling
        while (next && !next.dataset.card && !next.dataset.listId) next = next.nextElementSibling
        const before = next?.dataset.card || next?.dataset.listId || ''
        const after = state.after?.parentNode === from ? state.after : null
        from.insertBefore(item, after)
        state.drag?.(false)
        if (from === to && oldIndex === newIndex) return
        state.change?.({ from, to, item, oldIndex, newIndex, before })
      },
    })
    el[key] = state
  },
  updated(el, binding) {
    const state = el[key]
    if (!state) return
    state.change = binding.value.change
    state.drag = binding.value.drag
    state.sortable.option('disabled', Boolean(binding.value.lock))
  },
  beforeUnmount(el) {
    el[key]?.sortable.destroy()
    delete el[key]
  },
}
