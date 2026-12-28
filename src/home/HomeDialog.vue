<script setup>
import { computed, ref, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { CircleAlert, X } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { openResource } from '../shared/navigate.js'
import { previewTheme, saveAppearance } from './dialogs/appearance.js'
import AppearanceFields from './dialogs/AppearanceFields.vue'
import { create, openFile } from './files.js'

const props = defineProps({ settings: Object })
const emit = defineEmits(['saved', 'message', 'created'])
const dialog = ref(null)
const mode = ref('')
const title = ref('')
const name = ref('')
const field = ref(null)
const error = ref('')
const saving = ref(false)
const draft = ref({})
const editingSettings = computed(() => mode.value === 'preferences')
const invalidName = ref(false)
const action = computed(() => {
  if (saving.value) return editingSettings.value ? t('Opslaan…') : t('Bezig…')
  if (mode.value === 'copy') return t('Sluiten')
  return editingSettings.value ? t('Opslaan') : t('Maken')
})

function clearError() {
  error.value = ''
  invalidName.value = false
}

function nameError(message) {
  error.value = message
  invalidName.value = true
  nextTick(() => field.value?.focus())
}

function show(type, heading, value = '') {
  if (saving.value) return
  name.value = value
  clearError()
  title.value = heading
  mode.value = type
  draft.value = { ...props.settings }
  nextTick(() => {
    dialog.value.showModal()
    if (type !== 'preferences') field.value?.focus()
    if (type === 'copy') field.value?.select()
  })
}
function chooseTheme(theme) {
  draft.value.theme = theme
  previewTheme(theme)
}
function closed() {
  if (mode.value === 'preferences') previewTheme(props.settings.theme)
  if (location.hash === '#weergave') history.replaceState(null, '', location.pathname + location.search)
}
function leaveHome({ detail }) {
  // The host rail is still reachable when Home is embedded in another app.
  if (detail.app !== 'home' && mode.value === 'preferences' && dialog.value.open) {
    previewTheme(props.settings.theme)
    dialog.value.close()
  }
}
function preferences(e) {
  if (!dialog.value.open && (location.hash === '#weergave' || e?.type === 'wp:preferences'))
    show('preferences', t('Weergave'))
}
async function copy(file) {
  const url = new URL(openFile(file.id), location.href).href
  try {
    await navigator.clipboard.writeText(url)
    emit('message', t('Interne link gekopieerd. Alleen mensen met toegang kunnen de link openen.'))
  } catch {
    show('copy', t('Interne link'), url)
  }
}
async function saveSettings() {
  const submitted = { ...draft.value }
  const layoutChanged = submitted.enabled !== props.settings.enabled
  await saveAppearance(submitted, props.settings)
  emit('saved', submitted)
  dialog.value.close()
  emit(
    'message',
    layoutChanged ? t('Weergave opgeslagen. Vernieuw de pagina om alle apps bij te werken.') : t('Weergave opgeslagen'),
  )
}

async function createFile() {
  const filename = name.value.trim()
  if (!filename || filename.startsWith('.') || /[\\/]/.test(filename)) {
    nameError(t('Kies een naam zonder schuine strepen of een punt aan het begin.'))
    return
  }
  const resource = await create(mode.value, filename)
  dialog.value.close()
  openResource(resource)
  emit('created')
}

async function submit() {
  if (saving.value) return
  clearError()
  if (mode.value === 'copy') return dialog.value.close()
  saving.value = true
  try {
    if (editingSettings.value) await saveSettings()
    else await createFile()
  } catch (e) {
    if (editingSettings.value) {
      if (!dialog.value.open) window.dispatchEvent(new Event('wp:preference-failed'))
      else error.value = t('Opslaan is niet gelukt.')
    } else if ([403, 405, 412].includes(e.cause)) {
      nameError(t('Deze naam is al in gebruik of je hebt geen schrijfrechten. Probeer een andere naam.'))
    } else {
      error.value = t('Aanmaken is niet gelukt. Controleer de naam en je verbinding.')
    }
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  preferences()
  window.addEventListener('wp:view', leaveHome)
  window.addEventListener('wp:preferences', preferences)
  window.addEventListener('hashchange', preferences)
})
onBeforeUnmount(() => {
  window.removeEventListener('wp:view', leaveHome)
  window.removeEventListener('wp:preferences', preferences)
  window.removeEventListener('hashchange', preferences)
})
defineExpose({ show, copy })
</script>
<template>
  <dialog
    ref="dialog"
    @keydown.esc.stop.prevent="!saving && dialog.close()"
    aria-labelledby="wp-title"
    @close="closed"
    @cancel="saving && $event.preventDefault()"
  >
    <form :aria-busy="saving" @submit.prevent="submit" @input="clearError">
      <div class="wp-heading">
        <h3 id="wp-title">{{ title }}</h3>
        <button type="button" :aria-label="t('Sluiten')" :disabled="saving" @click="dialog.close()"><X /></button>
      </div>
      <AppearanceFields v-if="editingSettings" v-model="draft" :disabled="saving" @preview="chooseTheme" />
      <template v-else>
        <label for="wp-name">{{ mode === 'copy' ? t('Alleen voor mensen met toegang') : t('Naam') }}</label>
        <div class="wp-input">
          <input
            ref="field"
            v-model="name"
            id="wp-name"
            required
            :aria-invalid="invalidName || undefined"
            :aria-describedby="invalidName ? 'wp-dialog-error' : mode === 'copy' ? undefined : 'wp-name-hint'"
            :readonly="saving || mode === 'copy'"
            autocomplete="off"
          />
          <span v-if="mode.startsWith('.') && !name.toLowerCase().endsWith(mode)">{{ mode }}</span>
        </div>
        <p v-if="mode !== 'copy'" id="wp-name-hint">{{ t('Wordt opgeslagen in Mijn bestanden.') }}</p>
      </template>
      <div class="wp-buttons">
        <p v-if="error" id="wp-dialog-error" class="wp-error" role="alert"><CircleAlert :size="18" />{{ error }}</p>
        <button v-if="mode !== 'copy'" type="button" :disabled="saving" @click="dialog.close()">
          {{ t('Annuleren') }}
        </button>
        <button class="wp-primary" type="submit" :disabled="saving">
          {{ action }}
        </button>
      </div>
    </form>
  </dialog>
</template>
