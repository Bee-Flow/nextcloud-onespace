// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { glyphs } from './icons.js'
import { canHaveDetail, canHaveIcon, symbols } from './catalog.js'
import { LIMITS, cleanText, colorPattern, items, minSize, validId } from './model.js'

const invalid = () => {
  throw Error(t('Ongeldige diagramopdracht of selectie.'))
}
const integer = (min, max) => (value) => Number.isInteger(value) && value >= min && value <= max
const text = (max) => (value) => typeof value === 'string' && value.length <= max && cleanText(value) === value
const color = (value) => typeof value === 'string' && colorPattern.test(value)
const flag = (value) => typeof value === 'boolean'
const ids = (value) =>
  Array.isArray(value) && value.length <= LIMITS.perPage && value.every(validId) && new Set(value).size === value.length
const common = {
  label: text(LIMITS.label),
  stroke: color,
  strokeWidth: integer(1, 8),
  dashed: flag,
}
const shape = {
  ...common,
  type: (value) => symbols.has(value),
  icon: (value) => value === '' || glyphs.has(value),
  detail: (value) => text(120)(value) && !value.includes('\n'),
  x: integer(0, LIMITS.side),
  y: integer(0, LIMITS.side),
  w: integer(minSize, LIMITS.side),
  h: integer(minSize, LIMITS.side),
  fill: (value) => value === 'none' || color(value),
  color,
  fontSize: integer(8, 48),
  bold: flag,
}
const connector = {
  ...common,
  bendX: (value) => value === null || integer(0, LIMITS.side)(value),
  bendY: (value) => value === null || integer(0, LIMITS.side)(value),
  from: validId,
  to: validId,
  route: (value) => ['orthogonal', 'straight'].includes(value),
  arrows: (value) => ['none', 'end', 'both'].includes(value),
}
const schema = {
  read: { offset: integer(0, LIMITS.perPage) },
  openPage: { id: validId },
  select: { ids },
  addShape: shape,
  addConnector: connector,
  updateShape: { id: validId, ...shape },
  updateConnector: { id: validId, ...connector },
  deleteSelection: { ids },
  undo: {},
  redo: {},
  addPage: { name: text(100) },
  template: { name: text(30) },
}

function validate(command, args) {
  if (!Object.hasOwn(schema, command) || !args || typeof args !== 'object' || Array.isArray(args)) invalid()
  if (![Object.prototype, null].includes(Object.getPrototypeOf(args))) invalid()
  for (const [key, value] of Object.entries(args)) {
    if (!Object.hasOwn(schema[command], key) || !schema[command][key](value)) invalid()
  }
}

function ensureGeometry(item, page) {
  if (item.x + item.w > page.width || item.y + item.h > page.height) invalid()
}

function validateDecoration({ type, icon, detail }) {
  if ((icon && !canHaveIcon(type)) || (detail && !canHaveDetail(type))) invalid()
  if (type === 'symbol' && icon === '') invalid()
}
function addShape(editor, args) {
  if (!args.type) invalid()
  validateDecoration(args)
  const fields = { ...args }
  if (args.icon && args.label == null) fields.label = glyphs.get(args.icon).name
  const defaults = symbols.get(args.type)
  if (args.w > editor.page.width || args.h > editor.page.height) invalid()
  if (args.x != null && args.x + (args.w || defaults.w || 150) > editor.page.width) invalid()
  if (args.y != null && args.y + (args.h || defaults.h || 70) > editor.page.height) invalid()
  return editor.addShape(fields.type, fields)
}

function validateBend(item, page) {
  if ((item.bendX == null) !== (item.bendY == null) || item.bendX > page.width || item.bendY > page.height) invalid()
}
function update(editor, { id, ...fields }, isShape) {
  const page = editor.page
  const current = (isShape ? page.shapes : page.connectors).find((item) => item.id === id)
  if (!current || !Object.keys(fields).length) invalid()
  if (isShape && fields.type && fields.type !== current.type) {
    if (!canHaveIcon(fields.type)) fields.icon ??= ''
    if (!canHaveDetail(fields.type)) fields.detail ??= ''
    if (fields.type === 'symbol' && !current.icon) fields.icon ??= 'server'
  }
  const next = { ...current, ...fields }
  if (isShape) {
    ensureGeometry(next, page)
    validateDecoration(next)
  } else {
    validateBend(next, page)
    const keys = new Set(page.shapes.map((item) => item.id))
    if (next.from === next.to || !keys.has(next.from) || !keys.has(next.to)) invalid()
  }
  return editor.update(fields, [id])
}

function apply(editor, command, args) {
  switch (command) {
    case 'addPage':
      if (!args.name?.trim()) invalid()
      return editor.addPage(args.name.trim())
    case 'template':
      return editor.template(args.name)
    case 'addShape':
      return addShape(editor, args)
    case 'addConnector':
      validateBend(args, editor.page)
      return editor.connect(args.from, args.to, args)
    case 'updateShape':
      return update(editor, args, true)
    case 'updateConnector':
      return update(editor, args, false)
    case 'deleteSelection': {
      const current = new Set(editor.selection)
      if (!args.ids?.length || args.ids.length !== current.size || args.ids.some((id) => !current.has(id))) invalid()
      return editor.remove()
    }
    case 'undo':
    case 'redo':
      return editor.history(command === 'redo')
    default:
      invalid()
  }
}

export function diagramContext(editor, offset = 0, visible = null) {
  if (!editor.ready) return { ready: false }
  const { id, name, width, height, shapes, connectors } = editor.page
  const selection = visible ? editor.selection.filter((id) => visible.ids.has(id)) : editor.selection
  const selected = new Set(selection)
  const all = items(editor.page)
    .filter((item) => !visible || visible.ids.has(item.id))
    .sort((a, b) => Number(selected.has(b.id)) - Number(selected.has(a.id)))
  const slice = all.slice(offset, offset + 40)
  return {
    ready: true,
    readOnly: !editor.editable,
    page: { id, name, width, height },
    pages: editor.pages.filter((item) => !visible || visible.pages.has(item.id)).map(({ id, name }) => ({ id, name })),
    shapeCount: shapes.length,
    connectorCount: connectors.length,
    selection: selection.slice(0, 40),
    selectionCount: selection.length,
    items: slice.map((item) => ({
      ...item,
      label: item.label.slice(0, 160).toWellFormed(),
      labelTruncated: item.label.length > 160,
    })),
    offset,
    truncated: offset + slice.length < shapes.length + connectors.length,
    canUndo: editor.canUndo,
    canRedo: editor.canRedo,
  }
}

export async function executeDiagram(editor, command, args = {}) {
  try {
    if (!editor.ready || typeof command !== 'string' || !command.startsWith('diagram.')) invalid()
    const action = command.slice(8)
    validate(action, args)
    if (action === 'read') return { ok: true, ...diagramContext(editor, args.offset) }
    if (action === 'openPage') {
      if (!editor.openPage(args.id)) invalid()
    } else if (action === 'select') {
      const keys = new Set(items(editor.page).map((item) => item.id))
      if (!args.ids || !args.ids.every((id) => keys.has(id))) invalid()
      editor.select([...args.ids])
    } else {
      if (!editor.editable) throw Error(t('Dit diagram is alleen-lezen.'))
      if (!apply(editor, action, args)) invalid()
    }
    return {
      ok: true,
      pageId: editor.page.id,
      id: editor.single?.id,
      selection: editor.selection.slice(0, 40),
      selectionCount: editor.selection.length,
    }
  } catch (error) {
    return { ok: false, error: error.message }
  }
}
