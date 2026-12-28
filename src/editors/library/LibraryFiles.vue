<script setup>
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { Clock3, Files, RefreshCw, SearchX, Users } from '@lucide/vue'
import { t, n } from '../../shared/i18n.js'
import { fileFilter } from '../../shared/file-filter.js'
import FileSearch from '../../shared/FileSearch.vue'
import { recent } from '../files.js'
import LibraryResults from './LibraryResults.vue'

const props = defineProps({ kind: { type: String, required: true }, active: Boolean })
defineEmits(['open'])
const busy = ref(false)
const failed = ref(false)
const shared = ref(false)
const query = ref('')
const search = ref(null)
const refreshButton = ref(null)
const items = shallowRef([])
const matches = computed(() => items.value.filter(fileFilter(query.value)))
let pending

function refresh() {
  if (busy.value) return
  refreshButton.value.focus()
  load()
}

async function load() {
  pending?.abort()
  if (!props.active) return
  pending = new AbortController()
  const { signal } = pending
  failed.value = false
  busy.value = true
  items.value = []
  try {
    const result = await recent(props.kind, signal, shared.value)
    if (!signal.aborted) items.value = result
  } catch {
    if (!signal.aborted) failed.value = true
  } finally {
    if (!signal.aborted) busy.value = false
  }
}
watch([() => props.active, shared], load, { immediate: true })
onBeforeUnmount(() => pending?.abort())
</script>
<template>
  <section class="oe-files" :aria-label="t('Bestanden')">
    <div class="oe-tools">
      <div class="oe-tabs" role="group" :aria-label="t('Bestandslijsten')">
        <button class="oe-btn" :aria-pressed="!shared" @click="shared = false"><Clock3 />{{ t('Recent') }}</button>
        <button class="oe-btn" :aria-pressed="shared" @click="shared = true">
          <Users />{{ t('Gedeeld met mij') }}
        </button>
      </div>
      <FileSearch ref="search" v-model="query" />
      <button
        ref="refreshButton"
        class="oe-btn oe-square"
        :aria-label="t('Vernieuwen')"
        :title="t('Vernieuwen')"
        :aria-disabled="busy"
        @click="refresh"
      >
        <RefreshCw :class="{ 'oe-spin': busy }" />
      </button>
    </div>
    <p v-if="busy" class="oe-empty" role="status">{{ t('Laden…') }}</p>
    <div v-else-if="failed" class="oe-empty" role="alert">
      {{ t('Bestanden laden is mislukt.') }}
      <button class="oe-btn oe-secondary" @click="refresh">{{ t('Opnieuw proberen') }}</button>
    </div>
    <div v-else-if="!items.length" class="oe-empty" role="status">
      <Files />{{
        shared ? t('Hier zie je bestanden die anderen met je delen.') : t('Je recente bestanden verschijnen hier.')
      }}
    </div>
    <div v-else-if="!matches.length" class="oe-empty" role="status">
      <SearchX />{{ t('Geen overeenkomsten in deze lijst.') }}
      <button class="oe-btn oe-secondary" @click="search.clear()">{{ t('Filters wissen') }}</button>
    </div>
    <template v-else>
      <div v-if="query.trim()" class="oe-count" role="status">
        {{ n('1 resultaat', '{count} resultaten', matches.length) }}
      </div>
      <LibraryResults :kind="kind" :items="matches" @open="$emit('open', $event)" />
    </template>
  </section>
</template>
