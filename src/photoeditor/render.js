// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { compose, frame, maskPixels } from './geometry.js'
import { hasColorEdits } from './model.js'
import { paintPatches } from './retouch/patch.js'

const looks = {
  original: {},
  vivid: { contrast: 16, saturation: 22 },
  warm: { warmth: 60, saturation: 8, shadows: 12 },
  cool: { warmth: -55, contrast: 6, highlights: 12 },
  mono: { contrast: 16, saturation: -100 },
  fade: { shadows: 40, highlights: -32, saturation: -22, warmth: 18 },
}

export function colorPass({ filter, adjustments: values }) {
  const look = looks[filter]
  const combined = (key) => values[key] + (look[key] || 0)
  const gain = Math.pow(2, values.exposure / 50)
  const slope = Math.pow(2, combined('contrast') / 80)
  const highlights = combined('highlights') * 0.85
  const shadows = combined('shadows') * 0.85
  const saturation = filter === 'mono' ? 0 : Math.max(0, 1 + combined('saturation') / 100)
  const warmth = saturation === 0 ? 0 : combined('warmth') * 0.26
  const curve = new Float32Array(256)
  for (let i = 0; i < 256; i++) {
    const level = Math.min(1, (i * gain) / 255)
    const shift = shadows * (1 - level) ** 3 + highlights * level ** 3
    curve[i] = (i * gain - 127.5) * slope + 127.5 + shift
  }
  return (pixels) => {
    for (let i = 0; i < pixels.length; i += 4) {
      const r = curve[pixels[i]] + warmth
      const g = curve[pixels[i + 1]] + warmth * 0.12
      const b = curve[pixels[i + 2]] - warmth
      const gray = (0.2126 * r + 0.7152 * g + 0.0722 * b) * (1 - saturation)
      pixels[i] = gray + r * saturation
      pixels[i + 1] = gray + g * saturation
      pixels[i + 2] = gray + b * saturation
    }
  }
}

function paper(canvas, width, height) {
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx || ctx.isContextLost?.()) throw new Error(t('Te weinig geheugen voor deze afbeelding.'))
  return ctx
}

function paintBase(ctx, image, model, transform, smooth = true) {
  ctx.setTransform(...compose(transform, model.matrix))
  ctx.imageSmoothingEnabled = smooth && (transform[0] < 1 || transform[3] < 1)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, 0, 0)
  paintPatches(ctx, model, transform)
}

function writeText(ctx, layer) {
  ctx.globalAlpha = layer.opacity / 100
  ctx.font = '600 ' + layer.size + 'px sans-serif'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  ctx.lineWidth = layer.size * 0.065
  ctx.strokeStyle = layer.color === '#ffffff' ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.5)'
  ctx.strokeText(layer.text, 0, layer.size / 2, layer.maxWidth)
  ctx.fillStyle = layer.color
  ctx.fillText(layer.text, 0, layer.size / 2, layer.maxWidth)
  ctx.globalAlpha = 1
}

function paintLayers(ctx, model, transform) {
  // Always cover text too. Never reveal redactions in comparisons or thumbnails.
  for (const [index, layer] of model.layers.entries()) {
    if (layer.kind !== 'text') continue
    ctx.save()
    ctx.resetTransform()
    // A filled redaction replaces both photo pixels and earlier text.
    // Intersect one clip per rectangle so overlapping fills cannot reveal
    // their intersection. New captions added after the fill remain visible.
    for (let j = index + 1; j < model.layers.length; j++) {
      const fill = model.layers[j]
      if (!fill.coversCaptions) continue
      ctx.beginPath()
      ctx.rect(0, 0, ctx.canvas.width, ctx.canvas.height)
      ctx.rect(...maskPixels(transform, fill))
      ctx.clip('evenodd')
    }
    ctx.setTransform(...compose(transform, layer.matrix))
    writeText(ctx, layer)
    ctx.restore()
  }
  cover(ctx, model, transform)
}

function cover(ctx, model, transform) {
  ctx.resetTransform()
  ctx.fillStyle = '#000'
  for (const layer of model.layers) {
    if (layer.kind === 'mask') ctx.fillRect(...maskPixels(transform, layer))
  }
}

