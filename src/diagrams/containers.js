// SPDX-License-Identifier: AGPL-3.0-or-later
export const isContainer = (item) => item.type === 'zone' || item.type === 'lane'
export const area = (item) => item.w * item.h
export const encloses = (frame, item) =>
  frame.id !== item.id &&
  item.x >= frame.x &&
  item.y >= frame.y &&
  item.x + item.w <= frame.x + frame.w &&
  item.y + item.h <= frame.y + frame.h &&
  (!isContainer(item) || area(frame) > area(item))

export function contents(page, frame) {
  return page.shapes.filter((item) => encloses(frame, item)).map((item) => item.id)
}

// Containment is derived from coordinates, also for diagrams from other editors.
// There are no hidden links to repair when a node is dragged out of a frame.
export function movingIds(page, ids) {
  const moving = new Set(ids)
  const frames = page.shapes.filter((item) => moving.has(item.id) && isContainer(item))
  if (frames.length) {
    for (const shape of page.shapes) {
      if (frames.some((frame) => encloses(frame, shape))) moving.add(shape.id)
    }
  }
  return moving
}

export function hierarchy(shapes) {
  const frames = shapes.filter(isContainer).sort((a, b) => area(a) - area(b))
  const children = new Map(frames.map((frame) => [frame.id, []]))
  const roots = []
  for (const item of shapes) {
    const parent = frames.find((frame) => encloses(frame, item))
    if (parent) children.get(parent.id).push(item)
    else roots.push(item)
  }
  return { children, roots }
}
