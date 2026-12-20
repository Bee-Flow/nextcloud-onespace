// SPDX-License-Identifier: AGPL-3.0-or-later
import { watch, onBeforeUnmount } from 'vue'
import { limit } from './model.js'

export function useFacilitation(props, emit, board, view) {
  let timer
  let received = false
  let following = false
  const viewport = () => ({ ...view.camera })
  function follow(position) {
    if (!position) {
      following = false
      return
    }
    const { x, y, zoom } = position
    if (![x, y, zoom].every(Number.isFinite) || Math.abs(x) > limit || Math.abs(y) > limit || zoom <= 0 || zoom > 5)
      return
    clearTimeout(timer)
    timer = null
    received = true
    following = true
    view.place({ x, y }, view.middle(), zoom)
    received = false
  }
  function report() {
    timer = null
    if (props.active && !following) emit('viewport', viewport())
  }
  watch(
    view.camera,
    () => {
      if (received || !props.active || !board.ready.value) return
      if (following) {
        following = false
        emit('unfollow')
      }
      timer ||= setTimeout(report, 100)
    },
    { flush: 'sync' },
  )
  onBeforeUnmount(() => clearTimeout(timer))
  return { viewport, follow }
}
