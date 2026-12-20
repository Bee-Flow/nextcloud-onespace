// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { changeFrame, rotate, flip } from './geometry.js'
import { checkedPatch, retouched } from './retouch/patch.js'

export const adjustments = { exposure: 0, contrast: 0, highlights: 0, shadows: 0, saturation: 0, warmth: 0 }
export const filters = ['original', 'vivid', 'warm', 'cool', 'mono', 'fade']
export const maxLayers = 80
export const maxText = 120
const maxHistory = 60

export function initialPhoto({ width, height }) {
  return { width, height, matrix: [1, 0, 0, 1, 0, 0], adjustments: { ...adjustments }, filter: 'original', layers: [] }
}

export function hasColorEdits(model) {
  return model.filter !== 'original' || Object.values(model.adjustments).some(Boolean)
}

function requireValid(value) {
  if (!value) throw new Error(t('Ongeldige fotobewerking. Controleer de waarden en afmetingen.'))
}

function between(value, min, max) {
  return Number.isInteger(value) && value >= min && value <= max
}

function fields(args, required, optional = []) {
  requireValid(required.every((key) => Object.hasOwn(args, key)))
  requireValid(Object.keys(args).every((key) => required.includes(key) || optional.includes(key)))
}

export function box(model, args) {
  fields(args, ['x', 'y', 'width', 'height'])
  const { x, y, width, height } = args
  requireValid(between(width, 1, model.width) && between(height, 1, model.height))
  requireValid(between(x, 0, model.width - width) && between(y, 0, model.height - height))
  return { x, y, width, height }
}

function addLayer(model, layer) {
  if (model.layers.length >= maxLayers) {
    throw new Error(t('Je kunt maximaal {count} bewerkingen toevoegen.', { count: maxLayers }))
  }
  return { ...model, layers: [...model.layers, layer] }
}

export function addCaption(model, args) {
  fields(args, ['x', 'y', 'text', 'size'], ['color', 'opacity'])
  const { x, y, text, size, color = '#ffffff', opacity = 100 } = args
  requireValid(typeof text === 'string' && text.length <= maxText && text.trim())
  requireValid(!/[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]/u.test(text))
  requireValid(between(size, 1, Math.min(model.height, 2048)) && between(opacity, 1, 100))
  requireValid(between(x, 0, model.width - 1) && between(y, 0, model.height - size))
  requireValid(color === '#ffffff' || color === '#000000')
  return addLayer(model, {
    kind: 'text',
    text,
    size,
    color,
    opacity,
    maxWidth: model.width - x,
    matrix: [1, 0, 0, 1, x, y],
  })
}

export function maskLayer({ x, y, width, height }) {
  return { kind: 'mask', width, height, matrix: [1, 0, 0, 1, x, y] }
}

function apply(model, command, args) {
  switch (command) {
    case 'photo.adjust': {
      const keys = Object.keys(args)
      requireValid(keys.length && keys.every((key) => Object.hasOwn(adjustments, key) && between(args[key], -100, 100)))
      return { ...model, adjustments: { ...model.adjustments, ...args } }
    }
    case 'photo.filter':
      fields(args, ['name'])
      requireValid(filters.includes(args.name))
      return { ...model, filter: args.name }
    case 'photo.rotate':
      fields(args, ['degrees'])
      requireValid([-90, 90, 180].includes(args.degrees))
      return rotate(model, args.degrees)
    case 'photo.flip':
      fields(args, ['axis'])
      requireValid(['horizontal', 'vertical'].includes(args.axis))
      return flip(model, args.axis)
    case 'photo.crop': {
      const { x, y, width, height } = box(model, args)
      return changeFrame(model, [1, 0, 0, 1, -x, -y], width, height)
    }
    case 'photo.redact':
      return addLayer(model, maskLayer(box(model, args)))
    case 'photo.text':
      return addCaption(model, args)
    default:
      throw new Error(t('Onbekende fotobewerking.'))
  }
}

function same(left, right) {
  return left === right || JSON.stringify(left) === JSON.stringify(right)
}

// Immutable instructions share their retouch tiles across undo steps.
// No undo step makes a full-resolution copy of the input photograph.
export function photoHistory(size) {
  const original = initialPhoto(size)
  let current = original
  let checkpoint = original
  let batch = null
  const past = []
  const future = []
  const end = () => {
    batch = null
  }
  const saved = () => {
    end()
    checkpoint = current
  }
  function commit(command, args = {}, group = null) {
    requireValid(args && typeof args === 'object' && [Object.prototype, null].includes(Object.getPrototypeOf(args)))
    if (['photo.undo', 'photo.redo', 'photo.reset'].includes(command)) fields(args, [])
    if (command === 'photo.undo' || command === 'photo.redo') {
      end()
      const [from, to] = command === 'photo.undo' ? [past, future] : [future, past]
      if (!from.length) return false
      to.push(current)
      current = from.pop()
      return true
    }
    const next = command === 'photo.reset' ? original : apply(current, command, args)
    return remember(next, group)
  }
  function patch(layer, replaceMask = false) {
    if (!replaceMask && current.layers.length >= maxLayers)
      throw new Error(t('Je kunt maximaal {count} bewerkingen toevoegen.', { count: maxLayers }))
    checkedPatch(layer, [current, checkpoint, ...past])
    return remember(retouched(current, layer, replaceMask), null)
  }
  function remember(next, group) {
    if (same(current, next)) return false
    if (!group || group !== batch) {
      past.push(current)
      if (past.length > maxHistory) past.shift()
    }
    batch = group
    current = next
    future.length = 0
    if (group && same(current, past.at(-1))) {
      past.pop()
      end()
    }
    return true
  }
  function status() {
    return {
      canUndo: !!past.length,
      canRedo: !!future.length,
      changed: !same(current, original),
      dirty: !same(current, checkpoint),
    }
  }
  return {
    commit,
    patch,
    saved,
    status,
    end,
    get current() {
      return current
    },
  }
}