// Filtering the source directly can blend a covered color into adjacent
// pixels. Sample without interpolation, cover the masks, then smooth the
// safe result. Keep the temporary surface under 2 MP even for large inputs.
function maskedPreview(ctx, image, model, transform) {
  const { width, height } = ctx.canvas
  const limit = Math.min(4, Math.sqrt(2_000_000 / (width * height)), 4096 / Math.max(width, height))
  const factor = Math.min(limit, 1 / Math.min(transform[0], transform[3]))
  if (factor <= 1) {
    paintBase(ctx, image, model, transform, false)
    cover(ctx, model, transform)
    return
  }
  const buffer = document.createElement('canvas')
  try {
    const w = Math.floor(width * factor)
    const h = Math.floor(height * factor)
    const intermediate = paper(buffer, w, h)
    const scaled = transform.map((value, i) => value * (i % 2 ? h / height : w / width))
    paintBase(intermediate, image, model, scaled, false)
    cover(intermediate, model, scaled)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(buffer, 0, 0, width, height)
  } finally {
    buffer.width = 0
  }
}

function stripe(ctx, pass, y, height) {
  const pixelData = ctx.getImageData(0, y, ctx.canvas.width, height)
  pass(pixelData.data)
  ctx.putImageData(pixelData, 0, y)
}

// Keep at most one viewport-sized base and its working buffer per preview.
// Slider drags and filter thumbnails can reuse the expensive camera-image resample.
// Masks and captions are painted fresh every time, including in compare mode.
export function previewRenderer() {
  let cache = null
  return (canvas, image, model, view, compare = false) => {
    const { width, height, area = frame(model) } = view
    const sx = width / area.width
    const sy = height / area.height
    const transform = [sx, 0, 0, sy, -area.x * sx, -area.y * sy]
    const masks = model.layers.filter((layer) => layer.kind !== 'text')
    const key = JSON.stringify([width, height, transform, model.matrix, masks])
    const ctx = paper(canvas, width, height)
    const adjust = !compare && hasColorEdits(model)
    if (cache?.image === image && cache.key === key) {
      cache.output.data.set(cache.original)
    } else {
      cache = null
      if (masks.some((layer) => layer.kind === 'mask' || layer.sealed)) maskedPreview(ctx, image, model, transform)
      else paintBase(ctx, image, model, transform)
      if (adjust) {
        const output = ctx.getImageData(0, 0, width, height)
        cache = { image, key, output, original: output.data.slice() }
      }
    }
    if (cache) {
      if (adjust) colorPass(model)(cache.output.data)
      ctx.putImageData(cache.output, 0, 0)
    }
    paintLayers(ctx, model, transform)
    return ctx
  }
}

function encode(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob || blob.type !== type) reject(new Error(t('Dit formaat kon niet worden geëxporteerd. Probeer PNG.')))
        else resolve(blob)
      },
      type,
      quality,
    )
  })
}

async function adjustFull(ctx, model) {
  if (!hasColorEdits(model)) return
  const pass = colorPass(model)
  const rows = Math.max(1, Math.floor(262144 / model.width))
  let start = performance.now()
  for (let y = 0; y < model.height; y += rows) {
    stripe(ctx, pass, y, Math.min(rows, model.height - y))
    if (performance.now() - start > 24) {
      await new Promise((resolve) => setTimeout(resolve, 0))
      start = performance.now()
    }
  }
}

// Flatten the full image, including opaque masks, BEFORE resampling or encoding.
// This also prevents downsampling from leaking covered pixels across edges.
export async function exportPhoto(image, model, options = {}) {
  const { type = 'image/png', quality = 0.92, width = model.width, height = model.height } = options
  if (
    !['image/png', 'image/jpeg', 'image/webp'].includes(type) ||
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 1 ||
    height < 1 ||
    width > model.width ||
    height > model.height ||
    !Number.isFinite(quality) ||
    quality < 0.1 ||
    quality > 1
  )
    throw new Error(t('Ongeldige exportinstellingen.'))
  const canvas = document.createElement('canvas')
  let output = canvas
  try {
    let ctx = paper(canvas, model.width, model.height)
    const transform = [1, 0, 0, 1, 0, 0]
    paintBase(ctx, image, model, transform)
    await adjustFull(ctx, model)
    paintLayers(ctx, model, transform)
    if (ctx.isContextLost?.()) throw new Error(t('Te weinig geheugen voor deze afbeelding.'))
    if (width !== model.width || height !== model.height) {
      output = document.createElement('canvas')
      ctx = paper(output, width, height)
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(canvas, 0, 0, width, height)
      canvas.width = 0
    }
    if (type === 'image/jpeg') {
      ctx.globalCompositeOperation = 'destination-over'
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, width, height)
    }
    if (ctx.isContextLost?.()) throw new Error(t('Te weinig geheugen voor deze afbeelding.'))
    return await encode(output, type, quality)
  } finally {
    canvas.width = 0
    output.width = 0
  }
}
