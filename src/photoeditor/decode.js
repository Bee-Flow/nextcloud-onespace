// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'

export const maxBytes = 32 * 1024 * 1024
export const maxPixels = 24_000_000
export const maxSide = 8192
const maxChunks = 16384

function valid(condition) {
  if (!condition) throw new Error(t('Kies een geldige JPEG-, PNG- of WebP-afbeelding.'))
}
function still(condition) {
  if (!condition) throw new Error(t('Animaties worden niet ondersteund. Kies een stilstaande foto.'))
}
function size(width, height) {
  valid(width > 0 && height > 0)
  if (width > maxSide || height > maxSide || width * height > maxPixels) {
    throw new Error(t('Gebruik een foto van maximaal 24 megapixel en maximaal 8192 pixels per zijde.'))
  }
  return { width, height }
}
function name(data, offset) {
  return String.fromCharCode(
    data.getUint8(offset),
    data.getUint8(offset + 1),
    data.getUint8(offset + 2),
    data.getUint8(offset + 3),
  )
}

function png(data) {
  valid(data.getUint32(4) === 0x0d0a1a0a && data.getUint32(8) === 13 && name(data, 12) === 'IHDR')
  const bounds = size(data.getUint32(16), data.getUint32(20))
  let offset = 33
  let image = false
  for (let i = 0; i < maxChunks && offset + 12 <= data.byteLength; i++) {
    const length = data.getUint32(offset)
    const type = name(data, offset + 4)
    offset += length + 12
    valid(offset <= data.byteLength && type !== 'IHDR')
    still(!['acTL', 'fcTL', 'fdAT'].includes(type))
    if (type === 'IDAT') image = true
    if (type === 'IEND') {
      valid(image && !length && offset === data.byteLength)
      return bounds
    }
  }
  valid(false)
}

// Some browsers silently fill missing JPEG rows on truncated uploads. Follow
// scan boundaries through to an actual end marker, ignoring stuffed bytes,
// restart markers and embedded thumbnails in the metadata.
function scanEnd(bytes, offset) {
  for (let i = offset; i + 1 < bytes.length; i++) {
    if (bytes[i] !== 0xff) continue
    const marker = bytes[i + 1]
    if (marker === 0xff) continue // Marker fill, including before a restart.
    if (marker !== 0 && (marker < 0xd0 || marker > 0xd7)) return i
    i++
  }
  valid(false)
}

function jpeg(data) {
  const bytes = new Uint8Array(data.buffer)
  let offset = 2
  let bounds
  let scanned = false
  for (let i = 0; i < maxChunks && offset + 2 <= data.byteLength; i++) {
    valid(data.getUint8(offset++) === 0xff)
    while (offset < data.byteLength && data.getUint8(offset) === 0xff) offset++
    valid(offset < data.byteLength)
    const marker = data.getUint8(offset++)
    if (marker === 0xd9) {
      valid(scanned && bounds)
      return bounds
    }
    valid(offset + 2 <= data.byteLength && marker !== 0xd8)
    const length = data.getUint16(offset)
    valid(length >= 2 && offset + length <= data.byteLength)
    if (marker >= 0xc0 && marker <= 0xc3) {
      valid(!bounds && length >= 8)
      bounds = size(data.getUint16(offset + 5), data.getUint16(offset + 3))
      valid(length === 8 + 3 * data.getUint8(offset + 7) && length > 8)
    }
    if (marker === 0xda) {
      valid(bounds && length >= 8 && length === 6 + 2 * data.getUint8(offset + 2))
      const end = scanEnd(bytes, offset + length)
      valid(end > offset + length)
      scanned = true
      offset = end
    } else {
      offset += length
    }
  }
  valid(false)
}

function webpFrame(data, offset, length, type) {
  if (type === 'VP8L') {
    valid(length >= 5 && data.getUint8(offset) === 0x2f)
    const bits = data.getUint32(offset + 1, true)
    return size((bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1)
  }
  valid(length >= 10 && (data.getUint32(offset + 2) & 0xffffff) === 0x9d012a)
  return size(data.getUint16(offset + 6, true) & 0x3fff, data.getUint16(offset + 8, true) & 0x3fff)
}

function webp(data) {
  valid(name(data, 8) === 'WEBP' && data.getUint32(4, true) === data.byteLength - 8)
  let offset = 12
  let bounds, image
  for (let i = 0; i < maxChunks && offset + 8 <= data.byteLength; i++) {
    const type = name(data, offset)
    const length = data.getUint32(offset + 4, true)
    offset += 8
    valid(offset + length <= data.byteLength)
    still(type !== 'ANIM' && type !== 'ANMF')
    if (type === 'VP8X') {
      valid(length === 10 && !bounds && !image)
      still(!(data.getUint8(offset) & 2))
      const width = data.getUint32(offset + 4, true) & 0xffffff
      const height = data.getUint32(offset + 6, true) >>> 8
      bounds = size(width + 1, height + 1)
    }
    if (type === 'VP8 ' || type === 'VP8L') {
      valid(!image)
      image = webpFrame(data, offset, length, type)
    }
    offset += length + (length % 2)
  }
  valid(image && offset === data.byteLength)
  valid(!bounds || (image.width === bounds.width && image.height === bounds.height))
  return image
}

// Inspect the container before allocating a decoded bitmap. Ignore file names
// and untrusted MIME hints. Only recognised binary raster formats reach decode.
export function inspectPhoto(bytes) {
  if (bytes.byteLength > maxBytes) throw new Error(t('Kies een foto van maximaal 32 MiB.'))
  valid(bytes.byteLength >= 24)
  const data = new DataView(bytes)
  if (data.getUint32(0) === 0x89504e47) return { ...png(data), type: 'image/png' }
  if (data.getUint16(0) === 0xffd8) return { ...jpeg(data), type: 'image/jpeg' }
  valid(name(data, 0) === 'RIFF')
  return { ...webp(data), type: 'image/webp' }
}

export async function decodePhoto(source) {
  if (source.size > maxBytes) throw new Error(t('Kies een foto van maximaal 32 MiB.'))
  const bytes = await source.arrayBuffer()
  const { width, height, type } = inspectPhoto(bytes)
  let bitmap
  try {
    // Decode exactly the inspected bytes, including multipart blobs on Firefox.
    bitmap = await createImageBitmap(new Blob([bytes], { type }), { imageOrientation: 'from-image' })
  } catch {
    throw new Error(t('De browser kan deze afbeelding niet openen. Probeer een andere foto.'))
  }
  const straight = bitmap.width === width && bitmap.height === height
  const turned = bitmap.width === height && bitmap.height === width
  if (!straight && !turned) {
    bitmap.close()
    valid(false)
  }
  return bitmap
}
