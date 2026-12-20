// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../../shared/i18n.js'
import { clamp, compose, frame, maskPixels } from '../geometry.js'
import { hasColorEdits } from '../model.js'
import { colorPass } from '../render.js'
import { magicWand, magneticLasso } from './magic.js'
import { paintPatches } from './patch.js'

export function paper(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx || ctx.isContextLost?.()) throw new Error(t('Te weinig geheugen voor deze afbeelding.'))
  return ctx
}

function bounds(model, strokes, invert) {
  if (invert || strokes.some((s) => s.mode === 'wand')) return frame(model)
  let x = model.width,
    y = model.height,
    right = 0,
    bottom = 0
  for (const s of strokes) {
    const padding = s.mode === 'brush' ? s.size / 2 : s.mode === 'lasso' ? s.radius : 0
    for (const point of s.points) {
      x = Math.min(x, point.x - padding)
      y = Math.min(y, point.y - padding)
      right = Math.max(right, point.x + padding)
      bottom = Math.max(bottom, point.y + padding)
    }
  }
  const pad = clamp(Math.round(Math.min(right - x, bottom - y) * 0.25), 8, 140)
  x = clamp(Math.floor(x - pad), 0, model.width - 1)
  y = clamp(Math.floor(y - pad), 0, model.height - 1)
  return {
    x,
    y,
    width: clamp(Math.ceil(right + pad), x + 1, model.width) - x,
    height: clamp(Math.ceil(bottom + pad), y + 1, model.height) - y,
  }
}

// Work in the current crop and orientation, before global colours and text.
// Read only the region around the stroke. Clear applied masks before sampling
// a neighbouring colour, detecting edges or calculating a fill.
function workingCopy(image, model, box) {
  const scale = Math.min(1, Math.sqrt(2_000_000 / (box.width * box.height)), 4096 / Math.max(box.width, box.height))
  const width = Math.max(1, Math.floor(box.width * scale))
  const height = Math.max(1, Math.floor(box.height * scale))
  const ctx = paper(width, height)
  const sx = width / box.width,
    sy = height / box.height
  const transform = [sx, 0, 0, sy, -box.x * sx, -box.y * sy]
  ctx.imageSmoothingEnabled = false
  ctx.setTransform(...compose(transform, model.matrix))
  ctx.drawImage(image, 0, 0)
  paintPatches(ctx, model, transform)
  ctx.resetTransform()
  for (const layer of model.layers) {
    if (layer.kind === 'mask') ctx.clearRect(...maskPixels(transform, layer))
  }
  const pixels = ctx.getImageData(0, 0, width, height)
  ctx.canvas.width = 0
  return { pixels, box, sx, sy }
}

// Snap each stroke at its own working resolution. Inverting the selection
// or adding another stroke should not move an edge on a high-resolution photo.
const contours = new WeakMap()
function snappedStroke(image, model, stroke) {
  if (stroke.mode !== 'lasso' || !stroke.radius) return stroke
  if (contours.has(stroke)) return contours.get(stroke)
  const box = bounds(model, [stroke], false)
  const { pixels, sx, sy } = workingCopy(image, model, box)
  if (hasColorEdits(model)) colorPass(model)(pixels.data)
  const points = stroke.points.map((p) => ({ x: (p.x - box.x) * sx, y: (p.y - box.y) * sy }))
  const snapped = magneticLasso(pixels, points, stroke.radius * sx)
  const next = { ...stroke, radius: 0, points: snapped.map((p) => ({ x: p.x / sx + box.x, y: p.y / sy + box.y })) }
  contours.set(stroke, next)
  return next
}

function paintWand(ctx, pixels, seed, { tolerance, connected }) {
  const { width, height } = pixels
  const mask = magicWand(pixels, seed, tolerance, connected)
  const temp = paper(width, height)
  const alpha = temp.createImageData(width, height)
  for (let i = 0; i < mask.length; i++) alpha.data[i * 4 + 3] = mask[i]
  temp.putImageData(alpha, 0, 0)
  ctx.drawImage(temp.canvas, 0, 0)
  temp.canvas.width = 0
}

function paintStroke(ctx, work, pixels, stroke) {
  const { box, sx, sy } = work
  const points = stroke.points.map((p) => ({ x: (p.x - box.x) * sx, y: (p.y - box.y) * sy }))
  const { x, y } = points[0]
  ctx.globalCompositeOperation = stroke.op === 'subtract' ? 'destination-out' : 'source-over'
  if (stroke.mode === 'wand') return paintWand(ctx, pixels, points[0], stroke)
  if (stroke.mode === 'box') {
    ctx.fillRect(x, y, points[1].x - x, points[1].y - y)
    return
  }
  ctx.beginPath()
  ctx.moveTo(x, y)
  for (const point of points) ctx.lineTo(point.x, point.y)
  if (stroke.mode === 'brush') {
    ctx.lineWidth = Math.max(1, stroke.size * sx)
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(x, y, ctx.lineWidth / 2, 0, Math.PI * 2)
    ctx.fill()
  } else ctx.fill()
}

function selectedPixels(ctx, invert) {
  const { width, height } = ctx.canvas
  const pixels = ctx.getImageData(0, 0, width, height)
  ctx.canvas.width = 0
  const mask = new Uint8Array(width * height)
  let left = width,
    top = height,
    right = -1,
    bottom = -1
  for (let i = 0; i < mask.length; i++) {
    const a = pixels.data[i * 4 + 3]
    mask[i] = invert ? 255 - a : a
    if (!mask[i]) continue
    const x = i % width,
      y = Math.floor(i / width)
    left = Math.min(left, x)
    top = Math.min(top, y)
    right = Math.max(right, x)
    bottom = Math.max(bottom, y)
  }
  if (right < left) throw new Error(t('De selectie is leeg. Selecteer een ander gebied.'))
  return { mask, crop: { x: left, y: top, width: right - left + 1, height: bottom - top + 1 } }
}

export function selection(image, model, strokes, invert) {
  const paths = strokes.map((stroke) => snappedStroke(image, model, stroke))
  const box = bounds(model, paths, invert)
  const work = workingCopy(image, model, box)
  const { width, height, data } = work.pixels
  let visible = work.pixels
  if (hasColorEdits(model) && paths.some((s) => s.mode === 'wand')) {
    visible = { width, height, data: data.slice() }
    colorPass(model)(visible.data)
  }
  const ctx = paper(width, height)
  for (const stroke of paths) paintStroke(ctx, work, visible, stroke)
  return { ...work, ...selectedPixels(ctx, invert) }
}

export function rectangle({ x, y, width, height }) {
  return {
    mode: 'box',
    op: 'replace',
    points: [
      { x, y },
      { x: x + width, y: y + height },
    ],
  }
}
export function rectangleBounds(strokes) {
  if (strokes.length !== 1 || strokes[0].mode !== 'box') return null
  const [a, b] = strokes[0].points
  return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.abs(a.x - b.x), height: Math.abs(a.y - b.y) }
}
