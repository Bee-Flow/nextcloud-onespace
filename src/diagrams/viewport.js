// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { bounds, center as boxCenter } from './geometry.js'
import { clamp } from './model.js'
import { sheetPoint } from './gestures.js'

function gesture(touches) {
  const [a, b] = touches
  return {
    clientX: (a.clientX + b.clientX) / 2,
    clientY: (a.clientY + b.clientY) / 2,
    distance: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)),
  }
}

export function useViewport(editor, svg, scroll) {
  const width = ref(0)
  const height = ref(0)
  const custom = ref(null)
  const ratio = computed(() =>
    Math.min((width.value - 48) / editor.page.width, (height.value - 48) / editor.page.height),
  )
  const zoom = computed(() => custom.value || clamp(ratio.value, 0.02, 1.3))
  const fitted = computed(() => custom.value == null)
  const fit = () => (custom.value = null)
  function center() {
    const { left, top, width, height } = scroll.value.getBoundingClientRect()
    return sheetPoint(svg.value, left + width / 2, top + height / 2)
  }
  async function refocus(anchor, target) {
    await nextTick()
    if (!svg.value) return
    const after = target ? sheetPoint(svg.value, target.clientX, target.clientY) : center()
    scroll.value.scrollBy((anchor.x - after.x) * zoom.value, (anchor.y - after.y) * zoom.value)
  }
  function zoomBy(factor, event, target = event) {
    const anchor = event ? sheetPoint(svg.value, event.clientX, event.clientY) : center()
    custom.value = clamp(zoom.value * factor, 0.02, 4)
    return refocus(anchor, target)
  }
  function zoomSelection() {
    const box = bounds(editor.selected.filter((item) => item.type))
    if (!box) return
    const spacing = Math.min(96, width.value * 0.2, height.value * 0.2)
    custom.value = clamp(Math.min((width.value - spacing) / box.w, (height.value - spacing) / box.h), 0.02, 2)
    return refocus(boxCenter(box))
  }
  function wheel(event) {
    if (!event.ctrlKey && !event.metaKey) return
    event.preventDefault()
    zoomBy(event.deltaY > 0 ? 0.9 : 1 / 0.9, event)
  }
  let previous
  function pinch(event, cancel) {
    if (event.touches.length !== 2) {
      previous = null
      return
    }
    if (event.cancelable) event.preventDefault()
    if (!previous) cancel()
    const current = gesture(event.touches)
    if (previous) zoomBy(current.distance / previous.distance, previous, current)
    previous = current
  }

  let observer
  onMounted(() => {
    observer = new ResizeObserver(([entry]) => {
      width.value = entry.contentRect.width
      height.value = entry.contentRect.height
    })
    observer.observe(scroll.value)
  })
  onBeforeUnmount(() => observer?.disconnect())
  watch(() => editor.page.id, fit)
  return { zoom, fitted, fit, zoomBy, zoomSelection, center, wheel, pinch }
}
