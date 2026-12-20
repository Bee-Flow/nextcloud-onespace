// SPDX-License-Identifier: AGPL-3.0-or-later
// An original local illustration for trying the controls without opening a photo.
function gradient(ctx, y1, y2, colors) {
  const fill = ctx.createLinearGradient(0, y1, 0, y2)
  colors.forEach((color, index) => fill.addColorStop(index / (colors.length - 1), color))
  return fill
}

function shape(ctx, color, points) {
  ctx.fillStyle = color
  ctx.beginPath()
  for (const [x, y] of points) ctx.lineTo(x, y)
  ctx.closePath()
  ctx.fill()
}

function ridge(ctx, random, points, base, color, noise) {
  const line = []
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1]
    const [x1, y1] = points[i]
    for (let x = x0; x < x1; x += 4) {
      const y = y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)
      line.push([x, y + (Math.sin(x * 0.038) + Math.sin(x * 0.16) * 0.45 + random()) * noise])
    }
  }
  shape(ctx, color, [[0, base], ...line, [1800, base]])
}

function pine(ctx, random, x, y, h, color) {
  ctx.fillStyle = color
  ctx.fillRect(x - h * 0.014, y - h, h * 0.028, h)
  for (let i = 1; i < 13; i++) {
    const spread = (0.035 + 0.012 * i) * h
    const base = y - h + i * h * 0.064
    shape(ctx, color, [
      [x, base - h * 0.08],
      [x + spread * (0.7 + random() * 0.46), base + h * 0.09],
      [x, base + h * 0.014],
      [x - spread * (0.7 + random() * 0.46), base + h * 0.1],
    ])
  }
}

function mountains(ctx, random) {
  const a = [
    [0, 454],
    [270, 361],
    [414, 396],
    [509, 329],
    [782, 435],
    [1020, 345],
    [1118, 455],
    [1243, 425],
    [1340, 468],
    [1572, 338],
    [1800, 406],
  ]
  const b = [
    [0, 344],
    [280, 266],
    [453, 435],
    [540, 404],
    [834, 541],
    [957, 496],
    [1060, 548],
    [1400, 438],
    [1530, 365],
    [1622, 395],
    [1800, 247],
  ]
  const c = [
    [0, 454],
    [292, 542],
    [474, 499],
    [575, 521],
    [857, 620],
    [1122, 554],
    [1333, 522],
    [1500, 462],
    [1800, 480],
  ]
  ridge(ctx, random, a, 705, gradient(ctx, 350, 667, ['#ce7778', '#ffc398']), 3)
  ridge(ctx, random, b, 705, gradient(ctx, 277, 660, ['#835c76', '#da9195']), 3.5)
  shape(ctx, '#efa68c', [
    [280, 268],
    [325, 340],
    [308, 336],
    [363, 404],
    [340, 364],
    [399, 403],
  ])
  shape(ctx, '#c88282', [
    [1799, 242],
    [1619, 399],
    [1658, 390],
    [1614, 440],
    [1740, 339],
  ])
  ridge(ctx, random, c, 705, gradient(ctx, 420, 667, ['#4a4b70', '#987687']), 2.4)
  const near = [
    [0, 390],
    [155, 459],
    [212, 470],
    [380, 564],
    [626, 627],
    [847, 677],
    [932, 680],
    [1150, 651],
    [1310, 643],
    [1510, 580],
    [1800, 507],
  ]
  ridge(ctx, random, near, 705, gradient(ctx, 445, 700, ['#1a3954', '#524968']), 3)
  for (let x = 0; x < 1800; x += 3) {
    const y = 692 - 76 * Math.pow(Math.abs(x - 890) / 890, 1.56)
    pine(ctx, random, x, y, 5 + (random() * 44 * Math.abs(x - 890)) / 890, '#283851')
    ctx.fillRect(x, y - 1, 4, 706 - y)
  }
}

