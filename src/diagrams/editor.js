// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, proxyRefs, ref, shallowRef } from 'vue'
import { t } from '../shared/i18n.js'
import {
  changeItems,
  checkLimits,
  cleanText,
  copyItems,
  createPage,
  items,
  makeConnector,
  makeShape,
  nextId,
  pasteItems,
  place,
  removeItems,
} from './model.js'
import { isContainer, movingIds } from './containers.js'
import { arrange, bounds, carryContents, move } from './geometry.js'
import { fromTemplate } from './templates.js'

export function useEditor(props, emit) {
  const pages = shallowRef([createPage()])
  const index = ref(0)
  const selection = shallowRef([])
  const page = computed(() => pages.value[index.value])
  const selected = computed(() => {
    const ids = new Set(selection.value)
    return items(page.value).filter((item) => ids.has(item.id))
  })
  const single = computed(() => (selected.value.length === 1 ? selected.value[0] : null))
  const ready = ref(false)
  const editable = computed(() => ready.value && props.active && !props.readOnly)
  const before = shallowRef([])
  const after = shallowRef([])
  const canUndo = computed(() => editable.value && Boolean(before.value.length))
  const canRedo = computed(() => editable.value && Boolean(after.value.length))
  const notice = ref('')
  const tool = ref('select')
  const grid = ref(true)
  let clean = pages.value
  let merge = ''
  let clipboard = null
  let copies = 0

  function initialize(document) {
    checkLimits(document.pages)
    clean = pages.value = document.pages
    if (document.converted) emit('converted')
    ready.value = true
    emit('ready')
  }

  function saved() {
    clean = pages.value
    merge = ''
  }

  function select(ids) {
    selection.value = ids
    merge = ''
  }

  function snapshot() {
    return { pages: pages.value, index: index.value, selection: selection.value }
  }

  function activate(state) {
    pages.value = state.pages
    index.value = state.index
    select(state.selection)
    notice.value = ''
    tool.value = 'select'
    emit('dirty', pages.value !== clean)
  }

  function commit(next, ids = selection.value, group = '', cursor = index.value) {
    if (!editable.value) return false
    try {
      checkLimits(next)
    } catch (error) {
      notice.value = error.message
      return false
    }
    if (!group || merge !== group) before.value = [...before.value.slice(-59), snapshot()]
    after.value = []
    activate({ pages: next, index: cursor, selection: ids })
    merge = group
    return true
  }

  function replace(next, ids, group) {
    if (page.value === next) return false
    return commit(pages.value.with(index.value, next), ids, group)
  }

  function history(redo = false) {
    const [source, target] = redo ? [after, before] : [before, after]
    if (!editable.value || !source.value.length) return false
    target.value = [...target.value, snapshot()]
    activate(source.value.at(-1))
    source.value = source.value.slice(0, -1)
    return true
  }

  function openPage(id) {
    const position = pages.value.findIndex((entry) => entry.id === id)
    if (position < 0) return false
    index.value = position
    tool.value = 'select'
    select([])
    return true
  }

  function addPage(name) {
    const number = pages.value.length + 1
    const next = createPage(nextId(pages.value, 'p'), name || t('Pagina {number}', { number }))
    return commit([...pages.value, next], [], '', number - 1)
  }

  function duplicatePage() {
    const name = t('Kopie van {name}', { name: page.value.name }).slice(0, 100).toWellFormed()
    const next = { ...page.value, id: nextId(pages.value, 'p'), name }
    return commit(pages.value.toSpliced(index.value + 1, 0, next), [], '', index.value + 1)
  }

  function frame() {
    const box = bounds(selected.value.filter((item) => item.type))
    if (!box) return false
    const x = Math.max(0, box.x - 20)
    const y = Math.max(0, box.y - 62)
    const w = Math.min(page.value.width, box.x + box.w + 20) - x
    const h = Math.min(page.value.height, box.y + box.h + 20) - y
    const shape = makeShape(nextId(items(page.value), 's'), 'zone', { x, y, w, h })
    return replace({ ...page.value, shapes: [shape, ...page.value.shapes] }, [shape.id])
  }

  function removePage() {
    if (pages.value.length === 1) return false
    const next = pages.value.filter((_, i) => i !== index.value)
    return commit(next, [], '', Math.min(index.value, next.length - 1))
  }

  function addShape(type, fields, center) {
    const shape = place(page.value, type, fields, center)
    return replace({ ...page.value, shapes: [...page.value.shapes, shape] }, [shape.id])
  }

  function connect(from, to, fields) {
    const exists = (id) => page.value.shapes.some((item) => item.id === id)
    if (!exists(from) || !exists(to) || from === to) return false
    const link = makeConnector(nextId(items(page.value), 'c'), from, to, fields)
    return replace({ ...page.value, connectors: [...page.value.connectors, link] }, [link.id])
  }

  function update(patch, ids = selection.value, group = '') {
    const next = changeItems(page.value, ids, patch)
    if (ids.length === 1 && (patch.x != null || patch.y != null)) {
      const frame = page.value.shapes.find((item) => item.id === ids[0] && isContainer(item))
      if (frame) return replace(carryContents(page.value, next, [frame]), ids, group)
    }
    return replace(next, ids, group)
  }

  function label(item, text) {
    const value = cleanText(text).slice(0, 1024).toWellFormed()
    return value !== item.label && update({ label: value }, [item.id], 'label-' + item.id)
  }

  function copy(cut = false) {
    if (!editable.value || !selection.value.length) return false
    const source = copyItems(page.value, selection.value)
    if (cut) {
      // The clipboard only carries connections between two copied shapes.
      // Reject a partial cut before changing the page or the previous clipboard.
      const copied = new Set(items(source).map((item) => item.id))
      if (selection.value.some((id) => !copied.has(id))) {
        notice.value = t('Selecteer beide uiteinden van de verbinding om te knippen.')
        return false
      }
      if (!replace(removeItems(page.value, [...copied]), [])) return false
    }
    if (!source.shapes.length) return false
    clipboard = source
    copies = 0
    return true
  }

  function paste(duplicate = false) {
    const source = duplicate ? copyItems(page.value, selection.value) : clipboard
    if (!source?.shapes.length) return false
    const result = pasteItems(page.value, source, duplicate ? 30 : 30 * ++copies)
    return replace(result.page, result.selection)
  }

  function remove() {
    return !!selection.value.length && replace(removeItems(page.value, selection.value), [])
  }

  function nudge(delta) {
    if (!selected.value.some((item) => item.type)) return false
    const result = move(page.value, movingIds(page.value, selection.value), delta, false)
    return replace(result.page, selection.value, 'nudge')
  }

  return proxyRefs({
    pages,
    index,
    page,
    selection,
    selected,
    single,
    ready,
    editable,
    notice,
    tool,
    grid,
    canUndo,
    canRedo,
    initialize,
    saved,
    select,
    replace,
    history,
    openPage,
    addPage,
    removePage,
    duplicatePage,
    frame,
    addShape,
    connect,
    update,
    label,
    copy: () => copy(),
    cut: () => copy(true),
    paste,
    remove,
    nudge,
    arrange: (action) => replace(arrange(page.value, selection.value, action)),
    template: (name) => replace(fromTemplate(page.value, name), []),
  })
}
