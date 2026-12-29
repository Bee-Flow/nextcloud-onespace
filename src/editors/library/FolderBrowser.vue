<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { ChevronRight, Cloud, CornerLeftUp, Folder, File, Search, X } from '@lucide/vue'
import { t } from '../../shared/i18n.js'
import { fileFilter } from '../../shared/file-filter.js'
import { child, parent, displayName } from '../documents.js'

const props = defineProps({
  items: { type: Array, required: true },
  pending: Boolean,
  warning: String,
  save: Boolean,
})
const folder = defineModel({ type: String, required: true })
const emit = defineEmits(['open', 'retry'])
const search = ref(null)
const current = ref(null)
const filter = ref('')
const matches = computed(() => props.items.filter(fileFilter(filter.value)))
const crumbs = computed(() => {
  const parts = folder.value.split('/').filter(Boolean)
  const root = { name: t('Mijn bestanden'), path: '/' }
  return [root, ...parts.map((name, index) => ({ name, path: '/' + parts.slice(0, index + 1).join('/') }))]
})

function retry() {
  current.value.focus()
  emit('retry')
}
function clear() {
  filter.value = ''
  search.value.focus()
}
function escape(event) {
  if (!filter.value) return
  event.preventDefault()
  clear()
}
onMounted(async () => {
  await nextTick()
  current.value?.scrollIntoView({ block: 'nearest', inline: 'end' })
})
watch(folder, async () => {
  filter.value = ''
  await nextTick()
  current.value?.focus()
})
</script>
<template>
  <nav class="oe-crumbs" :aria-label="t('Locatie')">
    <button
      v-if="folder !== '/'"
      type="button"
      class="oe-btn oe-square"
      :aria-label="t('Map omhoog')"
      :title="t('Map omhoog')"
      @click="folder = parent(folder)"
    >
      <CornerLeftUp />
    </button>
    <div class="oe-trail">
      <template v-for="part of crumbs.slice(0, -1)" :key="part.path">
        <button type="button" class="oe-btn" :title="part.name" @click="folder = part.path">
          <Cloud v-if="part.path === '/'" /><span>{{ part.name }}</span>
        </button>
        <ChevronRight />
      </template>
      <span ref="current" class="oe-current" tabindex="-1" aria-current="location" :title="folder">
        <Cloud v-if="folder === '/'" />{{ crumbs.at(-1).name }}
      </span>
    </div>
  </nav>
  <div v-if="items.length > 8" class="oe-filter oe-folder-search">
    <Search />
    <input
      ref="search"
      v-model="filter"
      type="search"
      autocomplete="off"
      maxlength="180"
      :placeholder="t('Zoeken in deze map')"
      :aria-label="t('Zoeken in deze map')"
      @keydown.esc="escape"
    />
    <button v-if="filter" type="button" class="oe-btn oe-square" :aria-label="t('Zoekveld wissen')" @click="clear">
      <X />
    </button>
  </div>
  <div class="oe-picker" :aria-busy="pending">
    <p v-if="pending" role="status">{{ t('Laden…') }}</p>
    <div v-else-if="warning">
      <p role="alert">{{ warning }}</p>
      <button class="oe-btn" type="button" @click="retry">{{ t('Opnieuw proberen') }}</button>
    </div>
    <p v-else-if="!matches.length" role="status">
      {{
        filter.trim()
          ? t('Geen overeenkomsten in deze lijst.')
          : save
            ? t('Geen andere bestanden van dit type in deze map.')
            : t('Geen geschikte bestanden gevonden.')
      }}
    </p>
    <template v-else>
      <button
        v-for="item of matches"
        :key="item.id"
        class="oe-btn"
        type="button"
        :disabled="save && !item.folder"
        :title="item.folder ? item.name : displayName(item.name)"
        @click="item.folder ? (folder = child(folder, item.name)) : $emit('open', item.id)"
      >
        <Folder v-if="item.folder" class="oe-folder" /><File v-else />
        <span>{{ item.folder ? item.name : displayName(item.name) }}</span>
        <ChevronRight v-if="item.folder" />
      </button>
    </template>
  </div>
</template>
