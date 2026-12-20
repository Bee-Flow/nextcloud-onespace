// SPDX-License-Identifier: AGPL-3.0-or-later
import { h, render } from 'vue'
import { t } from '../shared/i18n.js'
import BoardItem from './BoardItem.vue'
import { bounds, drawOrder } from './geometry.js'
import { check } from './model.js'

export function picture(items) {
  check(items.length > 0)
  const { x, y, w, h: height } = bounds(items, 44)
  const scale = Math.min(2, 4096 / Math.max(w, height))
  const width = Math.max(1, Math.ceil(w * scale))
  const pixels = Math.max(1, Math.ceil(height * scale))
  const container = document.createElement('div')
  const viewBox = [x, y, w, height].join(' ')
  const parts = items.toSorted(drawOrder).map((item) => h(BoardItem, { item, exporting: true }))
  const paper = h('rect', { x, y, width: w, height, fill: '#f8fafc' })
  render(h('svg', { viewBox, width, height: pixels }, [paper, ...parts]), container)
  // Serialize only our own SVG nodes. Vue inserts every label as a text node.
  const svg = new XMLSerializer().serializeToString(container.firstElementChild)
  render(null, container)
  // Plain text may contain formatting controls which XML 1.0 cannot encode.
  const xml = svg.replace(/(?![\t\n\r])(?:\p{Cc}|\ufffe|\uffff)/gu, '�')
  return new Blob([xml], { type: 'image/svg+xml;charset=utf-8' })
}

async function raster(svg) {
  const url = URL.createObjectURL(svg)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    canvas.getContext('2d').drawImage(image, 0, 0)
    return await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
  } finally {
    URL.revokeObjectURL(url)
  }
}

export async function download(items, filename, format) {
  const svg = picture(items)
  const image = format === 'png' ? await raster(svg) : svg
  if (!image) throw Error(t('Exporteren mislukt. Probeer een kleinere selectie.'))
  saveBlob(image, (filename || 'Whiteboard').replace(/\.osboard$/i, '') + '.' + format)
}

export function saveBlob(blob, filename) {
  const link = document.createElement('a')
  link.download = filename
  link.href = URL.createObjectURL(blob)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
