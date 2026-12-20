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
  if (/\.graphml$/i.test(filename)) return readGraphml(decode(bytes))
  const result = readDrawio(decode(bytes))
  if (!/\.drawio$/i.test(filename)) result.converted = true
  return result
}