function lake(ctx, random) {
  ctx.fillStyle = gradient(ctx, 700, 1200, ['#f9b294', '#cc8385', '#796883', '#384466'])
  ctx.fillRect(0, 700, 1800, 500)
  for (let i = 0; i < 5600; i++) {
    const x = random() * 1800
    const dy = random() * 500
    const size = Math.pow(dy / 500, 0.92)
    const glint = Math.abs(x - 1180) < 40 + random() * (105 + dy * 0.35)
    ctx.fillStyle = glint ? '#ffe9b680' : random() > 0.5 ? '#69476733' : '#ffc09744'
    ctx.fillRect(x, 700 + dy, (8 + random() * 84) * (0.25 + size), 0.6 + size * 2)
  }
  for (const [x, w] of [
    [0, 770],
    [1316, 484],
  ]) {
    for (let i = 0; i < 520; i++) {
      const width = w * random()
      const y = 700 + random() * 170 * (1 - width / w)
      ctx.fillStyle = '#2838512b'
      ctx.fillRect(x ? 1800 - width : 0, y, width, random() * 2)
    }
  }
}

function boat(ctx) {
  ctx.fillStyle = '#392d47'
  ctx.fillRect(1058, 724, 3, 118)
  shape(ctx, '#ffecbf', [
    [1055, 733],
    [1055, 827],
    [994, 827],
  ])
  shape(ctx, '#f9b68a', [
    [1065, 755],
    [1065, 827],
    [1106, 827],
  ])
  shape(ctx, '#302d46', [
    [988, 835],
    [1120, 835],
    [1095, 850],
    [1004, 850],
  ])
  shape(ctx, '#4e355660', [
    [998, 855],
    [1109, 855],
    [1089, 860],
    [1021, 862],
  ])
  shape(ctx, '#ffddac55', [
    [1005, 866],
    [1056, 867],
    [1053, 951],
  ])
}

function foreground(ctx, random) {
  const color = '#10283e'
  shape(ctx, color, [
    [0, 706],
    [86, 763],
    [243, 842],
    [530, 1000],
    [689, 1199],
    [0, 1200],
  ])
  for (let i = 0; i < 155; i++) {
    const x = random() * 695
    const y = 741 + x * 0.68
    pine(ctx, random, x, y, (60 + random() * 206) * (1.04 - x / 1055), color)
  }
  shape(ctx, '#0c2135', [
    [1228, 1200],
    [1410, 1123],
    [1570, 1054],
    [1800, 934],
    [1800, 1200],
  ])
  for (let i = 0; i < 78; i++) {
    const x = 1275 + random() * 540
    const y = 1210 - (x - 1275) * 0.46
    pine(ctx, random, x, y, (85 + random() * 240) * ((x - 1275) / 490), '#0c2135')
  }
}

export function samplePhoto() {
  const canvas = document.createElement('canvas')
  canvas.width = 1800
  canvas.height = 1200
  const ctx = canvas.getContext('2d')
  let seed = 9034
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  ctx.fillStyle = gradient(ctx, 0, 656, ['#55587c', '#c07689', '#ffac85', '#ffdb95'])
  ctx.fillRect(0, 0, 1800, 700)
  const halo = ctx.createRadialGradient(1180, 338, 82, 1180, 338, 500)
  halo.addColorStop(0, '#ffca82cd')
  halo.addColorStop(1, '#ffbb7200')
  ctx.fillStyle = halo
  ctx.fillRect(0, 0, 1800, 700)
  ctx.fillStyle = '#fff3c4'
  ctx.beginPath()
  ctx.arc(1180, 338, 93, 0, 2 * Math.PI)
  ctx.fill()
  mountains(ctx, random)
  lake(ctx, random)
  boat(ctx)
  foreground(ctx, random)
  const grain = ctx.getImageData(0, 0, canvas.width, canvas.height)
  for (let i = 0; i < grain.data.length; i += 4) {
    const noise = (random() - 0.5) * 8
    for (let c = 0; c < 3; c++) grain.data[i + c] += noise
  }
  ctx.putImageData(grain, 0, 0)
  return canvas
}
