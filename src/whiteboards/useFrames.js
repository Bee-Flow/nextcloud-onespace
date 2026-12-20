// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, nextTick, ref, watch } from 'vue'
import { bounds, clamp } from './geometry.js'

export function useFrames(board, view) {
  const { frames, presenting, sorted } = board
  const root = ref(null)
  const current = computed(() => frames.value.findIndex((item) => item.id === presenting.value))
  const frame = computed(() => frames.value[current.value])
  const active = computed(() => Boolean(presenting.value))
  const spotlight = computed(() => {
    const target = frame.value || bounds(sorted.value)
    if (!target) return {}
    const { x, y } = view.screen(target)
    return {
      left: x - 4 + 'px',
      top: y - 4 + 'px',
      width: target.w * view.camera.zoom + 8 + 'px',
      height: target.h * view.camera.zoom + 8 + 'px',
    }
  })
  let previous
  function fit() {
    if (!active.value) return
    view.fit(frame.value ? [frame.value] : sorted.value, 3, 'presentation')
  }
  async function start(item) {
    previous = { ...view.camera }
    const selected = board.selected.value.find((entry) => entry.type === 'frame')
    board.select([])
    presenting.value = (item || selected || frames.value[0])?.id || '*'
    fit()
    await nextTick()
    root.value?.focus({ preventScroll: true })
  }
  function stop() {
    presenting.value = ''
    if (previous) view.place(previous, view.middle(), previous.zoom)
    nextTick(() => view.stage.value?.focus({ preventScroll: true }))
  }
  function step(delta) {
    if (!frames.value.length) return
    const index = clamp(current.value + delta, 0, frames.value.length - 1)
    presenting.value = frames.value[index].id
    fit()
  }
  function keydown(event) {
    const keys = {
      ArrowLeft: () => step(-1),
      ArrowRight: () => step(1),
      PageUp: () => step(-1),
      PageDown: () => step(1),
      Escape: stop,
    }
    if (!Object.hasOwn(keys, event.key)) return
    event.preventDefault()
    event.stopPropagation()
    keys[event.key]()
  }
  watch([frame, view.size], () => {
    if (!active.value) return
    if (!frame.value && presenting.value !== '*') stop()
    else fit()
  })
  return { root, current, frame, frames, active, spotlight, start, step, stop, keydown }
}
