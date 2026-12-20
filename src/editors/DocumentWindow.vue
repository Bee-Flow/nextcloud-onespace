<script setup>
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { LoaderCircle, FileWarning } from '@lucide/vue'
import { navigate } from '../shared/navigate.js'
import { fileId } from '../shared/file-id.js'
import { editorLabel } from '../shared/editor-types.js'
import { t } from '../shared/i18n.js'
import { openDocument } from './files.js'
import { openVersion } from './history.js'
import { errorMessage } from './documents.js'
import EditorLibrary from './EditorLibrary.vue'
import DocumentDesk from './DocumentDesk.vue'
import EditorDialog from './EditorDialog.vue'

const props = defineProps({
  kind: { type: String, required: true },
  surface: { type: Object, required: true },
  active: Boolean,
  path: { type: String, default: '' },
})
const view = shallowRef(null)
const desk = ref(null)
const loading = ref(false)
const warning = ref('')
const discard = ref(null)
let draft,
  pending,
  sequence = 0

function next(source = null, template = '') {
  draft = { file: null, source, template }
  navigate(props.kind, 'new')
}
function remember(id, photoCopy) {
  // Drop both the old file descriptor and its bytes on a successful copy.
  // Keep the desk mounted so a pending Share dialog still targets this copy.
  if (photoCopy && props.kind === 'photoeditor') view.value = { key: view.value.key, ...photoCopy }
  if (props.active) navigate(props.kind, id, true)
}
function previous() {
  if (desk.value?.busy) return
  navigate(props.kind)
}
async function load(path) {
  pending?.abort()
  pending = new AbortController()
  const { signal } = pending
  warning.value = ''
  loading.value = false
  view.value = null
  if (!path) return
  if (path === 'new') {
    view.value = { key: ++sequence, ...(draft || { source: null, file: null }) }
    draft = null
    return
  }
  loading.value = true
  try {
    const opened = fileId(path)
      ? await openDocument(props.kind, path, signal)
      : await openVersion(props.kind, path, signal)
    if (!signal.aborted) view.value = { key: ++sequence, ...opened }
  } catch (error) {
    if (!signal.aborted) warning.value = errorMessage(error)
  } finally {
    if (!signal.aborted) loading.value = false
  }
}
function confirm() {
  const next = discard.value
  discard.value = null
  if (next !== null) void load(next)
}
function stay() {
  discard.value = null
  remember(desk.value?.path || 'new')
}
watch(
  () => [props.active, props.path],
  ([active, path], old) => {
    if (!active) return
    const current = desk.value?.path
    if (current) {
      if (current === path) return
      if ((!path && !old?.[0]) || desk.value.busy) {
        remember(current)
        return
      }
      if (desk.value.unsaved) {
        discard.value = path
        return
      }
    }
    void load(path)
  },
  { immediate: true },
)
function protect(event) {
  if (!desk.value?.unsaved && !desk.value?.busy) return
  event.preventDefault()
  event.returnValue = true
}
onMounted(() => window.addEventListener('beforeunload', protect))
onBeforeUnmount(() => {
  pending?.abort()
  window.removeEventListener('beforeunload', protect)
})
</script>
<template>
  <div class="oe-window" :data-kind="kind">
    <div v-if="loading" class="oe-center" role="status"><LoaderCircle class="oe-spin" />{{ t('Bestand openen…') }}</div>
    <div v-else-if="warning" class="oe-center" role="alert">
      <FileWarning /><span>{{ warning }}</span>
      <div>
        <button class="oe-btn" @click="previous">{{ editorLabel(kind) }}</button>
        <button class="oe-btn oe-primary" @click="load(path)">{{ t('Opnieuw proberen') }}</button>
      </div>
    </div>
    <DocumentDesk
      v-else-if="view"
      :key="view.key"
      ref="desk"
      :kind="kind"
      :active="active"
      :opened="view"
      :surface="surface"
      @saved="remember"
      @back="previous"
      @reload="load($event)"
    />
    <EditorLibrary
      v-else
      :kind="kind"
      :active="active"
      @open="navigate(kind, $event)"
      @create="next(null, $event)"
      @import="next($event)"
    />
    <EditorDialog v-if="discard !== null && active" :title="t('Niet-opgeslagen wijzigingen')" @close="stay">
      <p>{{ t('Als je dit bestand sluit, gaan je niet-opgeslagen wijzigingen verloren.') }}</p>
      <footer>
        <button class="oe-btn" @click="confirm">{{ t('Wijzigingen weggooien') }}</button><button
          autofocus
          class="oe-btn oe-primary"
          @click="stay"
        >
          {{ t('Verder bewerken') }}
        </button>
      </footer>
    </EditorDialog>
  </div>
</template>
