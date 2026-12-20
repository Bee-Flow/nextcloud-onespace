// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'

export const maxBytes = 4 * 1024 * 1024
export const maxItems = 2000
export const maxPoints = 4096
export const maxText = 4000
export const limit = 1000000
export const colors = ['#ffe589', '#ffc8dc', '#deceff', '#c6e6ff', '#bcf1d7', '#ffcfad', '#fffefb']
export const ink = ['#273650', '#0b64ca', '#ad3164', '#7451c5', '#117457', '#b75020', '#ffffff']
const defaults = {
  note: [184, 176, colors[0], 21],
  text: [260, 56, ink[0], 26],
  rectangle: [200, 104, colors[3], 20],
  ellipse: [180, 122, colors[4], 20],
  diamond: [192, 154, colors[2], 19],
  frame: [580, 400, '#7391b7', 22],
  pen: [1, 1, ink[0], 20],
  comment: [24, 24, '#194fd1', 16],
  arrow: [154, 1, ink[0], 20],
}
export const types = Object.keys(defaults)
export const defaultColor = (type) => defaults[type][2]

export function newId() {
  if (crypto.randomUUID) return crypto.randomUUID()
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')
}
const common = ['id', 'type', 'x', 'y', 'w', 'h', 'color', 'text', 'fontSize', 'bold', 'locked', 'votes', 'z']
const special = {
  pen: ['points'],
  arrow: ['flipX', 'flipY', 'from', 'to'],
  comment: ['author', 'by', 'at', 'parent', 'resolved'],
}

function invalid() {
  throw Error(t('Ongeldige whiteboardgegevens. Controleer het bestand of de invoer.'))
}
export function check(value) {
  if (!value) invalid()
}
export const record = (value) => !!value && typeof value === 'object' && !Array.isArray(value)
export const safeId = (id) =>
  typeof id === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(id) && !['__proto__', 'constructor', 'prototype'].includes(id)
export const validColor = (value) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)
const inRange = (value, min, max) => Number.isFinite(value) && value >= min && value <= max
const flag = (value) => {
  check(typeof value === 'boolean')
  return value
}
const validatePoints = (points) => {
  check(Array.isArray(points) && points.length >= 2 && points.length <= maxPoints)
  return points.map((point) => {
    check(Array.isArray(point) && point.length === 2 && point.every((x) => inRange(x, 0, 1)))
    return [...point]
  })
}
function validateVotes(votes) {
  check(record(votes) && Object.keys(votes).length <= 1000)
  const result = {}
  for (const id of Object.keys(votes).sort()) {
    check(safeId(id) && votes[id] === true)
    result[id] = true
  }
  return result
}

function authorFields(item) {
  const { author, by, at, parent, resolved } = item
  check(typeof author === 'string' && author.length <= 100 && !/\p{Cs}/u.test(author) && safeId(by))
  check(Number.isSafeInteger(at) && inRange(at, 0, 8640000000000000))
  check(parent === null || (safeId(parent) && parent !== item.id))
  return { author, by, at, parent, resolved: flag(resolved) }
}

export function validateItem(item) {
  check(record(item) && safeId(item.id) && types.includes(item.type))
  const { id, type, x, y, w, h, color, text, fontSize, bold, locked, votes, z } = item
  check(Object.keys(item).every((key) => common.includes(key) || special[type]?.includes(key)))
  check(inRange(x, -limit, limit) && inRange(y, -limit, limit))
  check(inRange(w, 1, 20000) && inRange(h, 1, 20000))
  check(validColor(color) && inRange(fontSize, 10, 96) && Number.isSafeInteger(z))
  check(typeof text === 'string' && text.length <= maxText && !/\p{Cs}/u.test(text))
  const result = {
    id,
    type,
    x,
    y,
    w,
    h,
    color,
    text,
    fontSize,
    bold: flag(bold),
    locked: flag(locked),
    votes: validateVotes(votes),
    z,
  }
  if (type === 'arrow') {
    result.flipX = flag(item.flipX)
    result.flipY = flag(item.flipY)
    for (const key of ['from', 'to']) {
      if (!Object.hasOwn(item, key)) continue
      check(safeId(item[key]) && item[key] !== id)
      result[key] = item[key]
    }
  }
  if (type === 'comment') Object.assign(result, authorFields(item))
  if (type === 'pen') result.points = validatePoints(item.points)
  return result
}

export function createItem(type, fields = {}) {
  check(types.includes(type))
  const [w, h, color, fontSize] = defaults[type]
  return validateItem({
    id: newId(),
    x: 0,
    y: 0,
    w,
    h,
    color,
    fontSize,
    text: '',
    bold: type === 'frame',
    locked: false,
    votes: {},
    z: 0,
    ...(type === 'arrow' ? { flipX: false, flipY: false } : {}),
    ...fields,
    type,
  })
}

export function boardBlob(items) {
  const blob = new Blob([JSON.stringify({ version: 1, items })], { type: 'application/json' })
  if (blob.size > maxBytes || items.length > maxItems)
    throw Error(t('Het whiteboard is te groot. Verwijder enkele objecten.'))
  return blob
}

export function validateBoard(raw) {
  check(record(raw) && raw.version === 1 && Array.isArray(raw.items))
  check(Object.keys(raw).every((key) => ['version', 'items'].includes(key)))
  check(raw.items.length <= maxItems)
  const items = raw.items.map(validateItem)
  check(new Set(items.map((item) => item.id)).size === items.length)
  boardBlob(items)
  return { version: 1, items }
}

export async function parseBoard(blob) {
  if (blob == null || blob.size === 0) return { version: 1, items: [] }
  check(blob.size <= maxBytes)
  let data
  try {
    data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(await blob.arrayBuffer()))
  } catch {
    invalid()
  }
  return validateBoard(data)
}
