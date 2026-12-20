// SPDX-License-Identifier: AGPL-3.0-or-later
export const automatic = { bendX: null, bendY: null }

export function atPoint(page, x, y) {
  return {
    bendX: Math.max(0, Math.min(page.width, Math.round(x))),
    bendY: Math.max(0, Math.min(page.height, Math.round(y))),
  }
}

export function translatedBend(item, page, dx, dy) {
  if (item.bendX == null) return item
  return { ...item, ...atPoint(page, item.bendX + dx, item.bendY + dy) }
}

export function readBend(x, y) {
  if (x == null || x === '' || y == null || y === '') return automatic
  const bendX = Math.round(Number(x))
  const bendY = Math.round(Number(y))
  if (!Number.isSafeInteger(bendX) || !Number.isSafeInteger(bendY)) return automatic
  return { bendX, bendY }
}
