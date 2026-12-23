<script setup>
import { t } from '../../shared/i18n.js'
import { ref, computed } from 'vue'
import { Paperclip, Upload, MessageSquare, Pencil, Send, Trash2, Download } from '@lucide/vue'
import { fileSize } from '../../shared/file-size.js'
import { time } from '../../shared/dates.js'
import { usePlan } from '../model.js'
import Avatar from '../components/UserAvatar.vue'
import Markdown from '../components/MarkdownText.vue'
const props = defineProps({ card: Object, canEdit: Boolean })
const p = usePlan(),
  chooser = ref(),
  text = ref(''),
  id = ref(''),
  comment = ref(),
  before = ref('')
const files = ref([]),
  uploading = ref(false),
  retry = ref()
const dirty = computed(() => Boolean(text.value.trim()) || files.value.length > 0)
async function postApproved(value) {
  if (text.value || id.value || dirty.value || uploading.value || !props.canEdit || p.busy || !p.active || !value)
    return false
  const cardId = props.card.id
  const result = await p.change('comment.create', { cardId, text: value }, t('Reactie geplaatst'))
  return (
    !!result && p.cardById(cardId)?.comments.some((c) => c.id === result.id && c.user === p.uid && c.text === value)
  )
}
function focusDraft() {
  const target = files.value.length ? retry.value : comment.value
  target?.focus()
}
defineExpose({ dirty, uploading, postApproved, focusDraft })
function reset() {
  text.value = ''
  before.value = ''
  id.value = ''
  p.error = ''
}
function edit(m) {
  id.value = m.id
  text.value = m.text
  before.value = m.text
  comment.value?.focus()
}
async function post() {
  if (!text.value.trim() || p.busy) return
  if (id.value && props.card.comments.find((m) => m.id === id.value)?.text !== before.value) {
    p.error = t('De reactie is gewijzigd. Kopieer je tekst en open de reactie opnieuw.')
    return
  }
  const action = id.value ? 'comment.update' : 'comment.create'
  const result = await p.change(
    action,
    { cardId: props.card.id, id: id.value, text: text.value.trim() },
    id.value ? t('Reactie opgeslagen') : t('Reactie geplaatst'),
  )
  if (result) reset()
}
function remove(m, kind) {
  const file = kind === 'file'
  p.confirm(
    file ? t('Bijlage verwijderen?') : t('Reactie verwijderen?'),
    file
      ? t('‘{name}’ wordt definitief verwijderd.', { name: m.name })
      : t('Deze reactie wordt definitief verwijderd.'),
    t('Verwijderen'),
    async () => {
      const result = await p.change(
        kind + '.delete',
        { cardId: props.card.id, id: m.id },
        file ? t('Bijlage verwijderd') : t('Reactie verwijderd'),
      )
      if (result && id.value === m.id) reset()
      return result
    },
  )
}
async function upload() {
  uploading.value = true
  try {
    while (files.value.length) {
      if (!(await p.file(props.card.id, files.value[0]))) return
      files.value.shift()
    }
    p.notify(t('Bijlagen bijgewerkt'))
  } finally {
    uploading.value = false
  }
}
function select(e) {
  files.value = Array.from(e.target.files)
  e.target.value = ''
  if (files.value.length) upload()
}
</script>
<template>
  <section class="pl-section" data-section="files" tabindex="-1">
    <div class="pl-line">
      <h3>
        <Paperclip />{{ t('Bijlagen') }} <span class="pl-count">{{ card.attachments.length }}</span>
      </h3>
      <template v-if="canEdit">
        <input ref="chooser" :aria-label="t('Bestanden kiezen')" type="file" multiple hidden @change="select" />
        <button type="button" class="pl-link" :disabled="p.busy || uploading" @click="chooser.click()">
          <Upload />{{ t('Uploaden') }}
        </button>
      </template>
    </div>
    <div v-for="file in card.attachments" :key="file.id" class="pl-line">
      <button class="pl-link pl-file" :title="file.name" type="button" @click="p.fetchFile(file)">
        <Download /><span class="pl-truncate">{{ file.name }}</span>
      </button>
      <span class="pl-muted">{{ fileSize(file.size) }}</span>
      <button
        v-if="canEdit"
        type="button"
        class="pl-icon"
        :aria-label="t('{name} verwijderen', { name: file.name })"
        @click="remove(file, 'file')"
      >
        <Trash2 />
      </button>
    </div>
    <p v-if="canEdit && !card.attachments.length" class="pl-muted">{{ t('Maximaal 20 MB per bestand.') }}</p>
    <div v-if="files.length" class="pl-line">
      <span class="pl-truncate">{{ uploading ? t('Uploaden…') : t('Nog te uploaden') }} {{ files[0].name }}</span>
      <button v-if="!uploading" ref="retry" type="button" class="pl-link" @click="upload">{{ t('Opnieuw') }}</button>
      <button v-if="!uploading" type="button" class="pl-link" @click="files = []">{{ t('Annuleren') }}</button>
    </div>
  </section>
  <section class="pl-section" data-section="comments" tabindex="-1">
    <h3>
      <MessageSquare />{{ t('Reacties') }} <span class="pl-count">{{ card.comments.length }}</span>
    </h3>
    <div v-for="m in card.comments" :key="m.id" class="pl-comment">
      <Avatar :uid="m.user" :name="m.author" />
      <div>
        <div class="pl-line">
          <strong>{{ m.author || p.nameOf(m.user) }}</strong>
          <span v-if="m.imported" class="pl-chip">{{ t('Geïmporteerd') }}</span>
          <span class="pl-muted"
            >{{ time(m.created) }}{{ m.updated && m.updated > m.created ? ' · ' + t('bewerkt') : '' }}</span
          >
          <template v-if="canEdit && (p.manage || m.user === p.uid)">
            <button
              type="button"
              class="pl-icon"
              v-if="m.user === p.uid"
              :disabled="!!text.trim() && id !== m.id"
              :title="t('Reactie bewerken')"
              @click="edit(m)"
            >
              <Pencil />
            </button>
            <button type="button" class="pl-icon" :title="t('Reactie verwijderen')" @click="remove(m, 'comment')">
              <Trash2 />
            </button>
          </template>
        </div>
        <Markdown :text="m.text" />
      </div>
    </div>
    <div v-if="canEdit" class="pl-reply">
      <textarea
        ref="comment"
        data-pl-field="comment"
        v-model="text"
        :disabled="p.busy"
        rows="3"
        maxlength="10000"
        :aria-label="id ? t('Reactie bewerken') : t('Nieuwe reactie')"
        :placeholder="t('Schrijf een reactie…')"
        @keydown.stop.ctrl.enter.prevent="post"
        @keydown.stop.meta.enter.prevent="post"
      />
      <div class="pl-line">
        <span class="pl-muted">{{ t('Markdown') }}</span>
        <button type="button" class="pl-link" v-if="id" @click="reset">{{ t('Annuleren') }}</button>
        <button type="button" class="pl-alt" :disabled="p.busy || !text.trim()" @click="post">
          <Send />{{ id ? t('Opslaan') : t('Plaatsen') }}
        </button>
      </div>
    </div>
  </section>
</template>
