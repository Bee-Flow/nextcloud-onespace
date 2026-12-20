// SPDX-License-Identifier: AGPL-3.0-or-later
import { clamp, precision } from './geometry.js'

export const font = '"Source Sans 3", "Segoe UI", "Helvetica Neue", Arial, sans-serif'
// Standalone SVG and canvas images do not inherit the editor's web font.
export const exportFont = 'Arial, "Liberation Sans", sans-serif'
const measure = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d')
export function textColor(color) {
  const values = color
    .slice(1)
    .match(/../g)
    .map((hex) => Number.parseInt(hex, 16) / 255)
  const [r, g, b] = values.map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return luminance >= 0.28 ? '#1b2840' : luminance >= 0.18 ? '#000000' : '#ffffff'
}

function splitWord(word, lines, max, fits) {
  let line = ''
  for (const char of word) {
    if (line && !fits(line + char)) {
      lines.push(line)
      line = ''
    }
    if (lines.length >= max) break
    line += char
  }
  return line
}

function linesFor(text, width, max, size, bold, typeface) {
  if (measure) measure.font = (bold ? 'bold ' : '') + size + 'px ' + typeface
  const fits = (value) => (measure ? measure.measureText(value).width : value.length * size * 0.56) <= width
  const lines = []
  for (const paragraph of text.split('\n')) {
    let line = ''
    for (const word of paragraph.split(/\s+/)) {
      if (line && !fits(line + ' ' + word)) {
        lines.push(line)
        line = ''
      }
      if (!fits(word)) {
        line = splitWord(word, lines, max, fits)
        if (lines.length >= max) return { lines, clipped: true }
      } else {
        line = line ? line + ' ' + word : word
      }
      if (lines.length >= max) return { lines, clipped: true }
    }
    if (lines.length >= max) return { lines, clipped: true }
    lines.push(line)
  }
  return { lines, clipped: false }
}

function textArea(type, w, h, votes) {
  const frame = type === 'frame'
  const left = frame || type === 'text'
  const ratio = type === 'diamond' ? 0.49 : type === 'ellipse' ? 0.72 : 1
  const margin = type === 'text' ? 0 : ratio < 1 ? 3 : 14
  const width = w * ratio - (frame ? 54 : margin * 2)
  const footer = type === 'note' && h >= 80 && votes && Object.keys(votes).length ? 22 : 0
  const padding = type === 'rectangle' && h <= 50 ? 6 : margin
  const height = frame ? Math.min(h, 59) : h * ratio - padding * 2 - footer
  return { frame, left, margin, width, height, footer }
}

export function textLayout({ type, text, w, h, fontSize, bold, votes }, typeface = font) {
  if (!text || ['pen', 'arrow'].includes(type)) return null
  const { frame, left, margin, width, height, footer } = textArea(type, w, h, votes)
  if (width < 10 || height < 10) return null
  let size = Math.min(fontSize, Math.floor(height / 1.22))
  let layout
  for (;;) {
    const max = frame ? 1 : clamp(Math.floor(height / (size * 1.22)), 1, 200)
    layout = linesFor(text, width, max, size, bold, typeface)
    if (!layout.clipped || size <= 12) break
    size = Math.max(12, Math.floor(size * 0.85))
  }
  if (layout.clipped) {
    const last = layout.lines.length - 1
    layout.lines[last] = Array.from(layout.lines[last]).slice(0, -2).join('') + '…'
  }
  const step = size * 1.22
  const mid = frame ? height / 2 : (h - footer) / 2
  return {
    lines: layout.lines,
    x: frame ? 38 : left ? margin : w / 2,
    y: mid - ((layout.lines.length - 1) * step) / 2 + size * 0.34,
    anchor: left ? 'start' : 'middle',
    size,
    step,
  }
}

export function arrowPath({ w, h, flipX, flipY }) {
  // A one-unit height or width encodes horizontal or vertical connections.
  if (h === 1 && w > 1) h = 0
  if (w === 1 && h > 1) w = 0
  const x = flipX ? 0 : w
  const y = flipY ? 0 : h
  const angle = Math.atan2(2 * y - h, 2 * x - w)
  const length = Math.min(16, 0.45 * Math.hypot(w, h))
  const wing = (rad) => [precision(x - length * Math.cos(rad)), precision(y - length * Math.sin(rad))]
  return 'M' + [w - x, h - y] + 'L' + [x, y] + 'M' + wing(angle - 0.49) + 'L' + [x, y] + ' ' + wing(angle + 0.49)
}

export function freehand({ w, h, points }) {
  return 'M' + points.map(([x, y]) => [precision(x * w), precision(y * h)]).join('L')
}
