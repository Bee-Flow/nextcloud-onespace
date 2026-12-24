// SPDX-License-Identifier: AGPL-3.0-or-later
import { LIMITS, createPage } from './model.js'
import { decode, invalid, tooLarge } from './xml.js'
import { readDrawio } from './drawio.js'
import { readGraphml } from './graphml.js'
import { readVisio } from './visio.js'

export async function readDiagram(blob, filename) {
  if (!blob) return { pages: [createPage()], converted: false }
  if (blob.size > LIMITS.source) tooLarge()
  const bytes = new Uint8Array(await blob.arrayBuffer())
  if (/\.vsdx$/i.test(filename) || (bytes[0] === 80 && bytes[1] === 75)) return readVisio(bytes)
  if (bytes.length === 0) invalid()
  if (/\.graphml$/i.test(filename)) {
    const result = readGraphml(decode(bytes))
    // TextDecoder removes a UTF-8 BOM. Native saves must match the original bytes.
    if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) result.converted = true
    return result
  }
  return readDrawio(decode(bytes))
}
