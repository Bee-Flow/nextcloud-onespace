// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, ref, onMounted, onBeforeUnmount, watch } from 'vue'
export function useLaneNavigation(p, area, lanes) {
  // Only show column navigation when actual lanes extend beyond the board.
  // The optional trailing add button does not count as a column.
  const clipped = ref(false),
    first = ref(0),
    last = ref(0)
  const position = computed(() =>
    lanes.value[first.value]
      ? lanes.value[first.value].title + ' (' + (first.value + 1) + '/' + lanes.value.length + ')'
      : '',
  )
  let observer,
    origin,
    step = 0,
    space = 0
  function scrolled() {
    if (!clipped.value || !area.value || !step) return
    const x = area.value.scrollLeft
    const end = lanes.value.length - 1
    const left = Math.ceil((x - 2) / step),
      right = Math.floor((x + space + 2) / step)
    // Halfway through a swipe there may be no column fully in view.
    first.value = Math.max(0, Math.min(end, left > right ? Math.round(x / step) : left))
    last.value = Math.max(first.value, Math.min(end, right))
  }
  function measure() {
    const board = area.value
    const count = lanes.value.length
    if (!board?.clientWidth || count < 2) {
      clipped.value = false
      origin = undefined
      return
    }
    const start = board.children[0],
      end = board.children[count - 1]
    const inset = start.offsetLeft
    const width = board.clientWidth - inset * 2
    clipped.value = end.offsetLeft + end.offsetWidth - inset > width + 2
    if (!clipped.value) {
      origin = undefined
      return
    }
    // Use the full span to avoid accumulating rounded pixel offsets on wide boards.
    step = (end.offsetLeft - inset) / (count - 1)
    space = width - start.offsetWidth
    scrolled()
    // Opening a side panel may hide a result that was visible before.
    showMatch()
  }
  function jump(index, focus = true) {
    const lane = area.value?.children[index]
    if (!lane) return
    if (focus) lane.focus({ preventScroll: true })
    lane.scrollIntoView({ block: 'nearest', inline: 'start' })
  }
  function showMatch() {
    if (!clipped.value || p.dragging) return
    if (p.filterCount === Number(!!p.filters.sort)) {
      if (origin !== undefined) jump(origin, false)
      origin = undefined
      return
    }
    if (lanes.value.slice(first.value, last.value + 1).some((lane) => lane.cards.length)) return
    const match = lanes.value.findIndex((lane) => lane.cards.length)
    if (match < 0) return
    // Reveal the result without taking the keyboard away from the search box.
    origin ??= first.value
    jump(match, false)
  }
  onMounted(() => {
    observer = new ResizeObserver(measure)
    // Showing the navigation changes the board's height, not its parent's width.
    observer.observe(area.value.parentElement)
    measure()
  })
  onBeforeUnmount(() => observer?.disconnect())
  watch(() => p.lists.length, measure, { flush: 'post' })
  watch(p.filters, showMatch, { flush: 'post' })

  return { clipped, first, last, position, jump, scrolled }
}
