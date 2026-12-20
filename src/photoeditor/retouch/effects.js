// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../../shared/i18n.js'
import { smartFill } from './heal.js'
import { paper, rectangleBounds, selection } from './selection.js'
import { makePatch, retouched } from './patch.js'

function soften({ width, height, data }, radius) {
  function pass(src, dest, lines, width, step, offset) {
    for (let line = 0; line < lines; line++) {
      const row = line * offset
      for (let c = 0; c < 4; c++) {
        let sum = 0,
          count = 0
        for (let x = -radius; x < width; x++) {
          const add = row + (x + radius) * step
          const sub = row + (x - radius - 1) * step
          if (x + radius < width) {
            sum += src[add + c]
            count++
          }
          if (x - radius > 0) {
            sum -= src[sub + c]
            count--
          }
          if (x >= 0) dest[row + x * step + c] = sum / count
        }
      }
    }
  }
  // Filter premultiplied colours and weights together. Clear pixels
  // should not introduce dark outlines around a cut-out.
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 255) continue
    for (let c = 0; c < 3; c++) data[i + c] *= data[i + 3] / 255
  }
  const temp = new Uint8ClampedArray(data.length)
  for (let i = 0; i < 2; i++) {
    pass(data, temp, height, width, 4, width * 4)
    pass(temp, data, width, height, width * 4, 4)
  }
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3] || data[i + 3] === 255) continue
    for (let c = 0; c < 3; c++) data[i + c] *= 255 / data[i + 3]
  }
}
function mosaic({ width, height, data }, size) {
  for (let y = 0; y < height; y += size)
    for (let x = 0; x < width; x += size) {
      const bottom = Math.min(height, y + size),
        right = Math.min(width, x + size)
      const rgb = [0, 0, 0]
      let weight = 0
      for (let r = y; r < bottom; r++)
        for (let col = x; col < right; col++) {
          const i = (r * width + col) * 4
          const alpha = data[i + 3]
          weight += alpha
          rgb[0] += data[i] * alpha
          rgb[1] += data[i + 1] * alpha
          rgb[2] += data[i + 2] * alpha
        }
      if (!weight) continue
      const avg = rgb.map((v) => Math.round(v / weight))
      for (let r = y; r < bottom; r++) for (let col = x; col < right; col++) data.set(avg, (r * width + col) * 4)
    }
}

function processPixels({ pixels, mask, sx }, { effect, color, strength }, replaceMask) {
  const size = Math.max(2, Math.round(strength * sx))
  if (effect === 'heal' && !smartFill(pixels, mask)) {
    throw new Error(t('Laat wat zichtbare achtergrond over of kies een andere bewerking.'))
  }
  if (effect === 'blur') soften(pixels, size)
  if (effect === 'mosaic') mosaic(pixels, size)
  const rgb = color
    .slice(1)
    .match(/../g)
    .map((s) => parseInt(s, 16))
  const data = pixels.data
  let translucent = false
  for (let i = 0; i < mask.length; i++) {
    const j = i * 4
    if (!mask[i] || effect === 'erase') {
      data[j] = data[j + 1] = data[j + 2] = 0
    } else if (effect === 'color') data.set(rgb, j)
    if (effect === 'heal' && !replaceMask && mask[i] && data[j + 3] < 255) {
      translucent = true
      data[j + 3] *= mask[i] / 255
    } else data[j + 3] = mask[i]
  }
  return translucent
}

export function previewPatch(image, model, strokes, options, replaceMask = false) {
  // A cut-out keeps the original local mask, even on a 24 MP photo.
  // Complementing it on a downscaled full image would degrade the edge.
  const keep = options.effect === 'erase' && options.invert
  const work = selection(image, model, strokes, options.invert && !keep)
  const { pixels, crop, sx, sy, box } = work
  const rect = (!options.invert || keep) && rectangleBounds(strokes)
  if (keep && box.width === model.width && box.height === model.height && work.mask.every((value) => value === 255)) {
    throw new Error(t('De selectie is leeg. Selecteer een ander gebied.'))
  }
  if (rect) for (let i = 0; i < work.mask.length; i++) if (work.mask[i]) work.mask[i] = 255
  const translucent = processPixels(work, options, replaceMask)
  const ctx = paper(crop.width, crop.height)
  ctx.putImageData(pixels, -crop.x, -crop.y)
  // Always cover a full rectangle, even when the working resolution was
  // reduced. A promoted privacy mask must never acquire a translucent edge.
  const sealed = !!rect && options.effect === 'heal'
  let coverage
  if (sealed && replaceMask) {
    ctx.globalCompositeOperation = 'destination-over'
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, crop.width, crop.height)
  } else if (translucent && !sealed) {
    // Preserve the silhouette separately when the fill itself is translucent.
    // The selected pixels should be replaced, not visible through the fill.
    const clear = paper(crop.width, crop.height)
    pixels.data.fill(0)
    for (let i = 0; i < work.mask.length; i++) pixels.data[i * 4 + 3] = work.mask[i]
    clear.putImageData(pixels, -crop.x, -crop.y)
    coverage = clear.canvas
  }
  if (ctx.isContextLost?.()) throw new Error(t('Te weinig geheugen voor deze afbeelding.'))
  const bounds = rect || {
    x: box.x + crop.x / sx,
    y: box.y + crop.y / sy,
    width: crop.width / sx,
    height: crop.height / sy,
  }
  const patch = makePatch(ctx.canvas, bounds, keep ? 'keep' : options.effect, sealed, coverage)
  // Replacing a mask must cover the parts of earlier captions it hid, too.
  if (replaceMask) patch.coversCaptions = true
  const outline = { mask: work.mask, width: pixels.width, crop, keep }
  return { patch, model: retouched(model, patch, replaceMask), bounds, outline }
}
