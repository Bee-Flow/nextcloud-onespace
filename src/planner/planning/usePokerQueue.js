// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, ref, watch } from 'vue'
import { language } from '../../shared/i18n.js'
import { useBatches } from '../board/batches.js'
import { isDone } from '../model.js'

export function usePokerQueue(p, requested, playing, round) {
  const search = ref('')
  const selected = ref('')
  const all = ref(false)
  const order = (c) => Number(isDone(c)) * 4 + Number(c.points !== null) * 2 + Number(c.type !== 'story')
  const batch = useBatches(p)
  watch([search, all, requested], batch.reset)
  const queue = computed(() => {
    const term = search.value.trim().toLocaleLowerCase(language)
    const target = requested.value
    return p.cards
      .filter((c) => {
        if (!all.value && isDone(c) && target !== c.id) return false
        return !term || (p.key(c) + ' ' + c.title).toLocaleLowerCase(language).includes(term)
      })
      .sort((a, b) => Number(b.id === target) - Number(a.id === target) || order(a) - order(b))
  })
  const candidates = computed(() => ({ id: 'queue', cards: queue.value }))
  watch(
    [requested, playing],
    () => {
      if (playing.value) return
      selected.value =
        (
          p.cards.find((c) => c.id === requested.value) ||
          queue.value.find((c) => c.id !== round.value?.card) ||
          queue.value[0]
        )?.id || ''
    },
    { immediate: true },
  )
  return { search, selected, all, batch, queue, candidates }
}
