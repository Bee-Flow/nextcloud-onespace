<script setup>
import { ChevronDown, CircleCheckBig, ListFilter, RefreshCw, Search, X } from '@lucide/vue'
import { ref } from 'vue'
import { t } from '../shared/i18n.js'

defineProps({ hideCompletedToggle: Boolean, refreshing: Boolean, busy: Boolean })
const emit = defineEmits(['groupChange', 'refresh'])
const query = defineModel('query', { type: String, required: true })
const group = defineModel('group', { type: String, required: true })
const showDone = defineModel('showDone', { type: Boolean, required: true })
const search = ref(null)

function focusSearch() {
  search.value?.focus()
}
function clearSearch() {
  query.value = ''
  focusSearch()
}
function escapeSearch(event) {
  if (!query.value || event.isComposing) return
  event.preventDefault()
  event.stopPropagation()
  clearSearch()
}

defineExpose({ focusSearch, clearSearch })
</script>

<template>
  <div class="wt-toolbar">
    <div class="wt-search">
      <Search aria-hidden="true" />
      <input
        ref="search"
        v-model="query"
        type="search"
        :placeholder="t('Zoeken in taken')"
        :aria-label="t('Zoeken in taken')"
        aria-keyshortcuts="/"
        @keydown.esc="escapeSearch"
      />
      <button
        v-if="query"
        type="button"
        class="wt-search-clear"
        :aria-label="t('Zoekveld wissen')"
        @click="clearSearch"
      >
        <X aria-hidden="true" />
      </button>
      <kbd v-else aria-hidden="true">/</kbd>
    </div>
    <div class="wt-hflex"></div>
    <button
      v-if="!hideCompletedToggle"
      type="button"
      class="wt-toggle"
      :title="showDone ? t('Voltooide taken verbergen') : t('Voltooide taken tonen')"
      :aria-pressed="showDone"
      :aria-label="t('Voltooide taken tonen')"
      @click="showDone = !showDone"
    >
      <CircleCheckBig /><span>{{ t('Voltooide taken') }}</span>
    </button>
    <label class="wt-select">
      <ListFilter />
      <select v-model="group" :aria-label="t('Groeperen op')" @change="emit('groupChange')">
        <option value="due">{{ t('Einddatum') }}</option>
        <option value="source">{{ t('Lijst of bord') }}</option>
        <option value="priority">{{ t('Prioriteit') }}</option>
        <option value="alpha">{{ t('Taaknaam') }}</option>
      </select>
      <ChevronDown />
    </label>
    <button
      type="button"
      class="wt-icon"
      :disabled="refreshing || busy"
      :aria-label="t('Taken vernieuwen')"
      :title="t('Vernieuwen')"
      @click="emit('refresh')"
    >
      <RefreshCw :class="{ 'wt-spin': refreshing }" />
    </button>
  </div>
</template>
