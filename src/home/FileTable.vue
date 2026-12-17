<script setup>
import { ArrowDown, ArrowUp, Download, Ellipsis, ExternalLink, FolderOpen, Info, Link2, Star } from '@lucide/vue'
import { locale, t } from '../shared/i18n.js'
import WorkspaceAction from '../shared/WorkspaceAction.vue'
import { fileSize } from '../shared/file-size.js'
import Popover from '../shared/ActionPopover.vue'
import FileIcon from './FileIcon.vue'
import { changed, davUrl, kind, locationName, openFile, openFolder, parent } from './files.js'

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
      <div role="columnheader" :aria-label="t('Acties')"></div>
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
        <Popover :aria-label="t('Meer opties voor {name}', { name: file.name })" :title="t('Meer opties')">
          <template #button><Ellipsis /></template>
          <a :href="openFile(file.id)" target="_blank" rel="noopener"
            ><ExternalLink />{{ t('Openen in nieuw tabblad') }}</a
          >
          <a :href="openFolder(file)"><FolderOpen />{{ t('Bestandslocatie openen') }}</a>
          <button @click="emit('copy', file)"><Link2 />{{ t('Interne link kopiëren') }}</button>
          <WorkspaceAction v-if="!file.folder" kind="file" :name="file.name" :href="openFile(file.id)" />
          <a :href="openFile(file.id) + '?openfile=false&opendetails=true'"><Info />{{ t('Details en delen') }}</a>
          <a v-if="!file.folder" :href="davUrl(file.path)" :download="file.name"><Download />{{ t('Downloaden') }}</a>
        </Popover>
      </div>
    </div>
  </div>
</template>
