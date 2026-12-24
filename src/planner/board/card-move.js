// SPDX-License-Identifier: AGPL-3.0-or-later

import { computed } from 'vue'

export function bindCardMove({ p, area, lanes, batch, move }) {
  const boardId = p.board?.id
  const locked = computed(() => !p.edit || p.busy || !!p.filters.sort)
  // A cloned Sortable node can have the same data attributes as the Vue node.
  // Keep the association private and refresh it on every board revision.
  const rendered = new WeakMap()
  const register = (el, { value }) => rendered.set(el, value)
  const vMoveTarget = { mounted: register, updated: register, beforeUnmount: (el) => rendered.delete(el) }

  function laneOf(stack) {
    const lane = rendered.get(stack)
    if (
      lane &&
      lanes.value.includes(lane) &&
      stack.matches('.pl-stack[data-column]') &&
      stack.dataset.column === lane.id &&
      stack.dataset.next === batch.next(lane) &&
      stack.closest('.pl-board') === area.value &&
      !stack.closest('[hidden],[inert]')
    )
      return lane
  }

  function cardOf(el, lane) {
    const card = rendered.get(el)
    if (
      card &&
      el.matches('.pl-card[data-card]') &&
      el.dataset.card === card.id &&
      !el.closest('[hidden],[inert]') &&
      batch.items(lane).includes(card)
    )
      return card
  }

  function unavailable() {
    return (
      !area.value?.isConnected ||
      !p.active ||
      p.view !== 'bord' ||
      !boardId ||
      p.board?.id !== boardId ||
      !Number.isSafeInteger(p.board.version) ||
      locked.value ||
      p.current ||
      p.dragging ||
      p.loading ||
      p.offline ||
      p.fault
    )
  }

  function resolve(item, to, anchor = null) {
    if (unavailable()) return
    const origin = laneOf(item?.parentElement)
    const lane = laneOf(to)
    if (!origin || !lane || item === anchor) return
    const card = cardOf(item, origin)
    if (!card || (anchor !== null && (anchor?.parentElement !== to || !cardOf(anchor, lane)))) return
    const before = anchor?.dataset.card || batch.next(lane)
    if (origin === lane) {
      if ((lane.cards[lane.cards.indexOf(card) + 1]?.id || '') === before) return
    } else if (lane.limit && lane.total >= lane.limit) return
    return { item, to, before }
  }

  const oneSpaceMove = {
    get revision() {
      return unavailable() ? null : JSON.stringify([boardId, p.board.version])
    },
    canMove: (...args) => !!resolve(...args),
    async move(item, to, before, expectedRevision) {
      if (!expectedRevision || expectedRevision !== oneSpaceMove.revision) return false
      const target = resolve(item, to, before)
      if (!target) return false
      const { id, version } = p.board
      const card = target.item.dataset.card
      const list = target.to.dataset.column
      const result = await move(target)
      if (result?.id !== card || p.board?.id !== id || !(p.board.version > version)) return false
      // A move into a completed lane can remove a card from the current filters.
      const cards = p.cards.filter((entry) => entry.list === list && !entry.backlog)
      const index = cards.findIndex((entry) => entry.id === card)
      return index >= 0 && (cards[index + 1]?.id || '') === target.before
    },
  }
  return { locked, vMoveTarget, oneSpaceMove }
}
