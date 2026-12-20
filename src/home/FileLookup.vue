<script setup>
import { onMounted, onBeforeUnmount, ref, shallowRef } from 'vue'
import { Search, X } from '@lucide/vue'
import { generateOcsUrl } from '@nextcloud/router'
import { t, n } from '../shared/i18n.js'
import { request } from '../shared/nextcloud.js'
import { fileMatches } from './file-filter.js'
import { kind, openFile, parent } from './files.js'
import FileIcon from './FileIcon.vue'
import FileMenu from './FileMenu.vue'

const props = defineProps({ term: { type: String, required: true } })
const emit = defineEmits(['clear', 'copy', 'dismiss'])
const close = ref(null)
const panel = ref(null)
const busy = ref(false)
const failed = ref(false)
const results = shallowRef([])
const cursor = ref(null)
let pending

// Only an explicit click runs the Files provider. Changing the term or
// leaving Home unmounts this lookup and discards results from the old scope.
async function find() {
  if (busy.value) return
  failed.value = false
  busy.value = true
  const controller = new AbortController()
  pending = controller
  try {
    const limit = 20
    const params = new URLSearchParams({ term: props.term, limit })
    if (cursor.value !== null) params.set('cursor', cursor.value)
    const endpoint = generateOcsUrl('/search/providers/files/search') + '?' + params
    const response = await request(
      endpoint,
      'GET',
      undefined,
      { 'OCS-APIRequest': 'true' },
      { signal: controller.signal },
    )
    const { ocs } = await response.json()
    if (controller.signal.aborted) return
    if (ocs?.meta?.status !== 'ok' || !Array.isArray(ocs.data?.entries)) throw new Error(t('Ongeldig antwoord'))
    const { entries, cursor: next } = ocs.data
    results.value = fileMatches(entries, results.value)
    cursor.value = entries.length >= limit && Number.isSafeInteger(next) && next > cursor.value ? next : null
  } catch {
    if (!controller.signal.aborted) failed.value = true
  } finally {
    if (!controller.signal.aborted) busy.value = false
  }
}

function escape(event) {
  if (!event.defaultPrevented && !panel.value?.querySelector(':popover-open')) emit('dismiss')
}
onMounted(() => {
  close.value?.focus({ preventScroll: true })
  find()
})
onBeforeUnmount(() => pending?.abort())
</script>
<template>
  <section ref="panel" class="wp-lookup wp-table" :aria-label="t('Alle bestanden')" @keydown.esc.stop="escape">
    <div class="wp-lookup-heading">
      <Search :size="17" />
      <strong>{{ t('Bestands- en mapnamen in alle bestanden') }}</strong>
      <span class="wp-lookup-summary" role="status">{{
        results.length ? n('1 resultaat', '{count} resultaten', results.length) : ''
      }}</span>
      <button ref="close" :aria-label="t('Zoekresultaten sluiten')" @click="$emit('dismiss')"><X :size="17" /></button>
    </div>
    <div v-for="file in results" :key="file.id" class="wp-lookup-row">
      <a :href="openFile(file.id)" :title="file.path">
        <FileIcon :type="kind(file)" />
        <span>
          <strong dir="auto">{{ file.name }}</strong>
          <small dir="auto">{{ parent(file) === '/' ? t('Mijn bestanden') : parent(file) }}</small>
        </span>
      </a>
      <FileMenu :file="file" @copy="$emit('copy', $event)" />
    </div>
    <div class="wp-lookup-actions">
      <span role="status">
        <template v-if="busy">{{ t('Bestanden zoeken…') }}</template>
        <template v-else-if="failed">{{ t('Zoeken in Bestanden is niet gelukt.') }}</template>
        <template v-else-if="!results.length">{{ t('Geen bestand of map met deze naam gevonden.') }}</template>
      </span>
      <button v-if="failed || cursor !== null" class="wp-go" :disabled="busy" @click="find">
        {{ failed ? t('Opnieuw proberen') : t('Meer tonen') }}
      </button>
      <button v-else-if="!busy && !results.length" class="wp-go" @click="$emit('clear')">
        {{ t('Filters wissen') }}
      </button>
    </div>
  </section>
</template>
