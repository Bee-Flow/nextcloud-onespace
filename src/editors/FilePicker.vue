<script setup>
import { computed, onBeforeUnmount, ref, shallowRef, useId, watch } from 'vue'
import { Save, LoaderCircle } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { listFiles } from './files.js'
import { child, formats, saveName, errorMessage } from './documents.js'
import EditorDialog from './EditorDialog.vue'
import FolderBrowser from './library/FolderBrowser.vue'

const props = defineProps({
  kind: { type: String, required: true },
  location: { type: String, default: '/' },
  name: { type: String, default: '' },
  busy: Boolean,
  error: { type: String, default: '' },
})
const emit = defineEmits(['open', 'save', 'close', 'reset'])
const folder = ref(props.location)
const filename = ref(props.name)
const id = 'oe-save-' + useId()
const items = shallowRef([])
const pending = ref(false)
const warning = ref('')
const writable = ref(false)
const save = !!props.name
const target = computed(() => saveName(props.kind, filename.value))
const exists = computed(() => items.value.some((item) => item.name.toLowerCase() === target.value.toLowerCase()))
const nameError = computed(() => {
  if (!target.value) return t('Gebruik een geldige naam zonder schuine strepen.')
  if (exists.value) return t('Deze naam bestaat al. Kies een andere naam.')
  return ''
})
const enabled = computed(() => !props.busy && !pending.value && !nameError.value && writable.value)
let current
async function refresh() {
  current?.abort()
  current = new AbortController()
  const { signal } = current
  items.value = []
  warning.value = ''
  writable.value = false
  pending.value = true
  emit('reset')
  try {
    const result = await listFiles(props.kind, folder.value, signal)
    if (signal.aborted) return
    items.value = result.items
    writable.value = result.writable
  } catch (error) {
    if (!signal.aborted) warning.value = errorMessage(error)
  } finally {
    if (!signal.aborted) pending.value = false
  }
}
watch(folder, refresh, { immediate: true })
onBeforeUnmount(() => current?.abort())
function confirm() {
  if (save && enabled.value) emit('save', child(folder.value, target.value))
}
</script>
<template>
  <EditorDialog
    :title="save ? t('Opslaan in Bestanden') : t('Openen vanuit Bestanden')"
    :busy="busy"
    @close="$emit('close')"
  >
    <fieldset :disabled="busy">
      <form v-if="save" :id="id" class="oe-save-row" @submit.prevent="confirm">
        <label :for="id + '-name'">{{ t('Bestandsnaam') }}</label>
        <div class="oe-name-field">
          <input
            :id="id + '-name'"
            v-model="filename"
            autofocus
            spellcheck="false"
            maxlength="255"
            :aria-invalid="!!nameError"
            :aria-describedby="id + '-suffix ' + id + (nameError ? '-error' : '-hint')"
            @input="$emit('reset')"
            @focus="$event.target.select()"
          />
          <span :id="id + '-suffix'">{{ formats[kind].suffix }}</span>
        </div>
        <div v-if="nameError" :id="id + '-error'" role="alert">{{ nameError }}</div>
      </form>
      <FolderBrowser
        v-model="folder"
        :items="items"
        :pending="pending"
        :warning="warning"
        :save="save"
        @open="$emit('open', $event)"
        @retry="refresh"
      />
    </fieldset>
    <div v-if="save" :id="id + '-hint'" class="oe-hint" aria-live="polite">
      <span v-if="error" role="alert">{{ error }}</span>
      <span v-else-if="!writable && !pending && !warning">{{ t('Kies een map waarin je mag schrijven.') }}</span>
      <span v-else-if="kind === 'whiteboards'">{{
        t('Na het opslaan worden wijzigingen automatisch gesynchroniseerd.')
      }}</span>
      <span v-else-if="kind === 'photoeditor'">{{
        t('Je gaat verder in de PNG-kopie met een lege bewerkingsgeschiedenis. Het origineel blijft behouden.')
      }}</span>
      <span v-else>{{ t('Het oorspronkelijke bestand blijft behouden.') }}</span>
    </div>
    <footer>
      <button class="oe-btn" type="button" :disabled="busy" @click="$emit('close')">{{ t('Annuleren') }}</button>
      <button v-if="save" class="oe-btn oe-primary" :form="id" type="submit" :disabled="!enabled">
        <LoaderCircle v-if="busy" class="oe-spin" /><Save v-else />{{ busy ? t('Opslaan…') : t('Opslaan') }}
      </button>
    </footer>
  </EditorDialog>
</template>
