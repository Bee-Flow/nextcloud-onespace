<script setup>
import { computed, ref } from 'vue'
import { FolderOpen, Upload, Plus, CircleAlert } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { editorLabel } from '../shared/editor-types.js'
import { formats, untitled, errorMessage, checkSource } from './documents.js'
import { editorIcons } from './library/icons.js'
import FilePicker from './FilePicker.vue'
import LibraryTemplates from './library/LibraryTemplates.vue'
import LibraryFiles from './library/LibraryFiles.vue'

const props = defineProps({ kind: { type: String, required: true }, active: Boolean })
const emit = defineEmits(['open', 'create', 'import'])
const photo = props.kind === 'photoeditor'
const description = computed(() => {
  if (photo) return t('Open een JPEG-, PNG- of WebP-bestand en bewaar het resultaat als kopie.')
  if (props.kind === 'diagrams') return ''
  return t('Verzamel ideeën, teken en stem samen op een gedeeld bord.')
})
const input = ref(null)
const browse = ref(false)
const drop = ref(false)
const error = ref('')

function open(id) {
  browse.value = false
  emit('open', id)
}
function device(files) {
  drop.value = false
  error.value = ''
  if (!files?.length) return
  const [file] = files
  if (files.length !== 1) {
    error.value = t('Open één bestand tegelijk.')
    return
  }
  try {
    checkSource(props.kind, file.name, file.size)
    emit('import', file)
  } catch (e) {
    error.value = errorMessage(e)
  } finally {
    if (input.value) input.value.value = ''
  }
}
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
        <div class="oe-app-title">
          <component :is="editorIcons[kind]" class="oe-symbol" />
          <div>
            <h1>{{ editorLabel(kind) }}</h1>
            <p v-if="description">{{ description }}</p>
          </div>
        </div>
        <div class="oe-open">
          <button
            class="oe-btn oe-secondary oe-device"
            :aria-label="t('Van apparaat')"
            :title="t('Van apparaat')"
            @click="input.click()"
          >
            <Upload /><span>{{ t('Van apparaat') }}</span>
          </button>
          <button class="oe-btn" :class="photo ? 'oe-primary' : 'oe-secondary'" @click="browse = true">
            <FolderOpen />{{ t('Bestanden openen') }}
          </button>
          <button v-if="!photo" class="oe-btn oe-primary" @click="emit('create')"><Plus />{{ untitled(kind) }}</button>
          <input
            ref="input"
            type="file"
            hidden
            :accept="formats[kind].extensions"
            @change="device($event.target.files)"
          />
        </div>
      </div>
      <p v-if="error" class="oe-warning" role="alert"><CircleAlert />{{ error }}</p>
      <LibraryTemplates :kind="kind" @create="emit('create', $event)" />
      <LibraryFiles :kind="kind" :active="active" @open="open" />
    </div>
    <div v-if="drop" class="oe-drop">{{ t('Laat los om te openen') }}</div>
    <FilePicker v-if="browse && active" :kind="kind" @open="open" @close="browse = false" />
  </div>
</template>
