// SPDX-License-Identifier: AGPL-3.0-or-later
import { Inflate, Unzip, UnzipInflate, unzipSync } from 'fflate'
import { t } from '../shared/i18n.js'
import { LIMITS, cleanText } from './model.js'

const utf8 = new TextDecoder('utf-8', { fatal: true })
export const decode = (bytes) => utf8.decode(bytes)
export const children = (element, name) => [...(element?.children || [])].filter((child) => child.localName === name)
export const child = (element, name) => children(element, name)[0]
export const attr = (node, key) => node?.getAttribute(key) ?? ''
export const numeric = (value, fallback = 0) => {
  const number = Number(value)
  return value != null && value !== '' && Number.isFinite(number) && Math.abs(number) < 1e7 ? number : fallback
}

export function invalid() {
  throw Error(t('Ongeldig of niet-ondersteund diagram. Kies een GraphML-bestand of een Visio-tekening (.vsdx).'))
}

export function tooLarge() {
  throw Error(t('Het diagram is te groot of te complex om veilig te openen.'))
}

const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;', '\t': '&#9;', '\n': '&#10;' }
export const escapeXml = (string) => cleanText(string).replace(/[&<>"'\t\n]/g, (char) => escapes[char])

export function plainLabel(value, html = false, limit = LIMITS.label) {
  if (value.length > 32768) tooLarge()
  if (html) {
    const entities = new Map(Object.entries({ amp: '&', lt: '<', gt: '>', nbsp: ' ', quot: '"', apos: "'" }))
    value = value
      .replace(/<br\s*\/?>|<\/(?:div|p|li)>/gi, '\n')
      .replace(/<[^<>]*>/g, '')
      .replace(/&([a-z]+|#\d+|#x[0-9a-f]+);/gi, (whole, name) => {
        if (name[0] !== '#') return entities.get(name) || whole
        const n = name[1] === 'x' ? parseInt(name.slice(2), 16) : Number(name.slice(1))
        return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : ''
      })
      .trim()
  }
  return cleanText(value).slice(0, limit).toWellFormed()
}

export function parseXml(text) {
  if (text.length > LIMITS.expanded || (text.match(/</g)?.length || 0) > 160000) tooLarge()
  if (/<!\s*(?:DOCTYPE|ENTITY)|<\?xml-stylesheet/i.test(text)) invalid()
  const doc = new DOMParser().parseFromString(text, 'application/xml')
  if (!doc.documentElement || doc.getElementsByTagNameNS('*', 'parsererror').length) invalid()
  return doc.documentElement
}

function reader(budget) {
  const parts = []
  let length = 0
  return {
    add(chunk) {
      length += chunk.byteLength
      budget.remaining -= chunk.byteLength
      if (budget.remaining < 0 || length > LIMITS.source) tooLarge()
      parts.push(chunk)
    },
    finish() {
      const result = new Uint8Array(length)
      let cursor = 0
      for (const part of parts) {
        result.set(part, cursor)
        cursor += part.length
      }
      return decode(result)
    },
  }
}

// Feed compressed data incrementally. Enforce bounds against actual output even
// when a ZIP header claims a much smaller expanded size or omits it entirely.
function feed(stream, input) {
  for (let i = 0; i < input.length; i += 2048) {
    stream.push(input.subarray(i, i + 2048), i + 2048 >= input.length)
  }
}

export function inflatePage(text, budget) {
  const bytes = Uint8Array.from(atob(text), (char) => char.charCodeAt(0))
  const output = reader(budget)
  feed(new Inflate(output.add), bytes)
  return decodeURIComponent(output.finish())
}

const acceptedPart =
  /^visio\/(?:pages\/(?:pages|page\d+)\.xml|pages\/_rels\/pages\.xml\.rels|masters\/(?:masters|master\d+)\.xml|masters\/_rels\/masters\.xml\.rels)$/
export function visioParts(input) {
  if (input.length > LIMITS.source) tooLarge()
  if (input[0] !== 80 || input[1] !== 75 || input[2] !== 3 || input[3] !== 4) invalid()
  const entries = new Map()
  unzipSync(input, {
    filter(part) {
      if (entries.has(part.name)) invalid()
      if (entries.size >= 1536 || part.name.length > 512) tooLarge()
      entries.set(part.name, part.originalSize)
      return false
    },
  })
  const budget = { remaining: LIMITS.expanded }
  const parts = new Map()
  const seen = new Set()
  const archive = new Unzip((file) => {
    const name = file.name
    if (!entries.has(name) || seen.has(name)) invalid()
    seen.add(name)
    if (!acceptedPart.test(name)) return
    if (entries.get(name) > budget.remaining || entries.get(name) > LIMITS.source) tooLarge()
    const output = reader(budget)
    let size = 0
    file.ondata = (error, chunk, final) => {
      if (error) invalid()
      size += chunk.length
      output.add(chunk)
      if (final) {
        if (size !== entries.get(name)) invalid()
        parts.set(name, output.finish())
      }
    }
    file.start()
  })
  archive.register(UnzipInflate)
  feed(archive, input)
  if (seen.size !== entries.size || !parts.has('visio/pages/pages.xml')) invalid()
  return parts
}
