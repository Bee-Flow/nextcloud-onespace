<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { ArrowRight, ChevronDown, Info } from '@lucide/vue'
import { t, n } from '../shared/i18n.js'
import { navigation } from '../shared/nextcloud.js'
import { filesUrl } from './files.js'
import FileCard from './cards/FileCard.vue'
import RecentFiles from './cards/RecentFiles.vue'
import FileControls from './controls/FileControls.vue'
import FileLookup from './FileLookup.vue'
import FileTable from './FileTable.vue'

const props = defineProps({ active: Boolean, now: Date, data: { type: Object, required: true }, settings: Object })
defineEmits(['copy'])
const {
  views,
  selected,
  records,
  loading,
  failed,
  pending,
  grid,
  filter,
  query,
  filtering,
  sortBy,
  ascending,
  limit,
  available,
  visible,
  picks,
  sort,
  load,
  choose,
  favorite,
} = props.data
const lookup = ref(false)
const lookupTrigger = ref(null)
const controls = ref(null)
const browser = ref(null)
const canSearch = computed(
  () => navigation.links.files && !filter.value && query.value.trim().length >= 2 && /[^%_\s]/.test(query.value),
)
watch([query, filter, () => props.active], () => {
  lookup.value = false
})
function showList(view) {
  lookup.value = false
  choose(view)
}
function dismissLookup() {
  lookup.value = false
  nextTick(() => lookupTrigger.value?.focus())
}
function retryList() {
  // The retry button disappears as soon as the list starts loading.
  browser.value.querySelector('.wp-tabs [aria-pressed="true"]')?.focus()
  load(selected.value.id)
}
async function showMore() {
  const firstNew = limit.value
  limit.value += 20
  await nextTick()
  const links = browser.value?.querySelectorAll('.wp-col-name > a, .wp-grid .wp-card > a')
  links?.[firstNew]?.focus()
}
</script>
<template>
  <div class="wp-library">
    <RecentFiles
      v-if="settings.resume && picks.length"
      :picks="picks"
      :now="now"
      :pending="pending"
      @favorite="favorite"
      @copy="$emit('copy', $event)"
    />
    <section ref="browser" class="wp-browser" :aria-label="t('Bestanden')">
      <div class="wp-heading">
        <h3>
          {{ t('Bestanden') }}
          <span
            v-if="!lookup && filtering && visible.length && !loading.has(selected.id) && !failed.has(selected.id)"
            role="status"
            class="wp-found"
            >{{ n('1 resultaat', '{count} resultaten', visible.length) }}</span
          >
        </h3>
        <button v-if="canSearch && visible.length && !lookup" ref="lookupTrigger" class="wp-go" @click="lookup = true">
          {{ t('In alle bestanden zoeken') }} <ArrowRight />
        </button>
        <a v-else class="wp-go" :href="filesUrl">{{ t('Alle bestanden') }} <ArrowRight /></a>
      </div>
      <FileControls
        ref="controls"
        :sort-by="sortBy"
        :ascending="ascending"
        :has-files="visible.length > 0"
        @sort="sort"
        v-model:filter="filter"
        v-model:query="query"
        v-model:grid="grid"
        :available="available"
        :searching="lookup"
        :views="views"
        :selected="selected"
        @choose="showList"
      />
      <div v-if="failed.has(selected.id)" class="wp-empty" role="alert">
        <Info />{{ t('Bestanden laden is niet gelukt.') }}
        <button class="wp-secondary" @click="retryList">{{ t('Opnieuw proberen') }}</button>
      </div>
      <div v-else-if="loading.has(selected.id) && !records[selected.id]" class="wp-empty" role="status">
        {{ t('Bestanden laden…') }}
      </div>
      <FileLookup
        v-else-if="lookup"
        :term="query.trim()"
        @clear="controls.clearFilters()"
        @dismiss="dismissLookup"
        @copy="$emit('copy', $event)"
      />
      <div v-else-if="!visible.length" class="wp-empty" role="status">
        <component :is="selected.icon" />
        {{ filtering ? t('Geen overeenkomsten in deze lijst.') : selected.empty }}
        <div v-if="filtering" class="wp-lookup-actions">
          <button v-if="canSearch" ref="lookupTrigger" class="wp-secondary" @click="lookup = true">
            {{ t('In alle bestanden zoeken') }}
          </button>
          <button :class="canSearch ? 'wp-go' : 'wp-secondary'" @click="controls.clearFilters()">
            {{ t('Filters wissen') }}
          </button>
        </div>
      </div>
      <div v-else-if="grid" class="wp-grid">
        <FileCard
          v-for="file in visible.slice(0, limit)"
          :key="file.id + file.etag"
          :file="file"
          :show-size="sortBy === 'size'"
          :now="now"
          :busy="pending.has(file.id)"
          @favorite="favorite"
          @copy="$emit('copy', $event)"
        />
      </div>

      <FileTable
        v-else
        :items="visible.slice(0, limit)"
        :compact="settings.compact"
        :label="selected.title"
        :sort-by="sortBy"
        :ascending="ascending"
        :pending="pending"
        :now="now"
        @sort="sort"
        @favorite="favorite"
        @copy="$emit('copy', $event)"
      />
      <button v-if="!lookup && visible.length > limit" class="wp-secondary wp-more" @click="showMore">
        {{ t('Meer tonen') }}<ChevronDown />
      </button>
      <a
        v-else-if="!lookup && visible.length && records[selected.id]?.more && !failed.has(selected.id)"
        class="wp-go wp-more"
        :href="filesUrl"
        >{{ t('Verder in Bestanden') }}<ArrowRight
      /></a>
    </section>
  </div>
</template>
