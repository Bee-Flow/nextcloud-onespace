<script setup>
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { ChevronRight, CornerLeftUp, Folder, Cloud, File, Save, Search, LoaderCircle } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { listFiles } from './files.js'
import { displayName, child, parent, formats, saveName, errorMessage } from './documents.js'
import EditorDialog from './EditorDialog.vue'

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
const filter = ref('')
const items = shallowRef([])
const pending = ref(false)
const warning = ref('')
const writable = ref(false)
const save = !!props.name
const target = computed(() => saveName(props.kind, filename.value))
const exists = computed(() => items.value.some((item) => item.name.toLowerCase() === target.value.toLowerCase()))
const enabled = computed(() => !props.busy && !pending.value && target.value && !exists.value && writable.value)
const matches = computed(() =>
  items.value.filter((item) => item.name.toLowerCase().includes(filter.value.toLowerCase().trim())),
)
const crumbs = computed(() => {
  const parts = folder.value.split('/').filter(Boolean)
  return parts.map((name, index) => ({ name, path: '/' + parts.slice(0, index + 1).join('/') })).slice(-3)
})
let current
async function refresh() {
  current?.abort()
  current = new AbortController()
  const { signal } = current
  items.value = []
  filter.value = ''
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
function choose(item) {
  if (item.folder) folder.value = child(folder.value, item.name)
  else if (!save) emit('open', item.id)
}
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
    <form @submit.prevent="confirm">
      <fieldset :disabled="busy">
        <div v-if="save" class="oe-save-row">
          <label for="oe-filename">{{ t('Bestandsnaam') }}</label>
          <div>
            <input
              id="oe-filename"
              v-model="filename"
              autofocus
              spellcheck="false"
              maxlength="255"
              @input="$emit('reset')"
              @focus="$event.target.select()"
            /><span>{{ formats[kind].suffix }}</span>
          </div>
        </div>
        <nav class="oe-crumbs" :aria-label="t('Locatie')">
          <button
            v-if="folder !== '/'"
            type="button"
            class="oe-btn oe-square"
            :aria-label="t('Map omhoog')"
            @click="folder = parent(folder)"
          >
            <CornerLeftUp />
          </button>
          <button type="button" class="oe-btn" @click="folder = '/'"><Cloud />{{ t('Mijn bestanden') }}</button>
          <template v-for="part of crumbs" :key="part.path"
            ><ChevronRight /><button type="button" class="oe-btn" :title="part.name" @click="folder = part.path">
              <span>{{ part.name }}</span>
            </button></template
          >
        </nav>
        <label v-if="items.length > 8" class="oe-filter"
          ><Search /><input
            v-model="filter"
            type="search"
            :placeholder="t('Zoeken in deze map')"
            :aria-label="t('Zoeken in deze map')"
        /></label>
        <div class="oe-picker" :aria-busy="pending">
          <p v-if="pending" role="status">{{ t('Laden…') }}</p>
          <div v-else-if="warning">
            <p role="alert">{{ warning }}</p>
            <button class="oe-btn" type="button" @click="refresh">{{ t('Opnieuw proberen') }}</button>
          </div>
          <p v-else-if="!matches.length">
            {{ save ? t('Geen andere bestanden van dit type in deze map.') : t('Geen geschikte bestanden gevonden.') }}
          </p>
          <template v-else>
            <button
              v-for="item of matches"
              :key="item.id"
              class="oe-btn"
              type="button"
              :disabled="save && !item.folder"
              :title="item.folder ? item.name : displayName(item.name)"
              @click="choose(item)"
            >
              <Folder v-if="item.folder" class="oe-folder" /><File v-else /><span>{{
                item.folder ? item.name : displayName(item.name)
              }}</span
              ><ChevronRight v-if="item.folder" />
            </button>
          </template>
        </div>
      </fieldset>
      <div v-if="save" class="oe-hint" aria-live="polite">
        <span v-if="error" role="alert">{{ error }}</span>
        <span v-else-if="!target">{{ t('Gebruik een geldige naam zonder schuine strepen.') }}</span>
        <span v-else-if="exists">{{ t('Deze naam bestaat al. Kies een andere naam.') }}</span>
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
        <button v-if="save" class="oe-btn oe-primary" type="submit" :disabled="!enabled">
          <LoaderCircle v-if="busy" class="oe-spin" /><Save v-else />{{ busy ? t('Opslaan…') : t('Opslaan') }}
        </button>
      </footer>
    </form>
  </EditorDialog>
</template>
