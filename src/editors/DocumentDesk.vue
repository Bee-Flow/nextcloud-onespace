<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, toRef, watch } from 'vue'
import {
  ArrowLeft,
  Users,
  CloudCheck,
  CloudOff,
  Save,
  Copy,
  X,
  RefreshCw,
  LockKeyhole,
  LoaderCircle,
} from '@lucide/vue'
import AccessNotice from './AccessNotice.vue'
import { t } from '../shared/i18n.js'
import { home } from '../shared/nextcloud.js'
import { startFileTask } from '../shared/task-draft.js'
import BoardConflict from './BoardConflict.vue'
import HistoryDialog from './HistoryDialog.vue'
import { editorLabel } from '../shared/editor-types.js'
import { displayName, checkSource, errorMessage, fileStem, formats, parent, untitled } from './documents.js'
import { storeFile } from './files.js'
import { useBoardSync } from './useBoardSync.js'
import { useFileAccess } from './useFileAccess.js'
import { useEditorPort } from './useEditorPort.js'
import DocumentMenu from './DocumentMenu.vue'
import FilePicker from './FilePicker.vue'
import BoardWorkshop from './BoardWorkshop.vue'
import ShareDialog from './ShareDialog.vue'

const props = defineProps({
  kind: { type: String, required: true },
  active: Boolean,
  opened: { type: Object, required: true },
  surface: { type: Object, required: true },
})
const emit = defineEmits(['back', 'saved', 'reload'])
const board = props.kind === 'whiteboards'
const photo = props.kind === 'photoeditor'
const controller = new AbortController()
const { signal } = controller
const file = shallowRef(props.opened.file)
const editor = ref(null)
const title = ref(null)
const suspended = ref(false)
const draft = ref(false)
const visible = toRef(props, 'active')
const engaged = computed(() => visible.value && !suspended.value)
const ready = ref(false)
const busy = ref(false)
const dirty = ref(false)
const problem = ref('')
const failed = ref('')
const revoked = ref(false)
const modal = ref('')
const afterSave = ref('')
const archived = props.opened.archived
const converted = ref(
  !!archived || photo || (!!file.value && !file.value.name.toLowerCase().endsWith(formats[props.kind].suffix)),
)
const filename = computed(
  () => file.value?.name || props.opened.source?.name || untitled(props.kind) + formats[props.kind].suffix,
)
const copyName = computed(() => {
  const base = fileStem(filename.value) || untitled(props.kind)
  return file.value ? t('{name} - kopie', { name: base }) : base
})
const state = { active: engaged, file, surface: editor, dirty, busy, revoked, suspended, signal }
const sync = useBoardSync(state)
const { cursors, saving, conflict } = sync
const verify = useFileAccess({ ...state, board, archived, problem })
const readOnly = computed(() => !!file.value && !file.value.editable)
const path = computed(() => file.value?.id || props.opened.history || 'new')
const photoPaused = computed(() => photo && readOnly.value && dirty.value)
const savedBoard = computed(() => board && !!file.value)
const unsaved = computed(() => !revoked.value && (dirty.value || draft.value))
const status = computed(() => {
  if (readOnly.value) return t('Alleen-lezen')
  if (busy.value || saving.value) return t('Opslaan…')
  if (!ready.value) return t('Bestand openen…')
  if (conflict.value || sync.problem.value) return t('Synchronisatie gepauzeerd')
  if (!file.value) return archived ? t('Kopie van eerdere versie') : t('Nog niet opgeslagen')
  if (dirty.value) return t('Niet opgeslagen')
  if (savedBoard.value) return t('Automatisch opgeslagen')
  if (converted.value) return t('Origineel behouden')
  return t('Opgeslagen')
})
const alive = computed(
  () =>
    ready.value &&
    engaged.value &&
    !draft.value &&
    !modal.value &&
    !busy.value &&
    !failed.value &&
    !revoked.value &&
    !conflict.value &&
    !sync.problem.value,
)
const changed = useEditorPort({ kind: props.kind, anchor: title, editor, alive, readOnly, filename, verify, signal })

