// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, onMounted, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { bounds, centerOf, clamp, coordinate } from './geometry.js'

import { midpoint, useDock, workspace as areaFor } from './workspace.js'

export function useViewport() {
  const stage = ref(null)
  const size = reactive({ width: 0, height: 0 })
  const { dock, track } = useDock(stage, size)
  const workspace = (mode = 'artwork') => areaFor(size, dock.value, mode)
  const camera = reactive({ x: 0, y: 0, zoom: 1 })
  const middle = () => ({ x: size.width / 2, y: size.height / 2 })
  const local = (event) => {
    const rect = stage.value.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }
  const world = (point) => ({
    x: coordinate(camera.x + (point.x - size.width / 2) / camera.zoom),
    y: coordinate(camera.y + (point.y - size.height / 2) / camera.zoom),
  })
  const screen = (point) => ({
    x: size.width / 2 + (point.x - camera.x) * camera.zoom,
    y: size.height / 2 + (point.y - camera.y) * camera.zoom,
  })
  const transform = computed(() => {
    const origin = screen({ x: 0, y: 0 })
    return 'translate(' + [origin.x, origin.y] + ') scale(' + camera.zoom + ')'
  })
  const grid = computed(() => {
    const origin = screen({ x: 0, y: 0 })
    let step = 24 * camera.zoom
    while (step < 16) step *= 2
    while (step > 36) step /= 2
    return {
      backgroundSize: step + 'px ' + step + 'px',
      backgroundPosition: origin.x - step / 2 + 'px ' + (origin.y - step / 2) + 'px',
    }
  })
  const visible = computed(() => {
    const w = (size.width + 140) / camera.zoom
    const h = (size.height + 140) / camera.zoom
    return { x: camera.x - w / 2, y: camera.y - h / 2, w, h }
  })
  function place(anchor, point, value = camera.zoom) {
    camera.zoom = clamp(value, 0.00005, 5)
    camera.x = coordinate(anchor.x - (point.x - size.width / 2) / camera.zoom)
    camera.y = coordinate(anchor.y - (point.y - size.height / 2) / camera.zoom)
  }
  function zoom(value, point = middle()) {
    place(world(point), point, value)
  }
  function wheel(event) {
    const scale = event.deltaMode ? 22 : 1
    if (event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
      camera.x = coordinate(camera.x + ((event.deltaX || event.deltaY) * scale) / camera.zoom)
      return
    }
    const change = -event.deltaY * scale * (event.ctrlKey ? 0.009 : 0.0025)
    zoom(camera.zoom * Math.exp(clamp(change, -0.75, 0.75)), local(event))
  }
  let pending = null
  let fitted
  const keepPosition = () => {
    fitted = null
  }
  function fit(items, maxZoom = 1, mode = 'artwork') {
    if (!size.width || !size.height) {
      pending = () => fit(items, maxZoom, mode)
      return
    }
    pending = null
    if (!items.length) {
      keepPosition()
      place({ x: 0, y: 0 }, middle(), 1)
      return
    }
    const box = bounds(items, 14)
    // A jump closes the old panel before Vue removes it. Only a whole-board
    // fit should run again when the panel finishes closing.
    const jumping = mode === 'selection' || mode === 'focus'
    const area = jumping ? areaFor(size, {}, mode) : workspace(mode)
    place(centerOf(box), midpoint(area), Math.min(maxZoom, area.width / box.w, area.height / box.h))
    fitted = mode === 'artwork' ? { ...camera, maxZoom } : null
  }
  function trackPanels(board) {
    track(board.panel, board.presenting)
    watch(
      [dock, size],
      () => {
        // Only refit a fitted board. Preserve a manual pan, a close-up and a live presentation.
        if (!fitted || !size.width || !size.height || board.presenting.value || board.draft.value) return
        if (camera.x === fitted.x && camera.y === fitted.y && camera.zoom === fitted.zoom) {
          fit(board.sorted.value, fitted.maxZoom)
        }
      },
      { flush: 'post' },
    )
  }
  let observer
  onMounted(() => {
    const measure = () => {
      size.width = stage.value.clientWidth
      size.height = stage.value.clientHeight
      if (size.width && size.height) pending?.()
    }
    observer = new ResizeObserver(measure)
    observer.observe(stage.value)
    measure()
  })
  onBeforeUnmount(() => observer?.disconnect())
  return {
    stage,
    size,
    camera,
    middle,
    local,
    world,
    screen,
    transform,
    grid,
    visible,
    place,
    zoom,
    wheel,
    fit,
    workspace,
    trackPanels,
    keepPosition,
  }
}
