// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, watch, onBeforeUnmount } from 'vue'
import { limit } from './model.js'
import { midpoint } from './workspace.js'

const dimension = (value) => Number.isInteger(value) && value > 0 && value <= 65536

export function useFacilitation(props, emit, board, view) {
  let timer
  let received = false
  let following = null
  const space = computed(() => view.workspace(board.presenting.value ? 'slideshow' : 'presentation'))
  function viewport() {
    const area = space.value
    return {
      ...view.world(midpoint(area)),
      zoom: view.camera.zoom,
      width: Math.round(area.width),
      height: Math.round(area.height),
    }
  }
  function align() {
    const { x, y, zoom, width, height } = following
    const area = space.value
    // Older presenters send the center and zoom of the whole canvas.
    const sized = dimension(width) && dimension(height)
    const scale = sized ? Math.min(1, area.width / width, area.height / height) : 1
    received = true
    view.place({ x, y }, sized ? midpoint(area) : view.middle(), zoom * scale)
    received = false
  }
  function follow(position) {
    if (!position) {
      following = null
      return
    }
    const { x, y, zoom } = position
    if (
      ![x, y, zoom].every(Number.isFinite) ||
      Math.abs(x) > limit ||
      Math.abs(y) > limit ||
      zoom < 0.00005 ||
      zoom > 5
    )
      return
    clearTimeout(timer)
    timer = null
    following = position
    view.keepPosition()
    align()
  }
  function unfollow() {
    if (!following) return
    following = null
    emit('unfollow')
  }
  function report() {
    timer = null
    if (props.active && !following) emit('viewport', viewport())
  }
  watch(space, () => {
    if (!props.active || !board.ready.value) return
    if (following) align()
    else timer ||= setTimeout(report, 100)
  })
  watch(
    view.camera,
    () => {
      if (received || !props.active || !board.ready.value) return
      unfollow()
      timer ||= setTimeout(report, 100)
    },
    { flush: 'sync' },
  )
  onBeforeUnmount(() => clearTimeout(timer))
  return { viewport, follow, unfollow }
}
