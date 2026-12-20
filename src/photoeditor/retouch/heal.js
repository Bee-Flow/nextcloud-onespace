// SPDX-License-Identifier: AGPL-3.0-or-later
// Estimate a smooth background first. An affine ramp reproduces a gradient
// even when the selection reaches an image edge, where there are no pixels
// on one side. Refine the estimate with the local boundary residual below.
function plane(samples, weights) {
  let total = 0,
    x = 0,
    y = 0,
    xx = 0,
    xy = 0,
    yy = 0
  const rhs = Array.from({ length: 4 }, () => [0, 0, 0])
  for (let i = 0; i < samples.length; i++) {
    const [u, v, ...rgba] = samples[i]
    const w = weights[i]
    total += w
    x += w * u
    y += w * v
    xx += w * u * u
    yy += w * v * v
    xy += w * u * v
    for (let c = 0; c < 4; c++) {
      const m = rgba[c] * w
      rhs[c][0] += m
      rhs[c][1] += m * u
      rhs[c][2] += m * v
    }
  }
  x /= total
  y /= total
  xx -= x * x * total - 1e-6
  yy -= y * y * total - 1e-6
  xy -= x * y * total
  const det = xx * yy - xy * xy
  return rhs.map(([sum, a, b]) => {
    const dx = ((a - sum * x) * yy - (b - sum * y) * xy) / det
    const dy = ((b - sum * y) * xx - (a - sum * x) * xy) / det
    return [sum / total - dx * x - dy * y, dx, dy]
  })
}
const predict = ([base, dx, dy], x, y) => base + x * dx + y * dy
function difference(colors, u, v, data, index) {
  let error = 0
  for (let c = 0; c < 4; c++) {
    const diff = Math.abs(data[index + c] - predict(colors[c], u, v))
    error = Math.max(error, diff)
  }
  return error
}

// Robust reweighting keeps a neighbouring title or a bright logo out of
// an otherwise plain fill. Only unselected, visible pixels enter the fit.
function background({ data, width, height }, mask) {
  const samples = []
  const stride = Math.max(1, Math.floor(Math.sqrt((width * height) / 3200)))
  function sample(step) {
    // A fixed stride can hit the same shade in every repeat of a fabric
    // or a checkerboard. Jitter inside each cell with a reproducible seed.
    let seed = 123457
    const next = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    }
    for (let row = 0; row < height; row += step)
      for (let col = 0; col < width; col += step) {
        const x = col + Math.floor(next() * Math.min(step, width - col))
        const y = row + Math.floor(next() * Math.min(step, height - row))
        const i = y * width + x,
          p = i * 4
        if (!mask[i] && data[p + 3] > 16)
          samples.push([x / width, y / height, data[p], data[p + 1], data[p + 2], data[p + 3]])
      }
  }
  sample(stride)
  // A thin or repeating boundary may fall between samples. Spread the
  // fallback across all eligible pixels without allocating an array per pixel.
  if (samples.length < 16 && stride > 1) {
    samples.length = 0
    let visible = 0
    for (let i = 0; i < mask.length; i++) if (!mask[i] && data[i * 4 + 3] > 16) visible++
    const every = Math.max(1, Math.ceil(visible / 3200))
    let count = 0
    for (let i = 0; i < mask.length; i++) {
      const p = i * 4
      if (mask[i] || data[p + 3] <= 16 || count++ % every) continue
      samples.push([
        (i % width) / width,
        Math.floor(i / width) / height,
        data[p],
        data[p + 1],
        data[p + 2],
        data[p + 3],
      ])
    }
  }
  if (!samples.length) return null
  const weights = new Float32Array(samples.length).fill(1)
  let colors
  let median
  for (let run = 0; run < 5; run++) {
    colors = plane(samples, weights)
    const errors = samples.map((p) => difference(colors, p[0], p[1], p, 2))
    median = errors.slice().sort((a, b) => a - b)[errors.length >> 1]
    const scale = Math.max(2, 2 * median)
    for (let i = 0; i < weights.length; i++) weights[i] = 1 / (1 + (errors[i] / scale) ** 2)
  }
  return { colors, smooth: median < 9, limit: Math.max(7, median * 4) }
}

