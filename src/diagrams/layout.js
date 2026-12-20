// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { translatedBend } from './bends.js'
import { hierarchy } from './containers.js'
import { LIMITS } from './model.js'

function graph(page) {
  const { roots, children } = hierarchy(page.shapes)
  const owners = new Map()
  const nodes = []
  let top = 36
  // Each enclosing frame acts as a single unit. Preserve the relative positions
  // of nested nodes even when their edges lead outside the frame.
  function assign(item, root) {
    owners.set(item.id, root)
    for (const child of children.get(item.id) || []) assign(child, root)
  }
  for (const item of roots) {
    if (item.type === 'heading') {
      top = Math.max(top, item.y + item.h + 24)
      continue
    }
    const root = { item, before: new Set(), after: new Set(), depth: 0, rank: nodes.length }
    nodes.push(root)
    assign(item, root)
  }
  for (const edge of page.connectors) {
    const source = owners.get(edge.from)
    const target = owners.get(edge.to)
    if (!source || !target || source === target) continue
    target.before.add(source)
    source.after.add(target)
  }
  return { nodes, owners, top }
}

function grid(nodes) {
  const columns = Math.ceil(Math.sqrt(nodes.length))
  const rows = []
  for (let i = 0; i < nodes.length; i += columns) rows.push(nodes.slice(i, i + columns))
  return rows
}

function layers(nodes) {
  const pending = new Map(nodes.map((node) => [node, node.before.size]))
  const queue = nodes.filter((node) => !node.before.size)
  const levels = []
  while (pending.size) {
    // When all remaining nodes have incoming edges, break a cycle at the
    // earliest reachable node. The diagram and its edges remain unchanged.
    if (!queue.length) {
      let best
      for (const node of pending.keys()) if (!best || node.depth > best.depth) best = node
      queue.push(best)
    }
    const node = queue.shift()
    pending.delete(node)
    const layer = (levels[node.depth] ||= [])
    layer.push(node)
    for (const next of node.after) {
      if (!pending.has(next)) continue
      next.depth = Math.max(next.depth, node.depth + 1)
      const remaining = pending.get(next) - 1
      pending.set(next, remaining)
      if (!remaining) queue.push(next)
    }
  }
  return levels
}

function order(layers, direction) {
  for (const level of layers) {
    const neighbors = (node) =>
      [...node[direction]].filter((n) => (direction === 'before' ? n.depth < node.depth : n.depth > node.depth))
    for (const node of level) {
      const connected = neighbors(node)
      if (connected.length) node.rank = connected.reduce((sum, n) => sum + n.rank, 0) / connected.length
    }
    level.sort((a, b) => a.rank - b.rank)
    level.forEach((node, i) => (node.rank = i))
  }
}

function plans(levels, horizontal, gap) {
  let offset = 0
  return levels.map((level) => {
    const span = Math.max(...level.map(({ item }) => (horizontal ? item.w : item.h)))
    const breadth = level.reduce((sum, { item }) => sum + (horizontal ? item.h : item.w), 0) + (level.length - 1) * 38
    const plan = { level, offset, span, breadth }
    offset += span + gap
    return plan
  })
}

function position(plan, horizontal, primary, secondary) {
  const start = primary + plan.offset + plan.span / 2
  let cursor = secondary - plan.breadth / 2
  for (const node of plan.level) {
    const { w, h, x, y } = node.item
    node.dx = Math.round(horizontal ? start - w / 2 : cursor) - x
    node.dy = Math.round(horizontal ? cursor : start - h / 2) - y
    cursor += (horizontal ? h : w) + 38
  }
}

export function layoutPage(page, mode) {
  const { nodes, owners, top } = graph(page)
  if (nodes.length < 2) throw Error(t('Kies een pagina met ten minste twee losse vormen of groepen.'))
  const simple = mode === 'grid' || !nodes.some((node) => node.after.size)
  const horizontal = mode === 'horizontal' && !simple
  const levels = simple ? grid(nodes) : layers(nodes)
  if (!simple) {
    order(levels, 'before')
    order(levels.toReversed(), 'after')
    order(levels, 'before')
  }
  const plan = plans(levels, horizontal, simple ? 38 : 94)
  const span = plan.at(-1).offset + plan.at(-1).span
  const breadth = Math.max(...plan.map((level) => level.breadth))
  const width = Math.max(page.width, 72 + (horizontal ? span : breadth))
  const height = Math.max(page.height, top + 36 + (horizontal ? breadth : span))
  if (Math.max(width, height) > LIMITS.side)
    throw Error(t('Deze indeling is te groot. Probeer een andere richting of verdeel de vormen over meer pagina’s.'))
  const cx = width / 2
  const cy = top + (height - top - 36) / 2
  const primary = (horizontal ? cx : cy) - span / 2
  for (const layer of plan) position(layer, horizontal, primary, horizontal ? cy : cx)
  const shapes = page.shapes.map((item) => {
    const node = owners.get(item.id)
    return node ? { ...item, x: item.x + node.dx, y: item.y + node.dy } : item
  })
  const connectors = page.connectors.map((link) => {
    const a = owners.get(link.from)
    const b = owners.get(link.to)
    return a && b ? translatedBend(link, { width, height }, (a.dx + b.dx) / 2, (a.dy + b.dy) / 2) : link
  })
  return { ...page, width, height, shapes, connectors }
}
