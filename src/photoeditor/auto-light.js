// SPDX-License-Identifier: AGPL-3.0-or-later
import { clamp, compose, maskPixels, proportional } from './geometry.js'
import { paintPatches } from './retouch/patch.js'

// Each run starts from the original pixels in the current crop. Nearest-neighbor
// sampling avoids pulling pixels from outside the crop or across a mask edge.
// Clear every sample cell touched by a mask after any quarter turns or flips.
export function lightSample(image, model) {
  const { width, height } = proportional(
    Math.min(224, model.width),
    Math.min(224, model.height),
    model.width / model.height,
  )
  const scale = [width / model.width, 0, 0, height / model.height, 0, 0]
  const canvas = document.createElement('canvas')
  try {
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    ctx.imageSmoothingEnabled = false
    ctx.setTransform(...compose(scale, model.matrix))
    ctx.drawImage(image, 0, 0)
    paintPatches(ctx, model, scale)
    ctx.resetTransform()
    for (const layer of model.layers) {
      if (layer.kind === 'mask') ctx.clearRect(...maskPixels(scale, layer))
    }
    return ctx.getImageData(0, 0, width, height).data
  } finally {
    canvas.width = 0
  }
}

function percentile(histogram, target) {
  let count = 0
  for (let i = 0; i < histogram.length; i++) {
    count += histogram[i]
    if (count >= target) return i
  }
  return 255
}

export function automaticLight(pixels) {
  const luma = new Uint32Array(256)
  const peak = new Uint32Array(256)
  let count = 0
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 128) continue
    const r = pixels[i],
      g = pixels[i + 1],
      b = pixels[i + 2]
    luma[Math.round(r * 0.2126 + g * 0.7152 + b * 0.0722)]++
    peak[Math.max(r, g, b)]++
    count++
  }
  if (!count) return null
  const dark = percentile(luma, count * 0.04)
  const mid = percentile(luma, count * 0.5)
  const bright = percentile(luma, count * 0.96)
  if (bright < 4 || dark > 251) return null
  const ceiling = percentile(peak, count * 0.985)
  const center = (dark + 2 * mid + bright) / 4
  // Keep the character of low/high-key images. Limit the lift by the
  // brightest channel to protect saturated colors, then gently open shadows.
  const targetGain = (clamp(center, 110, 142) / center) ** 0.72
  const exposure = Math.round(50 * Math.log2(Math.min(1.7, targetGain, 270 / ceiling)))
  const gain = 2 ** (exposure / 50)
  const contrast = Math.round(clamp((176 - (bright - dark) * gain) * 0.14, 0, 16))
  const predict = (value) => (value * gain - 127.5) * 2 ** (contrast / 80) + 127.5
  const shadows = Math.round(clamp((18 - predict(dark)) * 0.9 + (106 - mid * gain) * 0.35, 0, 32))
  const highlights = Math.round(clamp((244 - predict(ceiling)) * 1.12, -38, 0))
  return { exposure, contrast, highlights, shadows }
}
