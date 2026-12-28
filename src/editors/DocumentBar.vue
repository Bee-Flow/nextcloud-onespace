<script setup>
import { computed, ref } from 'vue'
import { ArrowLeft, Users, CloudCheck, CloudOff, Save, Copy, Circle, LockKeyhole, LoaderCircle } from '@lucide/vue'
import { editorLabel } from '../shared/editor-types.js'
import { t } from '../shared/i18n.js'
import { displayName } from './documents.js'
import DocumentMenu from './DocumentMenu.vue'
import BoardWorkshop from './BoardWorkshop.vue'

const props = defineProps({
  kind: { type: String, required: true },
  filename: { type: String, required: true },
  file: Object,
  session: { type: Object, required: true },
  active: Boolean,
  busy: Boolean,
  ready: Boolean,
  readOnly: Boolean,
  dirty: Boolean,
  draft: Boolean,
  archived: Boolean,
  converted: Boolean,
})
const emit = defineEmits(['back', 'share', 'save', 'copy', 'history'])
const title = ref(null)
const photo = props.kind === 'photoeditor'
const savedBoard = computed(() => props.kind === 'whiteboards' && !!props.file)
const paused = computed(() => !!props.session.conflict.value || !!props.session.problem.value)
const name = computed(() => displayName(props.filename))
const saveLabel = computed(() => (props.converted ? t('Kopie opslaan') : t('Opslaan')))
const status = computed(() => {
  if (props.readOnly) return t('Alleen-lezen')
  if (props.busy || props.session.saving.value) return t('Opslaan…')
  if (!props.ready) return t('Bestand openen…')
  if (paused.value) return t('Synchronisatie gepauzeerd')
  if (!props.file) return props.archived ? t('Kopie van eerdere versie') : t('Nog niet opgeslagen')
  if (props.dirty) return t('Niet opgeslagen')
  if (savedBoard.value) return t('Automatisch opgeslagen')
  if (props.converted) return t('Origineel behouden')
  return t('Opgeslagen')
})
defineExpose({ title })
</script>
<template>
  <div class="oe-bar">
    <button
      class="oe-btn oe-square"
      :disabled="busy"
      :aria-label="t('Terug naar {app}', { app: editorLabel(kind) })"
      :title="editorLabel(kind)"
      @click="emit('back')"
    >
      <ArrowLeft />
    </button>
    <div ref="title" class="oe-identity" :title="name + ' · ' + status">
      <strong>{{ name }}</strong>
      <span role="status">
        <LockKeyhole v-if="readOnly" /><LoaderCircle v-else-if="busy || session.saving.value" class="oe-spin" />
        <CloudOff v-else-if="paused" /><CloudCheck v-else-if="file && !dirty && ready && !converted" />
        <Circle v-else-if="!file || dirty" class="oe-unsaved" />
        {{ status }}
      </span>
    </div>
    <BoardWorkshop v-if="savedBoard" :session="session" :file="file" :active="active" />
    <button
      v-if="ready"
      class="oe-btn"
      :class="savedBoard ? 'oe-primary' : 'oe-secondary'"
      :disabled="busy || paused || (photo && readOnly && dirty)"
      :aria-label="t('Delen')"
      :title="!file ? t('Eerst opslaan en daarna delen') : t('Delen')"
      @click="emit('share')"
    >
      <Users /><span>{{ t('Delen') }}</span>
    </button>
    <button
      v-if="!savedBoard && !readOnly"
      class="oe-btn oe-primary"
      :aria-label="saveLabel"
      :title="saveLabel"
      aria-keyshortcuts="Control+s Meta+s"
      :disabled="!ready || busy || (file && !dirty && !converted)"
      @click="emit('save')"
    >
      <Copy v-if="converted" /><Save v-else /><span>{{ saveLabel }}</span>
    </button>
    <DocumentMenu
      v-if="ready && file && active"
      :id="file.id"
      :can-copy="(!readOnly && (savedBoard || !converted)) || (!photo && readOnly && (dirty || draft))"
      :busy="busy"
      @copy="emit('copy')"
      @history="emit('history')"
    />
  </div>
</template>
