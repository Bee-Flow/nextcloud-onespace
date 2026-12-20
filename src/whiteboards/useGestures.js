// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, ref, shallowRef, watch } from 'vue'
import { t } from '../shared/i18n.js'
import { attach, connected, linkTarget, resolveLink } from './connections.js'
import { maxPoints } from './model.js'
import {
  bounds,
  centerOf,
  contains,
  distance,
  drawnItem,
  intersects,
  resized,
  translated,
  withContents,
} from './geometry.js'

function moveAsGroup(selection, items) {
  const unlocked = selection.filter((item) => !item.locked)
  return withContents(unlocked, items).filter((item) => !item.locked)
}
function sameBox(item, latest) {
  return latest && !latest.locked && ['x', 'y', 'w', 'h'].every((key) => latest[key] === item[key])
}

export function useGestures(props, emit, board, view, discussion, unfollow) {
  const space = ref(false)
  const marquee = shallowRef(null)
  const preview = shallowRef([])
  const translation = ref('')
  const transform = computed(() => view.transform.value + translation.value)
  const moving = ref(false)
  const target = shallowRef(null)
  const pointers = new Map()
  let gesture = null
  let lastSent = -Infinity
  const scene = computed(() => {
    const current = new Map(board.sorted.value.map((item) => [item.id, item]))
    for (const item of preview.value) current.set(item.id, item)
    if (board.draft.value) {
      const base = board.draft.value.base
      current.set(base.id, base)
    }
    return [...current.values()]
      .map((item) => resolveLink(item, current))
      .filter((item) => intersects(item, view.visible.value))
  })
  const box = computed(() => {
    if (!board.selected.value.length || board.draft.value || board.tool.value !== 'select') return null
    const changes = new Map(preview.value.map((item) => [item.id, item]))
    return bounds(board.selected.value.map((item) => changes.get(item.id) || resolveLink(item, board.index.value)))
  })
  const cursor = computed(() => {
    if (space.value || board.tool.value === 'hand') return moving.value ? 'grabbing' : 'grab'
    if (board.tool.value === 'text') return 'text'
    return board.tool.value === 'select' ? 'default' : 'crosshair'
  })

  function reset() {
    gesture = null
    preview.value = []
    translation.value = ''
    marquee.value = null
    moving.value = false
    target.value = null
  }
  function cancel() {
    pointers.clear()
    space.value = false
    reset()
  }
  watch(() => [props.active, props.readOnly], cancel)
  const editing = () => gesture && ['move', 'resize', 'draw', 'comment'].includes(gesture.kind)
  // A resize, wheel zoom or incoming camera jump can move the world under
  // a stationary pointer. Never commit that distance as a local edit.
  watch(
    [view.camera, view.size],
    () => {
      if (editing()) cancel()
    },
    { flush: 'sync' },
  )
  function pinch() {
    const pair = [...pointers.values()].slice(0, 2)
    return { point: centerOf(bounds(pair)), length: Math.max(distance(...pair), 1) }
  }
  function beginSelect(event, start) {
    const id = event.target.closest('[data-item]')?.dataset.item
    const corner = event.target.closest('[data-corner]')?.dataset.corner
    const item = board.index.value.get(id)
    if (corner && !props.readOnly) {
      return { kind: 'resize', start, corner, entries: board.selected.value }
    }
    if (!item) {
      if (!event.shiftKey) board.select([])
      return { kind: 'area', start, keep: [...board.selected.value] }
    }
    const exists = board.ids.value.includes(id)
    if (event.shiftKey && exists) {
      board.select(board.selected.value.filter((entry) => entry.id !== id))
      return null
    }
    if (!exists) board.select(event.shiftKey ? [...board.selected.value, item] : [item])
    if (props.readOnly || item.locked || (connected(item) && board.selected.value.length === 1)) return null
    const entries = moveAsGroup(board.selected.value, board.artwork.value)
    return { kind: 'move', start, entries, all: entries.length === board.items.value.length ? board.items.value : null }
  }
  function down(event) {
    if (event.button > 1 || !props.active || !board.ready.value) return
    view.stage.value.focus({ preventScroll: true })
    if (board.draft.value) return
    board.panel.value = ''
    event.preventDefault()
    const point = view.local(event)
    const start = view.world(point)
    pointers.set(event.pointerId, point)
    view.stage.value.setPointerCapture(event.pointerId)
    if (pointers.size >= 2) {
      reset()
      const current = pinch()
      gesture = { kind: 'pinch', ...current, anchor: view.world(current.point), zoom: view.camera.zoom }
      return
    }
    const anchor = event.target.closest('[data-link]')?.dataset.link
    const tool = anchor ? 'arrow' : board.tool.value
    if (tool === 'hand' || space.value || event.button === 1) gesture = { kind: 'pan', start }
    else if (tool === 'select') gesture = beginSelect(event, start)
    else if (tool === 'comment') gesture = { kind: 'comment', start }
    else if (!props.readOnly) {
      const from = anchor
        ? board.index.value.get(anchor)
        : tool === 'arrow'
          ? linkTarget(board.sorted.value, start)
          : null
      gesture = { kind: 'draw', start, tool, points: [start], from, anchor }
    }
    if (editing()) unfollow()
  }
  function draw(point, click) {
    const { start, points, tool } = gesture
    if (tool === 'pen' && points.length < maxPoints && distance(points.at(-1), point) * view.camera.zoom >= 1.5) {
      points.push(point)
    }
    const item = drawnItem(start, point, tool, board.palette.value[tool], points, click)
    item.id = preview.value[0]?.id || item.id
    if (tool === 'arrow' && !click) {
      const from = board.index.value.get(gesture.from?.id)
      target.value = linkTarget(board.sorted.value, point, from?.id)
      return attach(item, from, target.value)
    }
    return item
  }
  function update(point) {
    const { kind, start, entries, corner } = gesture
    if (!moving.value && distance(start, point) * view.camera.zoom < 3) return
    moving.value = true
    const dx = point.x - start.x
    const dy = point.y - start.y
    if (kind === 'move') {
      // Moving the whole board needs just one SVG transform per pointer move.
      // Keep item snapshots immutable until release and stop batching on remote edits.
      if (gesture.all === board.items.value) {
        translation.value = ' translate(' + [dx, dy] + ')'
        return
      }
      translation.value = ''
      preview.value = entries.map((item) => translated(item, dx, dy))
    }
    if (kind === 'resize') preview.value = [resized(entries[0], corner, dx, dy)]
    if (kind === 'area') marquee.value = bounds([start, point])
    if (kind === 'draw') preview.value = [draw(point, false)]
  }
  function move(event) {
    const local = view.local(event)
    const point = view.world(local)
    if (event.timeStamp - lastSent >= 55 && props.active) {
      lastSent = event.timeStamp
      emit('pointer', point)
    }
    if (!pointers.has(event.pointerId) || !gesture) return
    pointers.set(event.pointerId, local)
    if (gesture.kind === 'pinch') {
      const { point, length } = pinch()
      view.place(gesture.anchor, point, (gesture.zoom * length) / gesture.length)
    } else if (gesture.kind === 'pan') {
      moving.value = true
      view.place(gesture.start, local)
    } else update(point)
  }
  function adjust(point) {
    const { start, entries } = gesture
    const editable = entries.every((item) => sameBox(item, board.index.value.get(item.id)))
    if (!editable) {
      board.notice(t('De selectie is ondertussen gewijzigd. Probeer opnieuw.'))
      return
    }
    const changes = translation.value
      ? entries.map((item) => translated(item, point.x - start.x, point.y - start.y))
      : preview.value
    board.commit(changes.map(({ id, x, y, w, h }) => ({ ...board.index.value.get(id), x, y, w, h })))
  }
  function finish(point) {
    if (gesture.kind === 'comment') discussion.place(point)
    if (gesture.kind === 'draw') {
      if (!moving.value && gesture.anchor) board.extend(board.index.value.get(gesture.anchor))
      else board.placeItem(draw(point, !moving.value))
    }
    if (gesture.kind === 'area' && marquee.value) {
      const entries = new Set(gesture.keep.map((item) => item.id))
      for (const item of board.sorted.value) {
        const matches = item.type === 'frame' ? contains(marquee.value, item) : intersects(marquee.value, item)
        if (matches) entries.add(item.id)
      }
      board.ids.value = [...entries]
    }
    if (['move', 'resize'].includes(gesture.kind) && moving.value) adjust(point)
  }
  function up(event) {
    if (!pointers.has(event.pointerId)) return
    if (gesture) {
      move(event)
      board.safely(() => finish(view.world(view.local(event))))
    }
    pointers.delete(event.pointerId)
    reset()
    if (pointers.size === 1) gesture = { kind: 'pan', start: view.world([...pointers.values()][0]) }
  }
  function doubleClick(event) {
    if (board.tool.value !== 'select' || space.value || board.draft.value) return
    // Pointer capture sends the double click to the stage. Resolve the visible SVG item.
    const hit = document.elementFromPoint(event.clientX, event.clientY)
    if (!hit || hit.closest('[data-corner]')) return
    const id = hit.closest('[data-item]')?.dataset.item
    if (id) board.edit(board.index.value.get(id))
    else if (!props.readOnly) board.create('note', view.world(view.local(event)))
  }
  return { transform, target, down, move, up, cancel, doubleClick, space, scene, box, cursor, moving, marquee }
}
