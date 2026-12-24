<script setup>
import { displayName } from './documents.js'
import { ref, shallowRef, onBeforeUnmount, onMounted } from 'vue'
import { ExternalLink, History, LoaderCircle } from '@lucide/vue'
import { t, locale } from '../shared/i18n.js'
import { fileSize } from '../shared/file-size.js'
import { documentLink } from './sharing.js'
import { listVersions } from './history.js'
import EditorDialog from './EditorDialog.vue'
import './styles/history.css'

const props = defineProps({ kind: { type: String, required: true }, file: { type: Object, required: true } })
defineEmits(['close'])
const loading = ref(true)
const failed = ref(false)
const versions = shallowRef([])
const controller = new AbortController()
const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'medium' })

async function load() {
  loading.value = true
  failed.value = false
  try {
    const list = await listVersions(props.file.id, controller.signal)
    versions.value = list.filter((row) => row.revision !== String(props.file.modified))
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
}
onMounted(load)
onBeforeUnmount(() => controller.abort())
</script>

<template>
  <EditorDialog :title="t('Versiegeschiedenis')" @close="$emit('close')">
    <div class="oe-history">
      <strong
        ><History aria-hidden="true" /><bdi>{{ displayName(file.name) }}</bdi></strong
      >
      <p v-if="loading" role="status"><LoaderCircle class="oe-spin" />{{ t('Versies ophalen…') }}</p>
      <div v-else-if="failed">
        <p role="alert">{{ t('Kan eerdere versies niet ophalen. Controleer je toegang of probeer het opnieuw.') }}</p>
        <button class="oe-btn oe-secondary" @click="load">{{ t('Opnieuw proberen') }}</button>
      </div>
      <p v-else-if="!versions.length" role="status">
        {{ t('Nextcloud heeft nog geen eerdere versies van dit bestand.') }}
      </p>
      <template v-else>
        <p>
          {{ t('Open een eerdere versie als kopie in een nieuw tabblad. Het huidige bestand blijft ongewijzigd.') }}
        </p>
        <ul>
          <li v-for="item in versions" :key="item.revision">
            <a
              class="oe-btn"
              :href="documentLink(kind, file.id) + '/versions/' + item.revision"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>
                <bdi v-if="item.label">{{ item.label }}</bdi>
                <time :datetime="new Date(item.time).toISOString()">{{ date.format(item.time) }}</time>
              </span>
              <small>{{ fileSize(item.size) }}</small><ExternalLink aria-hidden="true" />
            </a>
          </li>
        </ul>
      </template>
    </div>
  </EditorDialog>
</template>