function field(width, height) {
  const size = width * height
  return {
    width,
    height,
    channels: Array.from({ length: 4 }, () => new Float32Array(size)),
    weight: new Float32Array(size),
  }
}

function boundary({ width, height, data }, mask, { colors, smooth, limit }) {
  const scale = Math.min(1, 320 / Math.max(width, height))
  const grid = field(Math.ceil(width * scale), Math.ceil(height * scale))
  for (let y = 0; y < height; y++) {
    const row = Math.floor((y * grid.height) / height) * grid.width
    for (let x = 0; x < width; x++) {
      const i = y * width + x
      if (mask[i] || data[i * 4 + 3] < 16) continue
      const u = x / width,
        v = y / height
      if (smooth && difference(colors, u, v, data, i * 4) > limit) continue
      const j = row + Math.floor((x * grid.width) / width)
      grid.weight[j]++
      for (let c = 0; c < 4; c++) grid.channels[c][j] += data[i * 4 + c] - predict(colors[c], u, v)
    }
  }
  return grid
}

function shrink({ width, height, channels, weight }) {
  const grid = field(Math.ceil(width / 2), Math.ceil(height / 2))
  for (let i = 0; i < weight.length; i++) {
    if (!weight[i]) continue
    const j = (Math.floor(i / width) >> 1) * grid.width + ((i % width) >> 1)
    grid.weight[j] += weight[i]
    for (let c = 0; c < 4; c++) grid.channels[c][j] += channels[c][i]
  }
  return grid
}

// Coarse-to-fine harmonic interpolation. Keep observed cells fixed at every
// resolution. A mirrored boundary prevents a black edge along the image rim.
function relax(channel, { width, weight }, coarse) {
  for (let i = 0; i < weight.length; i++) {
    if (weight[i]) channel[i] /= weight[i]
    else if (coarse) channel[i] = coarse[(Math.floor(i / width) >> 1) * Math.ceil(width / 2) + ((i % width) >> 1)]
  }
  for (let step = 0; step < 9; step++) {
    for (let i = 0; i < weight.length; i++) {
      if (weight[i]) continue
      const x = i % width
      const left = x === 0 ? i : i - 1,
        right = x === width - 1 ? i : i + 1
      const up = i < width ? i : i - width,
        down = i + width >= weight.length ? i : i + width
      channel[i] = (channel[left] + channel[right] + channel[up] + channel[down]) * 0.25
    }
  }
}
function interpolate(grid) {
  const coarse = grid.weight.length > 1 ? interpolate(shrink(grid)) : null
  grid.channels.forEach((v, c) => relax(v, grid, coarse?.channels[c]))
  return grid
}
function coordinate(value, size, target) {
  const q = Math.min(target - 1, Math.max(0, ((value + 0.5) * target) / size - 0.5))
  return [Math.floor(q), Math.ceil(q), q - Math.floor(q)]
}
function blend(a, b, t) {
  return a + (b - a) * t
}
function replace(image, mask, { width: w, height: h, channels }, colors) {
  const { width, height, data } = image
  const cols = Array.from({ length: width }, (_, x) => coordinate(x, width, w))
  for (let y = 0; y < height; y++) {
    const [top, bottom, v] = coordinate(y, height, h)
    for (let x = 0; x < width; x++) {
      const i = y * width + x
      if (!mask[i]) continue
      const [left, right, u] = cols[x]
      for (let c = 0; c < 4; c++) {
        const values = channels[c]
        const a = blend(values[top * w + left], values[top * w + right], u)
        const b = blend(values[bottom * w + left], values[bottom * w + right], u)
        data[i * 4 + c] = predict(colors[c], x / width, y / height) + blend(a, b, v)
      }
    }
  }
}

export function smartFill(image, mask) {
  const fit = background(image, mask)
  if (!fit) return false
  const grid = interpolate(boundary(image, mask, fit))
  replace(image, mask, grid, fit.colors)
  return true
}
