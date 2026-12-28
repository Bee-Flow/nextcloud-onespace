<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { ref, watch } from 'vue'
import { CalendarCheck, CalendarClock, Search, Video } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { isExpired } from './availability.js'
import { lengthText } from './dates.js'

const props = defineProps({
  active: Boolean,
  items: { type: Array, required: true },
  total: { type: Number, required: true },
  selectedId: { type: [Number, String], required: true },
  loading: Boolean,
})
const emit = defineEmits(['select'])
const filter = defineModel('filter', { type: String, required: true })
const list = ref(null)

function visibility(item) {
  if (isExpired(item)) return t('Verlopen')
  return item.visibility === 'PUBLIC' ? t('Openbaar') : t('Via link')
}

function revealSelected() {
  const entry = list.value?.querySelector('[aria-current="true"]')
  if (!props.active || !entry) return
  const viewport = list.value.getBoundingClientRect()
  const item = entry.getBoundingClientRect()
  if (item.top < viewport.top) list.value.scrollTop += item.top - viewport.top - 3
  else if (item.bottom > viewport.bottom) list.value.scrollTop += item.bottom - viewport.bottom + 3
}

watch(list, (viewport, previous, onCleanup) => {
  if (!viewport) return
  const observer = new ResizeObserver(revealSelected)
  observer.observe(viewport)
  onCleanup(() => observer.disconnect())
})
watch(() => [props.active, props.selectedId, props.items], revealSelected, { flush: 'post' })
</script>

<template>
  <aside class="bk-card bk-list" aria-labelledby="bk-list-title">
    <div class="bk-between">
      <h2 id="bk-list-title">{{ t('Mijn afspraaklinks') }}</h2>
      <span class="bk-count" role="status">{{
        filter.trim() ? t('{count} van {total}', { count: items.length, total }) : total
      }}</span>
    </div>
    <label v-if="total > 4 || filter" class="bk-search">
      <Search />
      <input v-model="filter" type="search" :aria-label="t('Afspraaklinks zoeken')" :placeholder="t('Zoeken')" />
    </label>
    <nav v-if="items.length" ref="list" aria-labelledby="bk-list-title">
      <button
        v-for="item of items"
        :key="item.id"
        type="button"
        class="bk-entry"
        :aria-current="selectedId === item.id ? 'true' : undefined"
        :disabled="loading"
        @click="emit('select', item)"
      >
        <span class="bk-avatar" aria-hidden="true"> <Video v-if="item.createTalkRoom" /><CalendarClock v-else /> </span>
        <span>
          <strong>{{ item.name }}</strong>
          <small>{{ lengthText(item.length / 60) }} · {{ visibility(item) }}</small>
        </span>
      </button>
    </nav>
    <p v-else class="bk-list-empty">{{ t('Geen resultaten') }}</p>
    <div class="bk-list-hint">
      <CalendarCheck />
      <p>{{ t('Agenda controleert bezette tijden bij het kiezen én bij het bevestigen van een afspraak.') }}</p>
    </div>
  </aside>
</template>
