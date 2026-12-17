// SPDX-License-Identifier: AGPL-3.0-or-later
import { reactive, watch } from 'vue'

// Limit initial DOM work. Counts, filters and multi-select always use the full board.
// A drop below the last rendered card stays before the first unrendered card.
export function useBatches(p, size = 60) {
  const limits = reactive(new Map())
  const limit = (group) => limits.get(group.id) || size
  function more(group) {
    if (!p.dragging) limits.set(group.id, limit(group) + size)
  }
  const reset = () => limits.clear()
  watch(p.filters, reset)
  return {
    reset,
    items: (group) => group.cards.slice(0, limit(group)),
    next: (group) => group.cards[limit(group)]?.id || '',
    remaining: (group) => Math.max(0, group.cards.length - limit(group)),
    more,
  }
}
const key = Symbol('autoLoad')
export const vAutoLoad = {
  mounted(el, binding) {
    if (!('IntersectionObserver' in window)) return
    const state = { load: binding.value }
    state.observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) state.load()
      },
      { root: el.closest('.pl-lane-scroll,.pl-choices,.pl-scroll'), rootMargin: '320px 0px' },
    )
    state.observer.observe(el)
    el[key] = state
  },
  updated(el, binding) {
    if (el[key]) el[key].load = binding.value
  },
  beforeUnmount(el) {
    el[key]?.observer.disconnect()
    delete el[key]
  },
}
