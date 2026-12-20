// SPDX-License-Identifier: AGPL-3.0-or-later
// Geometry is expressed in page units so resizing never stretches a stroke or font.
export function paths(type, w, h) {
  const x = w / 2
  const y = h / 2
  const a = Math.min(w * 0.14, h * 0.33)
  const b = Math.min(h * 0.14, w * 0.24)
  const rect = `M0 0 H${w} V${h} H0Z`
  switch (type) {
    case 'process':
    case 'system':
    case 'zone':
    case 'heading': {
      const r = Math.min(type === 'zone' ? 19 : 13, w / 4, h / 4)
      return [
        `M${r} 0H${w - r}Q${w} 0 ${w} ${r}V${h - r}Q${w} ${h} ${w - r} ${h}H${r}Q0 ${h} 0 ${h - r}V${r}Q0 0 ${r} 0Z`,
      ]
    }
    case 'terminator': {
      const r = Math.min(x, y)
      return [
        `M${r} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}H${r}A${r} ${r} 0 0 1 0 ${h - r}V${r}A${r} ${r} 0 0 1 ${r} 0Z`,
      ]
    }
    case 'ellipse':
      return [`M0 ${y}a${x} ${y} 0 1 0 ${w} 0a${x} ${y} 0 1 0 -${w} 0Z`]
    case 'decision':
      return [`M${x} 0L${w} ${y} ${x} ${h} 0 ${y}Z`]
    case 'document':
      return [`M0 0H${w}V${h - b}C${w * 0.65} ${h - 3 * b} ${w * 0.35} ${h + b} 0 ${h - b}Z`]
    case 'data':
      return [`M${a} 0H${w}L${w - a} ${h}H0Z`]
    case 'database':
      return [
        `M0 ${b}A${x} ${b} 0 0 1 ${w} ${b}V${h - b}A${x} ${b} 0 0 1 0 ${h - b}Z`,
        `M0 ${b}A${x} ${b} 0 0 0 ${w} ${b}`,
      ]
    case 'preparation':
      return [`M${a} 0H${w - a}L${w} ${y} ${w - a} ${h}H${a}L0 ${y}Z`]
    case 'subprocess':
      return [rect, `M${a * 0.66} 0V${h}M${w - a * 0.66} 0V${h}`]
    case 'delay': {
      const r = Math.min(w * 0.5, y)
      return [`M0 0H${w - r}A${r} ${y} 0 0 1 ${w - r} ${h}H0Z`]
    }
    case 'cloud':
      return [cloud(w, h)]
    case 'server':
      return [
        rect,
        `M0 ${h * 0.24}H${w}M0 ${h * 0.76}H${w} M${a * 0.5} ${h * 0.12}h${a * 0.4}m${a * 0.3} 0h${a * 0.4} M${a * 0.5} ${h * 0.88}h${a * 0.4}m${a * 0.3} 0h${a * 0.4}`,
      ]
    case 'screen':
      return [
        `M0 0H${w}V${h * 0.78}H0Z M${w * 0.44} ${h * 0.78}V${h}H${w * 0.56}V${h * 0.78}Z`,
        `M${w * 0.22} ${h}H${w * 0.78}`,
      ]
    case 'actor': {
      const r = Math.min(w * 0.15, h * 0.13)
      return [
        `M${x - r} ${r}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`,
        `M${x} ${r * 2}V${y}L${w * 0.26} ${h * 0.72}M${x} ${y}L${w * 0.74} ${h * 0.72}M${w * 0.18} ${h * 0.34}H${w * 0.82}`,
      ]
    }
    case 'note':
      return [`M0 0H${w - a}L${w} ${a}V${h}H0Z`, `M${w - a} 0V${a}H${w}`]
    case 'lane':
      return [rect, `M0 ${Math.min(32, h / 2)}H${w}`]
    default:
      return [rect]
  }
}

function cloud(w, h) {
  const pair = (x, y) => w * x + ' ' + h * y
  return `M${pair(0.24, 0.92)} C${pair(-0.06, 0.96)} ${pair(-0.07, 0.42)} ${pair(0.14, 0.36)}
    C${pair(0.11, 0.12)} ${pair(0.34, 0.02)} ${pair(0.43, 0.14)}
    C${pair(0.56, -0.1)} ${pair(0.8, 0.02)} ${pair(0.8, 0.29)}
    C${pair(1.09, 0.29)} ${pair(1.04, 0.89)} ${pair(0.82, 0.86)}
    C${pair(0.76, 1.05)} ${pair(0.58, 1.01)} ${pair(0.51, 0.91)}
    C${pair(0.46, 1.01)} ${pair(0.32, 1.04)} ${pair(0.24, 0.92)}Z`
}

export function textBox({ type, w, h }) {
  const fraction = {
    decision: [0.62, 0.52, 0.5],
    document: [0.9, 0.74, 0.43],
    data: [0.76, 0.88, 0.5],
    preparation: [0.74, 0.88, 0.5],
    database: [0.88, 0.52, 0.57],
    cloud: [0.74, 0.53, 0.55],
    screen: [0.88, 0.72, 0.39],
    actor: [0.99, 0.24, 0.87],
    server: [0.88, 0.48, 0.5],
    subprocess: [0.74, 0.88, 0.5],
    ellipse: [0.8, 0.65, 0.5],
    note: [0.86, 0.7, 0.54],
  }
  if (type === 'lane') {
    const height = Math.min(h / 2, 32)
    return { x: w / 2, y: height / 2, w: w - 12, h: height }
  }
  const [width, height, y] = fraction[type] || [0.9, 0.86, 0.5]
  return { x: w / 2, y: h * y, w: w * width, h: h * height }
}
