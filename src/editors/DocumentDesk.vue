<script setup>
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, toRef } from 'vue'
import { X, RefreshCw } from '@lucide/vue'
import DocumentBar from './DocumentBar.vue'
import AccessNotice from './AccessNotice.vue'
import { t } from '../shared/i18n.js'
import { home } from '../shared/nextcloud.js'
import { startFileTask } from '../shared/task-draft.js'
import BoardConflict from './BoardConflict.vue'
import HistoryDialog from './HistoryDialog.vue'
import { errorMessage, parent } from './documents.js'
import { useDocumentSave } from './useDocumentSave.js'
import { useBoardSync } from './useBoardSync.js'
import { useFileAccess } from './useFileAccess.js'
import { useEditorPort } from './useEditorPort.js'
import FilePicker from './FilePicker.vue'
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
const bar = ref(null)
const title = computed(() => bar.value?.title)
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
const archived = props.opened.archived
const readOnly = computed(() => !!file.value && !file.value.editable)
const state = {
  active: engaged,
  file,
  surface: editor,
  dirty,
  busy,
  revoked,
  suspended,
  signal,
  ready,
  problem,
  readOnly,
}
const sync = useBoardSync(state)
const { cursors, conflict } = sync
const verify = useFileAccess({ ...state, board, archived })
const { modal, converted, filename, copyName, requestSave, save, share, close } = useDocumentSave({
  props,
  state,
  sync,
  verify,
  onSaved: (id, photoCopy) => emit('saved', id, photoCopy),
})
const path = computed(() => file.value?.id || props.opened.history || 'new')
const photoPaused = computed(() => photo && readOnly.value && dirty.value)
const savedBoard = computed(() => board && !!file.value)
const unsaved = computed(() => !revoked.value && (dirty.value || draft.value))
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
onBeforeUnmount(() => controller.abort())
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
    <DocumentBar
      v-if="!suspended"
      ref="bar"
      :kind="kind"
      :filename="filename"
      :file="file"
      :session="sync"
      :active="engaged"
      :busy="busy"
      :ready="ready"
      :read-only="readOnly"
      :dirty="dirty"
      :draft="draft"
      :archived="!!archived"
      :converted="converted"
      @back="emit('back')"
      @share="share"
      @save="requestSave()"
      @copy="requestSave(true)"
      @history="modal = 'history'"
    />
    <BoardConflict
      v-if="engaged && conflict"
      :conflict="conflict"
      :read-only="readOnly"
      @resolve="sync.resolve"
      @copy="requestSave(true)"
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
      <button v-if="file && dirty && !photo" class="oe-btn" @click="requestSave(true)">{{ t('Kopie opslaan') }}</button>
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
