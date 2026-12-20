// SPDX-License-Identifier: AGPL-3.0-or-later
import { onBeforeUnmount, shallowRef, watch } from 'vue'
import { clamp } from './geometry.js'

export function workspace(size, dock, mode) {
  const { width, height } = size
  const slides = mode === 'slideshow'
  const rail = !slides && (width <= 760 || height <= 580)
  const x = slides || rail ? 19 : 94
  const top = slides ? 26 : rail ? 78 : 92
  const y = mode === 'selection' && height > 350 ? 146 : top
  const right = slides ? 19 : dock.right || (rail ? 19 : 32)
  const bottom = slides ? 92 : dock.bottom || (rail ? 126 : 92)
  return { x, y, width: Math.max(1, width - x - right), height: Math.max(1, height - y - bottom) }
}

export const midpoint = ({ x, y, width, height }) => ({ x: x + width / 2, y: y + height / 2 })

// Reserve space for the actual panel, including wrapped replies and the on-screen keyboard.
export function useDock(stage, size) {
  const dock = shallowRef({})
  let observer
  function track(panel, presenting) {
    watch(
      [panel, presenting, size],
      () => {
        observer?.disconnect()
        const canvas = stage.value
        const pane = !presenting.value && canvas?.parentElement.querySelector('.wb-comments,.wb-voting')
        const measure = () => {
          const next = {}
          if (pane?.offsetWidth) {
            if (pane.offsetLeft > 175) next.right = size.width - pane.offsetLeft + 22
            else if (pane.classList.contains('wb-comments')) next.bottom = size.height - pane.offsetTop + 14
          }
          if (next.right !== dock.value.right || next.bottom !== dock.value.bottom) dock.value = next
        }
        if (pane) {
          observer = new ResizeObserver(measure)
          observer.observe(pane)
        }
        measure()
      },
      { flush: 'post' },
    )
  }
  onBeforeUnmount(() => observer?.disconnect())
  return { dock, track }
}

export function revealPin(point, view) {
  const area = view.workspace()
  const at = view.screen(point)
  const x = clamp(at.x, area.x, area.x + Math.max(0, area.width - 39))
  const y = clamp(at.y, area.y + Math.min(area.height, 40), area.y + area.height)
  if (at.x !== x || at.y !== y) view.place(point, { x, y })
}
