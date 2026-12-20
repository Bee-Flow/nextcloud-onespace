// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../../shared/i18n.js'
import { compose, maskPixels } from '../geometry.js'

// A patch stores only the replacement pixels, never the selected original.
// The bitmap belongs to the local history entry. Neither JSON nor the
// assistant port can serialize it or manufacture a valid tile.
const canvases = new WeakMap()
const removals = new WeakMap()
let serial = 0

export function makePatch(canvas, bounds, effect, sealed, coverage) {
  const tile = Object.freeze({ id: ++serial, pixels: canvas.width * canvas.height * (coverage ? 2 : 1) })
  if (coverage) removals.set(tile, coverage)
  canvases.set(tile, canvas)
  return {
    kind: 'patch',
    tile,
    effect,
    sealed,
    matrix: [1, 0, 0, 1, bounds.x, bounds.y],
    width: bounds.width,
    height: bounds.height,
  }
}

export function checkedPatch(patch, history) {
  if (!canvases.has(patch.tile)) throw new Error(t('Ongeldige selectie.'))
  const used = new Set([patch.tile])
  for (const entry of history) for (const layer of entry.layers) if (layer.kind === 'patch') used.add(layer.tile)
  let pixels = 0
  for (const tile of used) pixels += tile.pixels
  if (pixels > 16_000_000) throw new Error(t('Bewaar een kopie en open deze opnieuw om meer gebieden te retoucheren.'))
  return patch
}

function sealedTransform(matrix, transform, layer) {
  // A filled rectangle replacing a black mask covers every touched preview
  // pixel too, including after a flip or a quarter turn.
  const [x, y, w, h] = maskPixels(transform, layer)
  const [a, b, c, d] = matrix
  return [
    (Math.sign(a) * w) / layer.width,
    (Math.sign(b) * h) / layer.width,
    (Math.sign(c) * w) / layer.height,
    (Math.sign(d) * h) / layer.height,
    a + c < 0 ? x + w : x,
    b + d < 0 ? y + h : y,
  ]
}

export function paintPatches(ctx, model, transform) {
  for (const layer of model.layers) {
    if (layer.kind !== 'patch') continue
    const picture = canvases.get(layer.tile)
    if (!picture) throw new Error(t('Ongeldige selectie.'))
    const matrix = compose(transform, layer.matrix)
    ctx.setTransform(...(layer.sealed ? sealedTransform(matrix, transform, layer) : matrix))
    if (layer.sealed) {
      if (layer.coversCaptions) {
        ctx.fillStyle = '#000'
        ctx.fillRect(0, 0, layer.width, layer.height)
      } else ctx.clearRect(0, 0, layer.width, layer.height)
    }
    const coverage = removals.get(layer.tile)
    if (coverage) {
      // Interpolate premultiplied colours and alpha by exactly the stroke
      // coverage, including antialiased edge pixels.
      ctx.globalCompositeOperation = 'destination-out'
      ctx.drawImage(coverage, 0, 0, layer.width, layer.height)
      ctx.globalCompositeOperation = 'lighter'
    }
    if (layer.effect === 'erase') ctx.globalCompositeOperation = 'destination-out'
    if (layer.effect === 'keep') ctx.globalCompositeOperation = 'destination-in'
    // Keep the alpha of existing cut-outs, including antialiased edges.
    if (layer.effect === 'blur' || layer.effect === 'mosaic') ctx.globalCompositeOperation = 'source-atop'
    ctx.drawImage(picture, 0, 0, layer.width, layer.height)
    ctx.globalCompositeOperation = 'source-over'
  }
}

export function hasPatches(model) {
  return model.layers.some((layer) => layer.kind === 'patch')
}

export function retouched(model, patch, replaceMask) {
  const layers = replaceMask ? model.layers.slice(0, -1) : model.layers
  if (replaceMask && (model.layers.at(-1)?.kind !== 'mask' || !patch.sealed)) throw new Error(t('Ongeldige selectie.'))
  return { ...model, layers: [...layers, patch] }
}
