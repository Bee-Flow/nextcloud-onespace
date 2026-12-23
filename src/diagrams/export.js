// SPDX-License-Identifier: AGPL-3.0-or-later
import { h, render } from 'vue'
import { t } from '../shared/i18n.js'
import DiagramScene from './DiagramScene.vue'
import { brandCredit } from './brands.js'
import { glyphs, glyphSvg, hasBrand } from './icons.js'
import { graphml } from './graphml.js'
import { mediaKey, visioBytes } from './visioExport.js'
import { drawio } from './write.js'

export function xmlBlob(pages) {
  return new Blob([drawio(pages)], { type: 'application/xml;charset=utf-8' })
}

// Render from validated model data. Never copy imported SVG, HTML, external
// resources, selection overlays or event handlers into a downloaded file.
export function svgBlob(page, editable = true, scale = 1) {
  const host = document.createElement('div')
  const { width, height } = page
  const artwork = h(
    'svg',
    {
      width: Math.round(width * scale),
      height: Math.round(height * scale),
      viewBox: `0 0 ${width} ${height}`,
      role: 'img',
      content: editable ? drawio([page]) : null,
    },
    [
      h('title', page.name),
      hasBrand(page) ? h('metadata', brandCredit) : null,
      h('rect', { width, height, fill: '#fff' }),
      h(DiagramScene, { page }),
    ],
  )
  render(artwork, host)
  const xml = new XMLSerializer().serializeToString(host.firstElementChild)
  render(null, host)
  return new Blob([xml], { type: 'image/svg+xml' })
}

// Keep attribution inside image-only exports, immediately after the canvas
// PNG's fixed-size signature and IHDR. tEXt uses Latin-1 and our credit is ASCII.
function includeCredit(image) {
  const body = new TextEncoder().encode('tEXtCopyright\0' + brandCredit)
  const chunk = new Uint8Array(body.length + 8)
  const view = new DataView(chunk.buffer)
  view.setUint32(0, body.length - 4)
  chunk.set(body, 4)
  let crc = -1
  for (const byte of body) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
  }
  view.setUint32(body.length + 4, ~crc)
  return new Blob([image.slice(0, 33), chunk, image.slice(33)], { type: 'image/png' })
}

async function rasterize(svg, width, height, credit) {
  const url = URL.createObjectURL(svg)
  try {
    const source = new Image()
    await new Promise((resolve, reject) => {
      source.onload = resolve
      source.onerror = reject
      source.src = url
    })
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(width)
    canvas.height = Math.round(height)
    canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (!blob) throw Error(t('De afbeelding kan niet worden geëxporteerd.'))
    return credit ? includeCredit(blob) : blob
  } finally {
    URL.revokeObjectURL(url)
  }
}

function pngBlob(page) {
  const scale = Math.min(2, 4096 / page.width, 4096 / page.height)
  return rasterize(svgBlob(page, false, scale), page.width * scale, page.height * scale, hasBrand(page))
}

export async function visioBlob(pages) {
  const icons = new Map()
  for (const page of pages) {
    for (const item of page.shapes) {
      if (!glyphs.has(item.icon)) continue
      const key = mediaKey(item)
      if (icons.has(key)) continue
      const svg = new Blob([glyphSvg(item.icon, item.type !== 'system', 144)], { type: 'image/svg+xml' })
      const png = await rasterize(svg, 144, 144, glyphs.get(item.icon).brand)
      icons.set(key, new Uint8Array(await png.arrayBuffer()))
    }
  }
  return new Blob([visioBytes(pages, icons)], { type: 'application/vnd.ms-visio.drawing' })
}

export async function download(editor, filename, format) {
  const page = editor.page
  const name = filename.replace(/\.(?:drawio(?:\.svg)?|xml|vsdx|graphml)$/i, '').replace(/[/\\]/g, '-') || 'Diagram'
  const extension = format === 'svg' ? 'drawio.svg' : format
  const formats = {
    drawio: () => xmlBlob(editor.pages),
    vsdx: () => visioBlob(editor.pages),
    graphml: () => new Blob([graphml(page)], { type: 'application/graphml+xml;charset=utf-8' }),
    svg: () => svgBlob(page),
    png: () => pngBlob(page),
  }
  const blob = await formats[format]()
  const anchor = document.createElement('a')
  anchor.download = name + '.' + extension
  anchor.href = URL.createObjectURL(blob)
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(anchor.href), 30000)
}
