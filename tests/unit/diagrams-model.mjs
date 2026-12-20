// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { stencils, styles } from '../../src/diagrams/catalog.js'
import { arrange, bounds, handles, move, resize } from '../../src/diagrams/geometry.js'
import {
  LIMITS,
  checkLimits,
  copyItems,
  createPage,
  makeConnector,
  makeShape,
  pasteItems,
  place,
  removeItems,
} from '../../src/diagrams/model.js'
import { route } from '../../src/diagrams/routing.js'
import { paths, textBox } from '../../src/diagrams/symbols.js'
import { fromTemplate } from '../../src/diagrams/templates.js'

test('all templates are internally connected, in bounds and use editable stencils', () => {
  assert.equal(styles.length, 6)
  for (const style of styles) {
    const page = fromTemplate(createPage(), style.id)
    const nodes = new Map(page.shapes.map((item) => [item.id, item]))
    assert.equal(nodes.size, page.shapes.length)
    assert.ok(nodes.size >= 5)
    assert.ok(page.connectors.length >= 4)
    for (const shape of page.shapes) {
      assert.ok(shape.x >= 0 && shape.y >= 0)
      assert.ok(shape.x + shape.w <= page.width && shape.y + shape.h <= page.height)
    }
    for (const connector of page.connectors) {
      assert.ok(nodes.has(connector.from) && nodes.has(connector.to))
      assert.doesNotMatch(JSON.stringify(route(connector, nodes)), /NaN|Infinity|undefined/)
    }
    assert.throws(() => fromTemplate(page, style.id))
  }
  assert.throws(() => fromTemplate(createPage(), 'constructor'))
})

test('all symbol path definitions remain finite at their minimum size', () => {
  for (const { type } of stencils) {
    for (const [w, h] of [
      [24, 24],
      [24, 500],
      [500, 24],
      [500, 500],
    ]) {
      const drawing = paths(type, w, h)
      assert.ok(drawing.length)
      assert.doesNotMatch(drawing.join(''), /NaN|undefined|Infinity/)
      const box = textBox({ type, w, h })
      assert.ok(box.w > 0 && box.h > 0 && box.x <= w && box.y <= h)
    }
  }
})

test('grid snapping, group motion, every resize handle and align/distribute respect page bounds', () => {
  const page = fromTemplate(createPage(), 'flowchart')
  const ids = new Set(['a', 'b', 'c'])
  const start = page.shapes.slice(1, 4)
  const moved = move(page, ids, { x: 16, y: 42 }, true)
  const first = moved.page.shapes[1]
  assert.equal(moved.guides.x, 452)
  assert.equal(first.x + bounds(start).w / 2, moved.guides.x)
  assert.equal(bounds(moved.page.shapes.slice(1, 4)).y % 10, 0)
  const limited = move(page, ids, { x: -5000, y: 5000 }, false)
  const box = bounds(limited.page.shapes.slice(1, 4))
  assert.equal(box.x, 0)
  assert.equal(box.y + box.h, page.height)
  assert.equal(box.w, bounds(start).w)
  for (const direction of handles) {
    for (const at of [-5000, 5000]) {
      const item = resize(first, direction, { x: at, y: at }, page, false)
      assert.ok(item.x >= 0 && item.y >= 0 && item.w >= 24 && item.h >= 24)
      assert.ok(item.x + item.w <= page.width && item.y + item.h <= page.height)
    }
  }
  const aligned = arrange(page, ids, 'right')
  assert.equal(new Set(aligned.shapes.slice(1, 4).map((s) => s.x + s.w)).size, 1)
  const [a, b, c] = arrange(page, ids, 'horizontal').shapes.slice(1, 4)
  assert.ok(Math.abs(b.x - a.x - a.w - (c.x - b.x - b.w)) <= 1)
  assert.equal(arrange(page, ids, 'front').shapes.at(-1).id, 'c')
  assert.equal(arrange(page, ids, 'back').shapes[0].id, 'a')
})

test('copy and paste duplicate only internal connectors and deleting a node removes its edges', () => {
  const page = fromTemplate(createPage(), 'flowchart')
  const copy = copyItems(page, ['a', 'b', 'link0', 'link1'])
  assert.equal(copy.connectors.length, 1)
  const { page: next, selection } = pasteItems(page, copy)
  assert.equal(next.shapes.length, page.shapes.length + 2)
  assert.equal(next.connectors.length, page.connectors.length + 1)
  const link = next.connectors.at(-1)
  assert.deepEqual([link.from, link.to], selection)
  const restored = removeItems(next, selection)
  assert.deepEqual(restored, page)
})

test('pasting on a smaller page keeps relative positions, spacing and off-center waypoints', () => {
  const page = createPage()
  page.shapes = [
    makeShape('a', 'process', { x: 550, y: 430, w: 160, h: 80 }),
    makeShape('b', 'process', { x: 1040, y: 720, w: 160, h: 80 }),
  ]
  page.connectors = [makeConnector('ab', 'a', 'b', { bendX: 450, bendY: 400 })]
  const small = { ...createPage(), width: 200, height: 200 }
  const { page: pasted } = pasteItems(small, copyItems(page, ['a', 'b']))
  assert.equal(pasted.width, 750)
  assert.equal(pasted.height, 400)
  assert.equal(pasted.shapes[1].x - pasted.shapes[0].x, 490)
  assert.equal(pasted.shapes[1].y - pasted.shapes[0].y, 290)
  assert.equal(pasted.connectors[0].bendX, pasted.shapes[0].x - 100)
  assert.equal(pasted.connectors[0].bendY, pasted.shapes[0].y - 30)
  assert.equal(small.width, 200)
})

test('routes follow moved endpoints and never emit invalid numbers for overlapping shapes', () => {
  const a = makeShape('a', 'decision', { x: 0, y: 0, w: 100, h: 100 })
  const b = makeShape('b', 'ellipse', { x: 300, y: 0, w: 100, h: 100 })
  const nodes = new Map([
    ['a', a],
    ['b', b],
  ])
  const link = makeConnector('ab', 'a', 'b', { route: 'straight', arrows: 'both' })
  const result = route(link, nodes)
  assert.equal(result.path, 'M100 50L300 50')
  assert.equal(result.arrows.split('M').length, 3)
  assert.deepEqual(result.label, { x: 200, y: 50 })
  nodes.set('b', { ...b, x: 0 })
  assert.doesNotMatch(JSON.stringify(route(link, nodes)), /NaN|Infinity/)
  assert.doesNotMatch(JSON.stringify(route({ ...link, route: 'orthogonal' }, nodes)), /NaN|Infinity/)
})

test('document and per-page budgets are enforced before checking history', () => {
  const page = createPage()
  const shape = place(page, 'process', { x: 9999, y: 9999 })
  assert.equal(shape.x + shape.w, page.width)
  assert.equal(shape.y + shape.h, page.height)
  assert.throws(() => checkLimits(Array(LIMITS.pages + 1).fill(page)))
  assert.throws(() => checkLimits([{ ...page, shapes: Array(LIMITS.perPage + 1).fill(shape) }]))
  const full = { ...page, shapes: Array(LIMITS.perPage).fill(shape) }
  assert.throws(() => checkLimits([full, full, full, full]))
})
