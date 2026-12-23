// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed } from 'vue'
import { t } from '../../shared/i18n.js'
import { active, isDone, keyFor } from '../model.js'

// Derive indexes once per board revision. Keep archived items addressable
// for links, but only expose live cards on live lists to the board.
export function boardIndex(board, user) {
  const uid = user.user
  const edit = computed(() => Boolean(board.value && active(board.value) && board.value.role !== 'viewer'))
  const manage = computed(() => ['owner', 'manager'].includes(board.value?.role))
  const owner = computed(() => board.value?.role === 'owner')
  const lists = computed(() => board.value?.lists.filter(active) || [])
  const cards = computed(() => {
    const ids = new Set(lists.value.map((l) => l.id))
    return board.value?.cards.filter((c) => active(c) && ids.has(c.list)) || []
  })
  const cardMap = computed(() => new Map(board.value?.cards.map((c) => [c.id, c]) || []))
  const listMap = computed(() => new Map(board.value?.lists.map((l) => [l.id, l]) || []))
  const labelMap = computed(() => new Map(board.value?.labels.map((l) => [l.id, l]) || []))
  const sprintMap = computed(() => new Map(board.value?.sprints.map((s) => [s.id, s]) || []))
  const byParent = computed(() => {
    const groups = new Map()
    for (const c of cards.value)
      if (c.parent) {
        if (!groups.has(c.parent)) groups.set(c.parent, [])
        groups.get(c.parent).push(c)
      }
    return groups
  })
  const personMap = computed(() => new Map(board.value?.people.map((c) => [c.id, c.name]) || []))
  const roleOf = (id) =>
    board.value.people.find((person) => person.id === id)?.role ||
    board.value.members.find((c) => c.id === id && c.kind === 'user')?.role
  const nameOf = (id) => personMap.value.get(id) || (id === uid ? user.name : id) || t('Onbekend')
  const activeSprint = computed(() => board.value?.sprints.find((s) => s.status === 'active'))
  const openSprints = computed(() => board.value?.sprints.filter((s) => s.status !== 'closed') || [])
  const cardById = (id) => cardMap.value.get(id)
  const listById = (id) => listMap.value.get(id)
  const sprintById = (id) => sprintMap.value.get(id)
  const key = (card) => keyFor(board.value, card)

  const unfinished = (dependency) => dependency && !dependency.deleted && !isDone(dependency)
  const blocked = (card) => !isDone(card) && card.depends.some((id) => unfinished(cardById(id)))
  const blockers = (card) => card.depends.map(cardById).filter(unfinished)
  const childCards = (card) => byParent.value.get(card.id) || []
  const labelList = (card) => card.labels.map((id) => labelMap.value.get(id)).filter(Boolean)

  return {
    edit,
    manage,
    owner,
    lists,
    cards,
    activeSprint,
    openSprints,
    cardById,
    listById,
    sprintById,
    roleOf,
    nameOf,
    childCards,
    key,
    blocked,
    blockers,
    labelList,
  }
}