async function initialize() {
  await nextTick()
  if (!editor.value || signal.aborted) return
  if (board) sync.initialize()
  ready.value = true
  if (props.opened.template) {
    try {
      const result = await editor.value.execute(board ? 'board.template' : 'diagram.template', {
        name: props.opened.template,
      })
      if (result?.ok === false) problem.value = result.error
    } catch (error) {
      problem.value = errorMessage(error)
    }
  }
}
function edited(value) {
  dirty.value = value
  changed()
}
function close() {
  if (busy.value) return
  modal.value = ''
  afterSave.value = ''
  problem.value = ''
}
function start(copy = false, after = '') {
  if (!ready.value || !engaged.value || busy.value || revoked.value) return
  if (photo && editor.value.context().pending) {
    problem.value = t('Pas de huidige fotobewerking toe of annuleer deze voordat je opslaat.')
    return
  }
  afterSave.value = after
  problem.value = ''
  if (copy || !file.value || converted.value || readOnly.value || conflict.value) modal.value = 'save'
  else if (board) void sync.flush(true)
  else void save(file.value.path)
}
async function save(target) {
  if (!engaged.value || !ready.value || busy.value || revoked.value) return
  busy.value = true
  problem.value = ''
  try {
    if (board) await sync.idle()
    if (signal.aborted || revoked.value) return
    if (modal.value === 'save' && (file.value || archived) && !(await verify({ copy: true }))) return
    const blob = await (board ? editor.value.serializeCopy() : editor.value.serialize())
    checkSource(props.kind, target.split('/').pop(), blob.size)
    const result = await storeFile(target, blob, modal.value === 'save' ? null : file.value, signal)
    if (signal.aborted) return
    if (board) sync.reset(result, editor.value.acceptCopy())
    else {
      file.value = result
      dirty.value = false
      // Reset and Undo in the saved PNG must never reopen the old image.
      if (photo) ready.value = false
      else editor.value.saved()
    }
    converted.value = photo
    modal.value = afterSave.value
    afterSave.value = ''
    emit('saved', result.id, photo ? { file: result, source: blob } : null)
  } catch (error) {
    if (!signal.aborted) {
      if (error.cause === 401) {
        problem.value = ''
        suspended.value = true
      } else problem.value = errorMessage(error)
    }
  } finally {
    busy.value = false
  }
}
async function share() {
  if (!file.value || (dirty.value && !board) || (photo && editor.value.context().pending)) {
    start(true, 'share')
    return
  }
  if (board && (dirty.value || saving.value)) await sync.flush(true)
  if (!engaged.value || busy.value || dirty.value || conflict.value || sync.problem.value || revoked.value) return
  if (await verify()) modal.value = 'share'
}
async function resume() {
  if (busy.value || !suspended.value) return
  busy.value = true
  try {
    await verify()
    if (!suspended.value && board) await nextTick()
  } finally {
    busy.value = false
  }
  if (!suspended.value && board) void sync.flush(true)
}
function keys(event) {
  if (!engaged.value || !ready.value || modal.value || event.defaultPrevented) return
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's' && !event.altKey) {
    event.preventDefault()
    if (!readOnly.value && !conflict.value) start(event.shiftKey)
  }
}
watch(engaged, (visible) => {
  if (!visible) close()
})
onMounted(() => window.addEventListener('keydown', keys))
onBeforeUnmount(() => {
  controller.abort()
  window.removeEventListener('keydown', keys)
})
defineExpose({ path, unsaved, busy })
</script>
<template>
  <AccessNotice
    v-if="revoked || failed || suspended"
    :kind="kind"
    :revoked="revoked"
    :failed="failed"
    :busy="busy"
    :retry="!!file && !dirty"
    @back="emit('back')"
    @reload="emit('reload', path)"
    @resume="resume"
  />
  <template v-if="!revoked && !failed">
    <div v-if="!suspended" class="oe-bar">
      <button
        class="oe-btn oe-square"
        :disabled="busy"
        :aria-label="t('Terug naar {app}', { app: editorLabel(kind) })"
        :title="editorLabel(kind)"
        @click="emit('back')"
      >
        <ArrowLeft />
      </button>
      <div ref="title" class="oe-identity" :title="displayName(filename) + ' · ' + status">
        <strong>{{ displayName(filename) }}</strong>
        <span role="status">
          <LockKeyhole v-if="readOnly" /><LoaderCircle v-else-if="busy || saving" class="oe-spin" />
          <CloudOff v-else-if="conflict || sync.problem.value" /><CloudCheck
            v-else-if="file && !dirty && ready && !converted"
          />
          {{ status }}
        </span>
      </div>
      <BoardWorkshop v-if="savedBoard" :session="sync" :file="file" :active="engaged" />
      <button
        v-if="ready"
        class="oe-btn"
        :class="savedBoard ? 'oe-primary' : 'oe-secondary'"
        :disabled="busy || photoPaused || !!conflict || !!sync.problem.value"
        :aria-label="t('Delen')"
        :title="!file ? t('Eerst opslaan en daarna delen') : t('Delen')"
        @click="share"
      >
        <Users /><span>{{ t('Delen') }}</span>
      </button>
      <button
        v-if="!savedBoard && !readOnly"
        class="oe-btn oe-primary"
        :aria-label="converted ? t('Kopie opslaan') : t('Opslaan')"
        :disabled="!ready || busy || (file && !dirty && !converted)"
        @click="start()"
      >
        <Copy v-if="converted" /><Save v-else /><span>{{ converted ? t('Kopie opslaan') : t('Opslaan') }}</span>
      </button>
      <DocumentMenu
        v-if="ready && file && engaged"
        :id="file.id"
        :can-copy="(!readOnly && (savedBoard || !converted)) || (!photo && readOnly && (dirty || draft))"
        :busy="busy"
        @copy="start(true)"
        @history="modal = 'history'"
      />
    </div>
    <BoardConflict
      v-if="engaged && conflict"
      :conflict="conflict"
      :read-only="readOnly"
      @resolve="sync.resolve"
      @copy="start(true)"
    />
    <div v-if="engaged && photoPaused" class="oe-warning" role="alert">
      <span>{{
        t(
          'Je kunt deze foto nu alleen bekijken. Laat het tabblad open om je wijzigingen te behouden tot je weer mag bewerken.',
        )
      }}</span>
      <button class="oe-btn" @click="verify()"><RefreshCw />{{ t('Opnieuw proberen') }}</button>
    </div>
    <div v-if="!suspended && (sync.problem.value || (problem && !modal))" class="oe-warning" role="alert">
      <span>{{ sync.problem.value || problem }}</span>
      <button v-if="sync.problem.value" class="oe-btn" @click="sync.flush(true)">
        <RefreshCw />{{ t('Opnieuw proberen') }}
      </button>
      <button v-if="file && dirty && !photo" class="oe-btn" @click="start(true)">{{ t('Kopie opslaan') }}</button>
      <button v-if="!sync.problem.value" class="oe-btn oe-square" :aria-label="t('Sluiten')" @click="problem = ''">
        <X />
      </button>
    </div>
    <div v-show="!suspended" class="oe-workarea" :inert="busy || suspended">
      <component
        :is="surface"
        ref="editor"
        :source="opened.source"
        :filename="filename"
        :read-only="readOnly || !!conflict"
        :active="engaged"
        v-bind="
          board
            ? {
                peers: cursors,
                actor: home.editors?.actor,
                displayName: home.name,
                canCreateTask: alive && !!file,
                facilitated: savedBoard && sync.available.value,
              }
            : {}
        "
        @ready="initialize"
        @task="(text) => board && file && alive && startFileTask(text, file.id)"
        @draft="draft = $event"
        @dirty="edited"
        @error="failed = $event"
        @converted="converted = true"
        @patch="sync.patch"
        @viewport="sync.viewport"
        @unfollow="sync.follow(null)"
        @pointer="sync.pointer"
      />
    </div>
    <FilePicker
      v-if="modal === 'save' && engaged"
      :kind="kind"
      :name="copyName"
      :location="parent(file?.path)"
      :error="problem"
      :busy="busy"
      @close="close"
      @save="save"
      @reset="problem = ''"
    />
    <HistoryDialog v-else-if="modal === 'history' && file && engaged" :kind="kind" :file="file" @close="close" />
    <ShareDialog v-else-if="modal === 'share' && file && engaged" :kind="kind" :file="file" @close="close" />
  </template>
</template>
