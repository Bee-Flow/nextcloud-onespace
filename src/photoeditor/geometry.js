// SPDX-License-Identifier: AGPL-3.0-or-later
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

export function frame({ width, height }) {
  return { x: 0, y: 0, width, height }
}

// Integer affine transforms keep quarter turns and crop boundaries pixel-aligned.
// Canvas applies the right-hand matrix first.
export function compose([a, b, c, d, x, y], [e, f, g, h, u, v]) {
  return [a * e + c * f, b * e + d * f, a * g + c * h, b * g + d * h, a * u + c * v + x, b * u + d * v + y]
}

// Crop, quarter turns, flips and zoom preserve axis-aligned rectangles.
// Include every touched pixel, even at a fractional preview scale.
export function maskPixels(transform, layer) {
  const [a, b, c, d, x, y] = compose(transform, layer.matrix)
  const right = x + a * layer.width + c * layer.height
  const bottom = y + b * layer.width + d * layer.height
  const left = Math.floor(Math.min(x, right))
  const top = Math.floor(Math.min(y, bottom))
  return [left, top, Math.ceil(Math.max(x, right)) - left, Math.ceil(Math.max(y, bottom)) - top]
}

export function changeFrame(model, matrix, width, height) {
  const layers = model.layers.map((layer) => ({ ...layer, matrix: compose(matrix, layer.matrix) }))
  return { ...model, matrix: compose(matrix, model.matrix), layers, width, height }
}

export function rotate(model, degrees) {
  const { width, height } = model
  if (degrees === 180) return changeFrame(model, [-1, 0, 0, -1, width, height], width, height)
  const matrix = degrees === 90 ? [0, 1, -1, 0, height, 0] : [0, -1, 1, 0, 0, width]
  return changeFrame(model, matrix, height, width)
}

export function flip(model, axis) {
  const { width, height } = model
  const matrix = axis === 'horizontal' ? [-1, 0, 0, 1, width, 0] : [1, 0, 0, -1, 0, height]
  return changeFrame(model, matrix, width, height)
}

export function proportional(width, height, ratio) {
  if (!ratio) return { width, height }
  if (width > height * ratio) return { width: Math.max(1, Math.round(height * ratio)), height }
  return { width, height: Math.max(1, Math.round(width / ratio)) }
}

export function centeredBox(bounds, ratio) {
  const { width, height } = proportional(bounds.width, bounds.height, ratio)
  return { x: Math.floor((bounds.width - width) / 2), y: Math.floor((bounds.height - height) / 2), width, height }
}

export function moveBox(box, bounds, dx, dy) {
  return {
    ...box,
    x: clamp(Math.round(box.x + dx), 0, bounds.width - box.width),
    y: clamp(Math.round(box.y + dy), 0, bounds.height - box.height),
  }
}

export function resizeBox(box, bounds, key, value, ratio) {
  if (key === 'x' || key === 'y')
    return moveBox(box, bounds, key === 'x' ? value - box.x : 0, key === 'y' ? value - box.y : 0)
  const maxWidth = bounds.width - box.x
  const maxHeight = bounds.height - box.y
  let width = key === 'width' ? clamp(value, 1, maxWidth) : box.width
  let height = key === 'height' ? clamp(value, 1, maxHeight) : box.height
  if (ratio) {
    if (key === 'width') height = maxHeight
    else width = maxWidth
  }
  return { ...box, ...proportional(width, height, ratio) }
}

export function drawBox(anchor, point, bounds, ratio) {
  const dx = clamp(Math.round(point.x), 0, bounds.width) - anchor.x
  const dy = clamp(Math.round(point.y), 0, bounds.height) - anchor.y
  const { width, height } = proportional(Math.max(1, Math.abs(dx)), Math.max(1, Math.abs(dy)), ratio)
  return moveBox({ x: anchor.x, y: anchor.y, width, height }, bounds, dx < 0 ? -width : 0, dy < 0 ? -height : 0)
}
