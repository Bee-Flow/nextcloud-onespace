// SPDX-License-Identifier: AGPL-3.0-or-later
export const font = '"Source Sans 3", "Segoe UI", Arial, sans-serif'
let canvas

function measure(fontSize, bold) {
  if (typeof document === 'undefined') return (value) => [...value].length * fontSize * 0.55
  canvas ||= document.createElement('canvas').getContext('2d')
  canvas.font = (bold ? 'bold ' : '') + fontSize + 'px ' + font
  return (value) => canvas.measureText(value).width
}

function wrap(label, width, fit, limit) {
  const lines = []
  for (const paragraph of label.split('\n')) {
    let line = ''
    for (const word of paragraph.split(/\s+/)) {
      let candidate = line ? line + ' ' + word : word
      if (line && fit(candidate) > width) {
        lines.push(line)
        candidate = word
      }
      if (lines.length > limit) return lines
      if (fit(candidate) <= width) {
        line = candidate
        continue
      }
      line = ''
      for (const char of word) {
        if (line && fit(line + char) > width) {
          lines.push(line)
          line = ''
        }
        if (lines.length > limit) return lines
        line += char
      }
    }
    lines.push(line)
    if (lines.length > limit) break
  }
  return lines
}

export function textLines(label, box, fontSize, bold) {
  const fit = measure(fontSize, bold)
  const step = fontSize * 1.18
  const limit = Math.max(1, Math.floor(box.h / step))
  const lines = wrap(label, box.w, fit, limit)
  if (lines.length > limit) {
    lines.length = limit
    const text = [...lines.at(-1)]
    while (text.length && fit(text.join('') + '…') > box.w) text.pop()
    lines[limit - 1] = text.join('') + '…'
  }
  return {
    lines,
    step,
    x: box.x,
    y: box.y - ((lines.length - 1) * step) / 2,
    width: Math.max(...lines.map(fit)),
    height: lines.length * step,
  }
}
