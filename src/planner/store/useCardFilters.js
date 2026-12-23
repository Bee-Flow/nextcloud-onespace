// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, reactive } from 'vue'
import { language } from '../../shared/i18n.js'
import { addDays } from '../../shared/dates.js'
import { isDone, nameSort, priorities } from '../model.js'

function emptyFilters() {
  return {
    query: '',
    mine: false,
    assignee: '',
    label: '',
    type: '',
    sprint: '',
    due: '',
    priority: '',
    status: '',
    parent: '',
    sort: '',
  }
}

const priorityOrder = Object.keys(priorities)
const sortBy = {
  priority: (a, b) => priorityOrder.indexOf(a.priority) - priorityOrder.indexOf(b.priority),
  title: (a, b) => nameSort(a.title, b.title),
  due: (a, b) => (a.due || 'z').localeCompare(b.due || 'z'),
  points: (a, b) => (b.points ?? -1) - (a.points ?? -1),
  updated: (a, b) => b.updated - a.updated,
}

function inSubtree(card, parent, cardById) {
  // Imported boards can have orphaned or circular parent references.
  const seen = new Set()
  while (card && !seen.has(card.id)) {
    if (card.id === parent) return true
    seen.add(card.id)
    card = cardById(card.parent)
  }
  return false
}

function matchesStatus(card, status, blocked) {
  if (status === 'blocked') return blocked(card)
  if (status === 'open') return !isDone(card)
  return !status || status === card.status
}

function matchesDate(card, due, today, soon) {
  switch (due) {
    case 'late':
      return !!card.due && !isDone(card) && card.due < today
    case 'today':
      return card.due === today
    case 'soon':
      return !!card.due && card.due >= today && card.due <= soon
    case 'none':
      return !card.due
    default:
      return true
  }
}

function searchableText(card, { key, labelList, nameOf }) {
  return [
    key(card),
    '#' + card.number,
    card.title,
    card.description,
    ...labelList(card).map((label) => label.title),
    ...card.checks.map((check) => check.text),
    ...card.assignees.map(nameOf),
    ...card.comments.map((comment) => comment.text),
  ]
    .join(' ')
    .toLocaleLowerCase(language)
}

export function filterCards(cards, filters, { uid, index, today }) {
  const term = filters.query.trim().toLocaleLowerCase(language)
  const soon = filters.due === 'soon' ? addDays(today, 7) : ''
  const selected = cards.filter((card) => {
    const { mine, assignee, type, priority, parent, label, status, sprint, due } = filters
    if (mine && !card.assignees.includes(uid)) return false
    if (assignee && (assignee === '-' ? card.assignees.length : !card.assignees.includes(assignee))) return false
    if ((type && card.type !== type) || (priority && card.priority !== priority)) return false
    if (parent && !inSubtree(card, parent, index.cardById)) return false
    if (label && !card.labels.includes(label)) return false
    if (sprint && (sprint === '-' ? card.sprint : card.sprint !== sprint)) return false
    if (!matchesStatus(card, status, index.blocked) || !matchesDate(card, due, today, soon)) return false
    return !term || searchableText(card, index).includes(term)
  })
  if (Object.hasOwn(sortBy, filters.sort)) selected.sort(sortBy[filters.sort])
  return selected
}

export function useCardFilters(index, uid, today) {
  const filters = reactive(emptyFilters())
  const filterCount = computed(() => Object.values(filters).filter(Boolean).length)
  const visible = computed(() =>
    filterCount.value
      ? filterCards(index.cards.value, { ...filters }, { uid, index, today: today.value })
      : index.cards.value,
  )
  // Predict each shortcut's result in the current selection, including work
  // outside the rendered batches. Unassigned and Mine are mutually exclusive.
  function countFor(key, value, boardOnly) {
    const unassigned = key === 'assignee' && value === '-'
    const replace = filters[key] || (unassigned && filters.mine)
    const criteria = replace ? { ...filters, sort: '' } : emptyFilters()
    criteria[key] = value
    if (unassigned) criteria.mine = false
    const matches = filterCards(replace ? index.cards.value : visible.value, criteria, {
      uid,
      index,
      today: today.value,
    })
    return boardOnly ? matches.filter((card) => !card.backlog).length : matches.length
  }
  function clear() {
    Object.assign(filters, emptyFilters())
  }

  return { filters, filterCount, visible, countFor, clear }
}
