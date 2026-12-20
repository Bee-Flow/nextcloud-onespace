<script setup>
import { ArrowDown, ArrowUp, Star } from '@lucide/vue'
import { locale, t } from '../shared/i18n.js'
import { fileSize } from '../shared/file-size.js'
import FileIcon from './FileIcon.vue'
import FileMenu from './FileMenu.vue'
import { changed, kind, locationName, openFile, openFolder, parent } from './files.js'

defineProps({
  items: Array,
  now: Date,
  pending: Set,
  compact: Boolean,
  label: String,
  sortBy: String,
  ascending: Boolean,
})
const emit = defineEmits(['copy', 'favorite', 'sort'])
</script>
<template>
  <div class="wp-table" :class="{ 'wp-compact': compact }" role="table" :aria-label="label">
    <div class="wp-row wp-columns" role="row">
      <template
        v-for="[field, label] of [
          ['name', t('Naam')],
          ['path', t('Locatie')],
          ['mtime', t('Gewijzigd')],
          ['size', t('Grootte')],
        ]"
        :key="field"
      >
        <div
          role="columnheader"
          :class="'wp-col-' + field"
          :aria-sort="sortBy === field ? (ascending ? 'ascending' : 'descending') : undefined"
        >
          <span v-if="field === 'path'">{{ label }}</span>
          <button v-else @click="emit('sort', field)">
            {{ label }}<component :is="ascending ? ArrowUp : ArrowDown" v-if="sortBy === field" :size="15" />
          </button>
        </div>
      </template>
      <div role="columnheader" class="wp-col-actions" :aria-label="t('Acties')"></div>
    </div>
    <div v-for="file in items" :key="file.id" class="wp-row" role="row">
      <div role="cell" class="wp-col-name">
        <a :href="openFile(file.id)" :title="file.path">
          <FileIcon :type="kind(file)" />
          <div>
            <strong>{{ file.name }}</strong><small>{{ changed(file.mtime, now) }}</small>
          </div>
        </a>
      </div>
      <div role="cell" class="wp-col-path">
        <a :href="openFolder(file)" :title="parent(file)">{{ locationName(file) }}</a>
      </div>
      <div role="cell" class="wp-col-mtime" :title="new Date(file.mtime * 1000).toLocaleString(locale)">
        {{ changed(file.mtime, now) }}
      </div>
      <div role="cell" class="wp-col-size">{{ file.folder ? '—' : fileSize(file.size) }}</div>
      <div role="cell" class="wp-row-actions">
        <button
          class="wp-star"
          :aria-label="t('Favoriet {name}', { name: file.name })"
          :aria-pressed="file.favorite"
          :title="file.favorite ? t('Uit favorieten verwijderen') : t('Toevoegen aan favorieten')"
          :disabled="pending.has(file.id)"
          @click="emit('favorite', file)"
        >
          <Star :fill="file.favorite ? 'currentColor' : 'none'" />
        </button>
        <FileMenu :file="file" @copy="emit('copy', $event)" />
      </div>
    </div>
  </div>
</template>
