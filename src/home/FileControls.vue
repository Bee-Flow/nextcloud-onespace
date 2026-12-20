<script setup>
import { Check, ChevronDown, LayoutGrid, List, ListFilter } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import Popover from '../shared/ActionPopover.vue'
import { types } from './files.js'
import FileIcon from './FileIcon.vue'
import FileSearch from './FileSearch.vue'

defineProps({ views: Array, selected: Object, available: Set, searching: Boolean })
defineEmits(['choose'])
const query = defineModel('query', { type: String, required: true })
const filter = defineModel('filter', { type: String, required: true })
const grid = defineModel('grid', { type: Boolean, required: true })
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
    <div class="wp-display">
      <FileSearch v-model="query" />
      <Popover
        v-if="!searching"
        class="wp-filter"
        :class="{ 'wp-filtered': filter }"
        :aria-label="types[filter] || t('Bestandstype')"
        :title="types[filter] || t('Bestandstype')"
      >
        <template #button>
          <ListFilter /><span>{{ types[filter] || t('Bestandstype') }}</span
          ><ChevronDown :size="14" />
        </template>
        <button @click="filter = ''">{{ t('Alle typen') }} <Check v-if="!filter" /></button>
        <template v-for="(label, key) in types" :key="key">
          <button v-if="available.has(key)" @click="filter = key">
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
</template>
