// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, ref, shallowRef } from 'vue'
import { nameSort } from '../model.js'
import { setting, remember } from './preferences.js'

export function useBoardList(board) {
  const overview = shallowRef([])
  const saved = setting('stars', [])
  const favorites = ref(new Set(Array.isArray(saved) ? saved : []))
  const summaryList = computed(() =>
    overview.value
      .slice()
      .sort(
        (a, b) =>
          Number(a.deleted) - Number(b.deleted) ||
          Number(a.archived) - Number(b.archived) ||
          Number(favorites.value.has(b.id)) - Number(favorites.value.has(a.id)) ||
          b.changed - a.changed ||
          nameSort(a.title, b.title),
      ),
  )
  function star(id) {
    if (favorites.value.has(id)) favorites.value.delete(id)
    else favorites.value.add(id)
    remember('stars', [...favorites.value])
  }

  // Keep just the summary in the picker. A slow response must not
  // replace newer card data or the overview of a different board.
  function updateBoard(value) {
    if (!value) return
    const list = overview.value.slice()
    const pos = list.findIndex((b) => b.id === value.id)
    const { id, title, description, color, version, owner, role, archived, deleted, changed, count, done } = value
    const summary = { id, title, description, color, version, owner, role, archived, deleted, changed, count, done }
    if (pos < 0) list.unshift(summary)
    else if (list[pos].version <= value.version) list[pos] = summary
    overview.value = list
    if (board.value?.id === value.id && board.value.version <= value.version) board.value = value
  }

  return { overview, summaryList, favorites, star, updateBoard }
}
