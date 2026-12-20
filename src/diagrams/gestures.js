// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, shallowRef } from 'vue'
import { atPoint } from './bends.js'
import { center, move, resize } from './geometry.js'
import { isContainer, encloses, movingIds } from './containers.js'
import { changeItems, intersects, items, snap } from './model.js'

export const dragType = 'application/x-onespace-shape'
export function sheetPoint(svg, clientX, clientY) {
  const box = svg.getBoundingClientRect()
  return {
    x: ((clientX - box.left) * svg.viewBox.baseVal.width) / box.width,
    y: ((clientY - box.top) * svg.viewBox.baseVal.height) / box.height,
  }
}

export function choose(editor, id, additive = false) {
  if (editor.tool === 'connect' && editor.editable) {
    if (!editor.page.shapes.some((item) => item.id === id)) return
    if (editor.single?.type && editor.single.id !== id) editor.connect(editor.single.id, id)
    else editor.select([id])
    return
  }
  if (!additive) editor.select([id])
  else
    editor.select(
      editor.selection.includes(id) ? editor.selection.filter((key) => key !== id) : [...editor.selection, id],
    )
}

function marquee(start, point) {
  return {
    x: Math.min(start.x, point.x),
    y: Math.min(start.y, point.y),
    w: Math.abs(start.x - point.x),
    h: Math.abs(start.y - point.y),
  }
}

export function useGestures(editor, svg, viewport) {
  const preview = shallowRef(null)
  const guides = shallowRef({})
  const area = shallowRef(null)
  const line = shallowRef(null)
  const pending = shallowRef(null)
  const scene = computed(() => preview.value || editor.page)
  const point = (event) => sheetPoint(svg.value, event.clientX, event.clientY)
  const panning = computed(() => pending.value?.kind === 'pan')

  function prepareMove(drag, id, additive) {
    if (additive || !editor.selection.includes(id)) choose(editor, id, additive)
    if (editor.editable && editor.page.shapes.some((item) => item.id === id) && editor.selection.includes(id)) {
      drag.kind = 'move'
      drag.ids = movingIds(editor.page, editor.selection)
    }
  }

  function prepareLink(drag, id) {
    choose(editor, id)
    if (!editor.single?.type) return
    drag.kind = 'link'
    drag.item = editor.single
    editor.tool = 'connect'
  }

  function start(event) {
    if (pending.value || event.button > 1 || !event.isPrimary) return
    svg.value.focus({ preventScroll: true })
    const data = event.target.closest('[data-item],[data-handle],[data-origin],[data-bend]')?.dataset || {}
    const additive = event.shiftKey || event.ctrlKey || event.metaKey
    const location = point(event)
    const page = editor.page
    const drag = { start: location, clientX: event.clientX, clientY: event.clientY, id: event.pointerId, page }
    if (editor.tool === 'pan' || event.button === 1) {
      drag.kind = 'pan'
      drag.scrollX = viewport.value.scrollLeft
      drag.scrollY = viewport.value.scrollTop
    } else if (data.bend && editor.editable) {
      drag.kind = 'bend'
      drag.item = editor.single
      drag.bend = { x: Number(data.x), y: Number(data.y) }
    } else if (data.handle && editor.single?.type && editor.editable) {
      drag.kind = 'resize'
      drag.handle = data.handle
      drag.item = editor.single
    } else if (editor.editable && (data.origin || (editor.tool === 'connect' && data.item))) {
      prepareLink(drag, data.origin || data.item)
    } else if (data.item) {
      prepareMove(drag, data.item, additive)
    } else {
      if (!additive) editor.select([])
      editor.tool = 'select'
      drag.kind = 'marquee'
      drag.ids = editor.selection
    }
    if (drag.kind) {
      pending.value = drag
      svg.value.setPointerCapture(event.pointerId)
    }
  }

  function progress(event) {
    const drag = pending.value
    if (!drag || drag.id !== event.pointerId) return
    if (drag.page !== editor.page) return cancel()
    const dx = event.clientX - drag.clientX
    const dy = event.clientY - drag.clientY
    if (Math.hypot(dx, dy) < 3 && !drag.moved) return
    drag.moved = true
    const end = point(event)
    const grid = editor.grid && !event.altKey
    if (drag.kind === 'pan') {
      viewport.value.scrollLeft = drag.scrollX - dx
      viewport.value.scrollTop = drag.scrollY - dy
    } else if (drag.kind === 'move') {
      const result = move(drag.page, drag.ids, { x: end.x - drag.start.x, y: end.y - drag.start.y }, grid)
      preview.value = result.page
      guides.value = result.guides
    } else if (drag.kind === 'bend') {
      const x = snap(drag.bend.x + end.x - drag.start.x, grid)
      const y = snap(drag.bend.y + end.y - drag.start.y, grid)
      preview.value = changeItems(drag.page, [drag.item.id], atPoint(drag.page, x, y))
    } else if (drag.kind === 'resize') {
      const dimensions = resize(drag.item, drag.handle, end, drag.page, grid)
      preview.value = changeItems(drag.page, [drag.item.id], dimensions)
    } else if (drag.kind === 'link') {
      line.value = { start: center(drag.item), end }
    } else if (drag.kind === 'marquee') {
      area.value = marquee(drag.start, end)
    }
  }

  function cancel() {
    const id = pending.value?.id
    pending.value = null
    if (id != null && svg.value?.hasPointerCapture(id)) svg.value.releasePointerCapture(id)
    preview.value = null
    area.value = null
    guides.value = {}
    line.value = null
  }

  function end(event) {
    const drag = pending.value
    if (!drag || drag.id !== event.pointerId) return
    if (editor.page !== drag.page) return cancel()
    if (preview.value && editor.editable) editor.replace(preview.value)
    if (area.value) {
      const hit = drag.page.shapes.filter((item) =>
        isContainer(item) ? encloses(area.value, item) : intersects(area.value, item),
      )
      editor.select([...new Set([...drag.ids, ...hit.map((item) => item.id)])])
    }
    if (line.value && editor.editable) {
      const at = point(event)
      const target = drag.page.shapes.findLast(
        (item) => item.type !== 'lane' && item.type !== 'zone' && intersects(item, { ...at, w: 1, h: 1 }),
      )
      if (!target || !editor.connect(drag.item.id, target.id)) editor.tool = 'select'
    }
    cancel()
  }

  return { scene, area, guides, line, panning, start, progress, end, cancel, pending }
}

export function drop(editor, svg, event, stencil, fields = {}) {
  if (!editor.editable || !stencil) return
  const p = sheetPoint(svg, event.clientX, event.clientY)
  editor.addShape(stencil.type, {
    ...fields,
    x: snap(p.x - (stencil.w || 150) / 2, editor.grid),
    y: snap(p.y - (stencil.h || 70) / 2, editor.grid),
  })
  svg.focus()
}

export function cycle(editor, direction) {
  const all = items(editor.page)
  if (!all.length) return
  const index = all.findIndex((item) => editor.selection.includes(item.id))
  editor.select([all[(index + direction + all.length) % all.length].id])
}
