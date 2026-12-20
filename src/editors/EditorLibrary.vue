<script setup>
import { computed, inject, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { generateUrl } from '@nextcloud/router'
import {
  FolderOpen,
  Upload,
  Plus,
  ChevronRight,
  RefreshCw,
  Workflow,
  PanelsTopLeft,
  Image,
  ArrowUpRight,
  Files,
} from '@lucide/vue'
import { t, locale } from '../shared/i18n.js'
import { editorLabel } from '../shared/editor-types.js'
import { parent, formats, untitled, errorMessage, checkSource } from './documents.js'
import { recent } from './files.js'
import FilePicker from './FilePicker.vue'

const props = defineProps({ kind: { type: String, required: true }, active: Boolean })
const emit = defineEmits(['open', 'create', 'import'])
const { DiagramScene, BoardPreview, previews, samplePhoto } = inject('library')
const choices = previews(props.kind)
const photo = props.kind === 'photoeditor'
const description = computed(() => {
  if (photo) return t('Open een JPEG-, PNG- of WebP-bestand en bewaar het resultaat als kopie.')
  if (props.kind === 'diagrams') return t('Open en exporteer draw.io-, GraphML- en Visio-diagrammen (.vsdx).')
  return t('Verzamel ideeën, teken en stem samen op een gedeeld bord.')
})
const fileIcon = photo ? Image : props.kind === 'whiteboards' ? PanelsTopLeft : Workflow
const sample = ref(null)
const input = ref(null)
const browse = ref(false)
const drop = ref(false)
const busy = ref(false)
const error = ref('')
const failed = ref(false)
const shared = ref(false)
const items = shallowRef([])
const date = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric' })
let pending
function preview(file) {
  return (
    generateUrl('/core/preview') +
    '?' +
    new URLSearchParams({ fileId: file.id, x: 440, y: 240, mode: 'cover', a: 1, etag: file.etag })
  )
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
function open(id) {
  browse.value = false
  emit('open', id)
}
function device(files) {
  drop.value = false
  error.value = ''
  if (!files?.length) return
  if (files.length !== 1) {
    error.value = t('Open één bestand tegelijk.')
    return
  }
  const file = files[0]
  try {
    checkSource(props.kind, file.name, file.size)
    emit('import', file)
  } catch (e) {
    error.value = errorMessage(e)
  } finally {
    if (input.value) input.value.value = ''
  }
}
watch([() => props.active, shared], load, { immediate: true })
onBeforeUnmount(() => pending?.abort())
onMounted(() => {
  if (sample.value) {
    const canvas = sample.value
    canvas.getContext('2d').drawImage(samplePhoto(), 0, 0, canvas.width, canvas.height)
  }
})
</script>
<template>
  <div
    class="oe-library"
    :class="{ 'oe-dropping': drop }"
    @dragover.prevent="drop = true"
    @dragleave.self="drop = false"
    @drop.prevent="device($event.dataTransfer.files)"
  >
    <div class="oe-library-inner">
      <div class="oe-titleblock">
        <div>
          <h1>{{ editorLabel(kind) }}</h1>
          <p>{{ description }}</p>
        </div>
        <div class="oe-open">
          <button class="oe-btn oe-secondary" @click="input.click()"><Upload />{{ t('Van apparaat') }}</button>
          <button class="oe-btn oe-primary" @click="browse = true"><FolderOpen />{{ t('Bestanden openen') }}</button>
          <input
            ref="input"
            type="file"
            hidden
            :accept="formats[kind].extensions"
            @change="device($event.target.files)"
          />
        </div>
      </div>
      <p v-if="error" role="alert">{{ error }}</p>
      <button v-if="photo" type="button" class="oe-sample" @click="emit('create')">
        <canvas ref="sample" width="1440" height="960" aria-hidden="true" />
        <span><Image />{{ t('Probeer een voorbeeldfoto') }}<ArrowUpRight /></span>
      </button>
      <div v-else class="oe-templates">
        <button class="oe-create" @click="emit('create')">
          <span class="oe-thumb"><Plus :size="32" /></span>
          <span>{{ untitled(kind) }}</span>
        </button>
        <button v-for="choice of choices" :key="choice.id" @click="emit('create', choice.id)">
          <span class="oe-thumb">
            <svg v-if="choice.page" viewBox="0 0 1200 740" aria-hidden="true"><DiagramScene :page="choice.page" /></svg>
            <BoardPreview v-else :items="choice.items" />
          </span>
          <span>{{ choice.name }}</span>
        </button>
      </div>
      <section>
        <div class="oe-tabs">
          <button class="oe-btn" :aria-pressed="!shared" @click="shared = false">{{ t('Recent') }}</button>
          <button class="oe-btn" :aria-pressed="shared" @click="shared = true">{{ t('Gedeeld met mij') }}</button>
          <button class="oe-btn oe-square" :aria-label="t('Vernieuwen')" :disabled="busy" @click="load">
            <RefreshCw :class="{ 'oe-spin': busy }" />
          </button>
        </div>
        <p v-if="busy" class="oe-empty" role="status">{{ t('Laden…') }}</p>
        <p v-else-if="failed" class="oe-empty" role="alert">
          {{ t('Bestanden laden is mislukt.') }}
          <button class="oe-btn" @click="load">{{ t('Opnieuw proberen') }}</button>
        </p>
        <div v-else-if="!items.length" class="oe-empty">
          <Files />{{
            shared ? t('Hier zie je bestanden die anderen met je delen.') : t('Je recente bestanden verschijnen hier.')
          }}
        </div>
        <div v-else :class="photo ? 'oe-gallery' : 'oe-list'">
          <button v-for="item of items" :key="item.id" :title="item.path" @click="emit('open', item.id)">
            <span v-if="photo" class="oe-preview">
              <Image /><img
                v-if="item.preview"
                loading="lazy"
                :src="preview(item)"
                alt=""
                @error="$event.target.hidden = true"
              />
            </span>
            <component :is="fileIcon" v-else class="oe-symbol" />
            <span class="oe-filename">{{ item.name }}</span>
            <span v-if="!photo" class="oe-location">{{
              parent(item.path) === '/' ? t('Mijn bestanden') : parent(item.path)
            }}</span>
            <time v-if="item.mtime">{{ date.format(item.mtime * 1000) }}</time>
            <ChevronRight v-if="!photo" :size="16" />
          </button>
        </div>
      </section>
    </div>
    <div v-if="drop" class="oe-drop">{{ t('Laat los om te openen') }}</div>
    <FilePicker v-if="browse && active" :kind="kind" @open="open" @close="browse = false" />
  </div>
</template>
