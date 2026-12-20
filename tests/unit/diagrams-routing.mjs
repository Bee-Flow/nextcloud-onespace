// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pageRoutes, route } from '../../src/diagrams/routing.js'
import { fromTemplate } from '../../src/diagrams/templates.js'
import { changeItems, createPage, makeConnector, makeShape, intersects } from '../../src/diagrams/model.js'
import { isContainer } from '../../src/diagrams/containers.js'
import { detour } from '../../src/diagrams/detour.js'

const card = (id, x, y, w = 120, h = 70) => makeShape(id, 'system', { x, y, w, h })
const link = (options = {}) => makeConnector('ab', 'a', 'b', options)
const drawing = (shapes, connectors = [link()]) => ({ ...createPage(), shapes, connectors })
const box = ({ label, caption }) => ({
  x: label.x - caption.width / 2 - 5,
  y: label.y - caption.height / 2 - 2,
  w: caption.width + 10,
  h: caption.height + 4,
})
function clear(points, obstacles, page) {
  for (const [i, b] of points.entries()) {
    assert.ok(b.x >= 0 && b.y >= 0 && b.x <= page.width && b.y <= page.height)
    if (!i) continue
    const a = points[i - 1]
    assert.ok((a.x === b.x) !== (a.y === b.y), 'nonzero, orthogonal segment')
    const segment = {
      x: Math.min(a.x, b.x) - 2,
      y: Math.min(a.y, b.y) - 2,
      w: Math.abs(a.x - b.x) + 4,
      h: Math.abs(a.y - b.y) + 4,
    }
    for (const item of obstacles) assert.ok(!intersects(segment, item), 'avoids ' + (item.id || 'caption'))
  }
}

test('clear elbows remain stable, an intervening card causes a detour, moving it clears the path', () => {
  const page = drawing([card('a', 50, 180), card('b', 910, 180), card('c', 430, 180)])
  const baseline = drawing(page.shapes.slice(0, 2))
  const direct = pageRoutes(baseline).get('ab')
  const result = pageRoutes(page).get('ab')
  assert.notEqual(result.path, direct.path)
  clear(result.points, [page.shapes[2]], page)
  assert.equal(pageRoutes({ ...page }).get('ab').path, result.path)
  assert.deepEqual(pageRoutes(changeItems(page, ['c'], { y: 440 })).get('ab'), direct)
  for (const type of ['zone', 'lane']) {
    assert.deepEqual(pageRoutes(changeItems(page, ['c'], { type })).get('ab'), direct)
  }
  assert.equal(page.connectors[0].bendX, null)
  assert.equal(page.connectors[0].bendY, null)
})

test('automatic elbows can weave around alternating walls and turn away from a page edge', () => {
  for (const shapes of [
    [card('a', 20, 210), card('b', 965, 210), card('wall1', 300, 0, 120, 450), card('wall2', 680, 170, 120, 630)],
    [card('a', 0, 25), card('b', 0, 610), card('wall', 0, 210, 230, 160)],
    [card('a', 900, 0), card('b', 20, 0), card('wall', 400, 0, 145, 275)],
  ]) {
    const page = drawing(shapes)
    clear(pageRoutes(page).get('ab').points, shapes.slice(2), page)
  }
})

test('the architecture template routes new traffic around service cards and existing captions', () => {
  const page = fromTemplate(createPage(), 'architecture')
  const initial = pageRoutes(page)
  const before = [...initial.values()].filter((line) => line.caption).map(box)
  const nodes = page.shapes.filter((shape) => !isContainer(shape))
  for (const [a, b] of [
    ['web', 'catalog'],
    ['front', 'db'],
    ['mobile', 'cache'],
    ['web', 'db'],
  ]) {
    const next = { ...page, connectors: [...page.connectors, makeConnector('extra', a, b, { label: 'New service' })] }
    const result = pageRoutes(next).get('extra')
    clear(result.points, [...nodes.filter((node) => ![a, b].includes(node.id)), ...before], next)
    assert.ok(![...nodes, ...before].some((item) => intersects(item, box(result))))
  }
})

test('straight paths and explicit bends have priority even when a shape covers the path', () => {
  const a = card('a', 60, 200)
  const b = card('b', 840, 200)
  const wall = card('wall', 374, 0, 200, 520)
  for (const options of [
    { route: 'straight' },
    { bendX: 400, bendY: 94 },
    { route: 'straight', bendX: 448, bendY: 133 },
  ]) {
    const page = drawing([a, b, wall], [link(options)])
    const result = pageRoutes(page).get('ab')
    const direct = route(
      link(options),
      new Map([
        [a.id, a],
        [b.id, b],
      ]),
    )
    assert.equal(result.path, direct.path)
    if (options.bendX) assert.deepEqual(result.bend, { x: options.bendX, y: options.bendY })
  }
})

test('parallel straight links move labels apart while retaining the same handle position', () => {
  const page = drawing(
    [card('a', 40, 350), card('b', 880, 350)],
    Array.from({ length: 3 }, (_, i) =>
      makeConnector('ab' + i, 'a', 'b', { label: 'Traffic ' + i, route: 'straight' }),
    ),
  )
  const lines = [...pageRoutes(page).values()]
  for (const [i, line] of lines.entries()) {
    assert.deepEqual(line.bend, lines[0].bend)
    assert.ok(!lines.slice(0, i).some((other) => intersects(box(other), box(line))))
    assert.equal(line.caption.x, line.label.x)
  }
})

test('a sealed page falls back to the original elbow, and a search honors its remaining budget', () => {
  const shapes = [card('a', 20, 300), card('b', 950, 300), card('wall', 410, 0, 120, 800)]
  const direct = pageRoutes(drawing(shapes.slice(0, 2))).get('ab')
  const page = drawing(shapes)
  assert.equal(pageRoutes(page).get('ab').path, direct.path)
  const context = { ...page, occupied: [...shapes], remaining: 1 }
  assert.equal(detour(shapes[0], shapes[1], direct.points, context), undefined)
  assert.equal(context.remaining, 0)
})

test('a short service gap wraps a caption without hiding it behind an endpoint or shortening its text', () => {
  const shapes = [card('a', 100, 350), card('b', 310, 350)]
  const page = drawing(shapes, [link({ label: 'Order events' })])
  const result = pageRoutes(page).get('ab')
  assert.deepEqual(result.caption.lines, ['Order', 'events'])
  assert.deepEqual(result.label, result.bend)
  assert.ok(!shapes.some((item) => intersects(item, box(result))))
})
