// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { styles } from '../../src/diagrams/catalog.js'
import { hierarchy, movingIds } from '../../src/diagrams/containers.js'
import { layoutPage } from '../../src/diagrams/layout.js'
import { createPage, intersects, makeShape, makeConnector } from '../../src/diagrams/model.js'
import { fromTemplate } from '../../src/diagrams/templates.js'

test('all layout modes retain orientation-independent links and avoid overlap, including branches and cycles', () => {
  for (const { id } of styles) {
    const page = fromTemplate(createPage(), id)
    const source = structuredClone(page)
    for (const mode of ['horizontal', 'vertical', 'grid']) {
      const result = layoutPage(page, mode)
      assert.deepEqual(page, source)
      assert.deepEqual(result.connectors, page.connectors)
      assert.equal(result.shapes.length, page.shapes.length)
      assert.equal(result.shapes[0], page.shapes[0])
      assert.deepEqual(result, layoutPage(page, mode))
      const { roots } = hierarchy(result.shapes)
      assert.equal(roots.length, hierarchy(page.shapes).roots.length)
      for (const root of roots) {
        assert.ok(root.x >= 0 && root.y >= 0)
        assert.ok(root.x + root.w <= result.width && root.y + root.h <= result.height)
        assert.ok(roots.every((other) => root === other || !intersects(root, other)))
      }
    }
  }
})

test('layout handles reversed chains, parallel links, disjoint nodes and strongly connected components', () => {
  const page = createPage()
  page.shapes = ['a', 'b', 'c', 'd', 'e'].map((id) => makeShape(id, 'process'))
  page.connectors = [
    ['c', 'b'],
    ['b', 'a'],
    ['b', 'a'],
    ['a', 'b'],
    ['d', 'e'],
    ['e', 'd'],
  ].map(([a, b], n) => makeConnector('c' + n, a, b))
  const [a, b, c] = layoutPage(page, 'horizontal').shapes
  assert.ok(a.x > b.x && b.x > c.x)
  assert.equal(layoutPage(page, 'vertical').shapes[0].x > 0, true)
  const oversized = page.shapes.map((item) => ({ ...item, w: 11000, h: 9000 }))
  assert.throws(() => layoutPage({ ...page, shapes: oversized }, 'grid'))
  assert.throws(() => layoutPage(createPage(), 'vertical'))
})

test('nested frames form an acyclic hierarchy with only fully enclosed children', () => {
  const page = fromTemplate(createPage(), 'network')
  const { children } = hierarchy(page.shapes)
  assert.equal(children.get('servers').length, 4)
  assert.ok(children.get('private').some((item) => item.id === 'servers'))
  assert.equal(movingIds(page, ['servers']).size, 5)
  assert.equal(movingIds(page, ['private']).size, 9)
  const box = makeShape('a', 'zone')
  const sameSize = hierarchy([box, { ...box, id: 'b' }])
  assert.equal(sameSize.roots.length, 2)
})
