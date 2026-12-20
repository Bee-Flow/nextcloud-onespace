<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { ArrowDownWideNarrow, Download, Search, X } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import BoardGallery from './BoardGallery.vue'
import { shortcuts, tools } from './tools.js'
import { withContents } from './geometry.js'
import { download } from './export.js'
import BoardButton from './BoardButton.vue'

const props = defineProps({ board: { type: Object, required: true }, filename: String, readOnly: Boolean })
const { sorted, displayedSelection: selected, panel, focus, notice } = props.board
const names = {
  shortcuts: t('Sneltoetsen'),
  find: t('Zoeken op bord'),
  export: t('Exporteren'),
  detail: t('Tekst'),
}
const search = ref(null)
const query = ref('')
const ranked = ref(false)
const count = (item) => Object.keys(item.votes).length
const matches = computed(() => {
  const part = query.value.toLocaleLowerCase().trim()
  const items = sorted.value.filter((item) =>
    (item.text + ' ' + tools[item.type].label).toLocaleLowerCase().includes(part),
  )
  if (ranked.value) items.sort((a, b) => count(b) - count(a))
  return items
})
watch(
  panel,
  async () => {
    await nextTick()
    if (panel.value === 'find') search.value?.focus()
  },
  { immediate: true },
)
async function save(entries, format) {
  panel.value = ''
  try {
    await download(entries, props.filename, format)
  } catch {
    notice(t('Exporteren mislukt. Probeer een kleinere selectie.'))
  }
}
</script>
<template>
  <BoardGallery v-if="panel === 'templates' && !readOnly" :board="board" />
  <div
    v-else-if="Object.hasOwn(names, panel)"
    class="wb-box wb-pop"
    :class="'wb-' + panel"
    role="region"
    :aria-label="names[panel]"
  >
    <div class="wb-heading">
      <h3>{{ names[panel] }}</h3>
      <BoardButton :icon="X" :label="t('Sluiten')" @click="panel = ''" />
    </div>
    <p v-if="panel === 'detail'" class="wb-detail-text">{{ selected[0]?.text }}</p>
    <template v-else-if="panel === 'find'">
      <div class="wb-search">
        <Search aria-hidden="true" />
        <input
          ref="search"
          v-model="query"
          type="search"
          :aria-label="t('Tekst of objecttype')"
          :placeholder="t('Tekst of objecttype')"
        />
        <BoardButton
          :icon="ArrowDownWideNarrow"
          :label="t('Sorteren op stemmen')"
          :aria-pressed="ranked"
          @click="ranked = !ranked"
        />
      </div>
      <div v-if="matches.length" class="wb-results">
        <button v-for="item in matches" :key="item.id" type="button" @click="focus(item)">
          <component :is="tools[item.type].icon" aria-hidden="true" />
          <span>{{ item.text || tools[item.type].label }}</span>
          <small v-if="ranked || count(item)">{{ t('Stemmen: {count}', { count: count(item) }) }}</small>
        </button>
      </div>
      <p v-else>{{ t('Geen objecten gevonden') }}</p>
    </template>
    <template v-else-if="panel === 'export'">
      <template v-for="format in ['png', 'svg']" :key="format">
        <BoardButton
          :icon="Download"
          :disabled="!sorted.length"
          :label="t('Bord als {format}', { format: format.toUpperCase() })"
          @click="save(sorted, format)"
        >
          {{ t('Bord als {format}', { format: format.toUpperCase() }) }}
        </BoardButton>
        <BoardButton
          v-if="selected.length"
          :icon="Download"
          :label="t('Selectie als {format}', { format: format.toUpperCase() })"
          @click="save(withContents(selected, sorted), format)"
        >
          {{ t('Selectie als {format}', { format: format.toUpperCase() }) }}
        </BoardButton>
      </template>
    </template>
    <div v-else-if="panel === 'shortcuts'" class="wb-key-list">
      <div v-for="option in tools" :key="option.key">
        <span>{{ option.label }}</span><kbd>{{ option.key }}</kbd>
      </div>
      <div v-for="[key, label] in shortcuts" :key="key">
        <span>{{ label }}</span><kbd>{{ key }}</kbd>
      </div>
    </div>
  </div>
</template>
