// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pageRoutes, route } from '../../src/diagrams/routing.js'
import { connectionName } from '../../src/diagrams/connectorLabels.js'
import { fromTemplate } from '../../src/diagrams/templates.js'
import { changeItems, createPage, makeConnector, makeShape, intersects } from '../../src/diagrams/model.js'
import { isContainer } from '../../src/diagrams/containers.js'
import { detour } from '../../src/diagrams/detour.js'

const card = (id, x, y, w = 120, h = 70) => makeShape(id, 'system', { x, y, w, h })
const link = (options = {}) => makeConnector('ab', 'a', 'b', options)
const drawing = (shapes, connectors = [link()]) => ({ ...createPage(), shapes, connectors })
test('connector names preserve labels and distinguish directed, bidirectional and undirected links', () => {
  const endpoint = (id) => (id === 'a' ? 'Internet' : 'Firewall')
  assert.equal(connectionName(link(), endpoint), 'Internet → Firewall')
  assert.equal(connectionName(link({ arrows: 'both', label: 'TLS' }), endpoint), 'TLS · Internet ↔ Firewall')
  assert.equal(connectionName(link({ arrows: 'none' }), endpoint), 'Internet — Firewall')
})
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

test('parallel and opposite automatic links have separate ports, labels, and selectable tracks', () => {
  for (const target of [card('b', 500, 60), card('b', 40, 430), card('b', 500, 430)]) {
    const shapes = [card('a', 40, 60), target]
    const links = [link({ label: 'API' }), makeConnector('ba', 'b', 'a', { label: 'Ack' })]
    const page = drawing(shapes, links)
    const [first, second] = [...pageRoutes(page).values()]
    clear(first.points, [], page)
    clear(second.points, [], page)
    assert.notDeepEqual(first.points[0], second.points.at(-1))
    assert.notDeepEqual(first.points.at(-1), second.points[0])
    assert.notDeepEqual(first.bend, second.bend)
    assert.ok(!intersects(box(first), box(second)))
    assert.deepEqual(pageRoutes({ ...page }), pageRoutes(page))
    assert.deepEqual(
      pageRoutes(drawing(shapes, [links[0]])).get('ab'),
      route(links[0], new Map(shapes.map((item) => [item.id, item]))),
    )
    const many = [link(), makeConnector('ab2', 'a', 'b'), makeConnector('ba', 'b', 'a')]
    const lines = [...pageRoutes(drawing(shapes, many)).values()]
    assert.equal(new Set(lines.map((line) => JSON.stringify(line.bend))).size, 3)
  }
})

test('parallel automatic detours keep their obstacle clearance and leave explicit paths alone', () => {
  const shapes = [card('a', 25, 200), card('b', 945, 200), card('wall', 395, 150, 180, 210)]
  const explicit = [
    makeConnector('straight', 'a', 'b', { route: 'straight' }),
    makeConnector('manual', 'b', 'a', { bendX: 500, bendY: 100 }),
  ]
  const page = drawing(shapes, [link(), makeConnector('ba', 'b', 'a'), ...explicit])
  const lines = pageRoutes(page)
  for (const id of ['ab', 'ba']) clear(lines.get(id).points, [shapes[2]], page)
  assert.notDeepEqual(lines.get('ab').points, lines.get('ba').points.toReversed())
  for (const item of explicit) assert.deepEqual(lines.get(item.id), pageRoutes(drawing(shapes, [item])).get(item.id))
})

test('long protocol labels leave both vertical tracks readable in a short gap', () => {
  const shapes = [card('a', 420, 180), card('b', 420, 342)]
  const links = [link({ label: 'Request' }), makeConnector('ba', 'b', 'a', { label: 'Response' })]
  const page = drawing(shapes, links)
  const [first, second] = [...pageRoutes(page).values()]
  assert.ok(!intersects(box(first), box(second)))
  clear(first.points, [box(second)], page)
  clear(second.points, [box(first)], page)
})

test('parallel ports follow the actual diamond and ellipse sides after moving a target', () => {
  const shapes = [
    makeShape('a', 'decision', { x: 25, y: 25, w: 150, h: 150 }),
    makeShape('b', 'ellipse', { x: 740, y: 50, w: 180, h: 100 }),
  ]
  const page = drawing(shapes, [link(), makeConnector('ba', 'b', 'a')])
  for (const target of [page, changeItems(page, ['b'], { x: 10, y: 610 })]) {
    for (const [id, line] of pageRoutes(target)) {
      clear(line.points, [], target)
      const points = id === 'ab' ? line.points : line.points.toReversed()
      const a = points[0],
        b = points.at(-1),
        ellipse = target.shapes[1]
      assert.equal(Math.abs(a.x - 100) + Math.abs(a.y - 100), 75)
      const relativeX = (b.x - ellipse.x - 90) / 90
      const relativeY = (b.y - ellipse.y - 50) / 50
      assert.ok(Math.abs(Math.hypot(relativeX, relativeY) - 1) < 1e-8)
    }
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
