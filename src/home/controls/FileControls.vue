<script setup>
import { ref } from 'vue'
import { Check, ChevronDown, LayoutGrid, List, ListFilter, X } from '@lucide/vue'
import { t } from '../../shared/i18n.js'
import Popover from '../../shared/ActionPopover.vue'
import { types } from '../files.js'
import FileIcon from '../FileIcon.vue'
import FileSort from './FileSort.vue'
import FileSearch from '../../shared/FileSearch.vue'

defineProps({
  views: Array,
  selected: Object,
  available: Set,
  searching: Boolean,
  hasFiles: Boolean,
  sortBy: String,
  ascending: Boolean,
})
defineEmits(['choose', 'sort'])
const query = defineModel('query', { type: String, required: true })
const filter = defineModel('filter', { type: String, required: true })
const grid = defineModel('grid', { type: Boolean, required: true })
const display = ref(null)
const search = ref(null)

function clearFilters() {
  filter.value = ''
  search.value.clear()
}
function clearType() {
  filter.value = ''
  display.value.querySelector('.wp-filter')?.focus()
}
defineExpose({ clearFilters })
</script>
<template>
  <div class="wp-tools">
    <div class="wp-tabs" role="group" :aria-label="t('Bestandslijsten')">
      <button
        v-for="view in views"
        :key="view.id"
        :aria-pressed="!searching && selected.id === view.id"
        @click="$emit('choose', view)"
      >
        <component :is="view.icon" />{{ view.title }}
      </button>
    </div>
    <div ref="display" class="wp-display">
      <FileSearch ref="search" v-model="query" />
      <Popover
        v-if="!searching"
        class="wp-filter"
        :class="{ 'wp-filtered': filter }"
        :aria-label="t('Bestandstype')"
        :title="t('Bestandstype')"
      >
        <template #button>
          <ListFilter /><span>{{ t('Bestandstype') }}</span
          ><ChevronDown :size="14" />
        </template>
        <button :aria-pressed="!filter" @click="filter = ''">{{ t('Alle typen') }} <Check v-if="!filter" /></button>
        <template v-for="(label, key) in types" :key="key">
          <button v-if="available.has(key)" :aria-pressed="filter === key" @click="filter = key">
            <FileIcon :type="key" />{{ label }}<Check v-if="filter === key" />
          </button>
        </template>
      </Popover>
      <div v-if="!searching" class="wp-switch" role="group" :aria-label="t('Bestandsweergave')">
        <button :aria-pressed="!grid" :aria-label="t('Lijst')" :title="t('Lijst')" @click="grid = false">
          <List />
        </button>
        <button :aria-pressed="grid" :aria-label="t('Tegels')" :title="t('Tegels')" @click="grid = true">
          <LayoutGrid />
        </button>
      </div>
    </div>
  </div>
  <div v-if="!searching" class="wp-list-options">
    <button
      v-if="filter"
      class="wp-type-tag"
      :aria-label="t('Filter verwijderen · {name}', { name: types[filter] })"
      @click="clearType"
    >
      {{ types[filter] }} <X :size="15" />
    </button>
    <FileSort
      v-if="hasFiles"
      :class="{ 'wp-list-sort': !grid }"
      :sort-by="sortBy"
      :ascending="ascending"
      @sort="$emit('sort', $event)"
    />
  </div>
</template>
