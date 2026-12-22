<script setup>
import { reactive, ref, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { ExternalLink, Puzzle, X } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { appUrl, home, request } from '../shared/nextcloud.js'
import { openResource } from '../shared/navigate.js'
import { applyTheme } from '../shared/theme.js'
import ThemePicker from './ThemePicker.vue'
import { create, openFile } from './files.js'

const props = defineProps({ settings: Object })
const emit = defineEmits(['saved', 'message', 'created'])
const dialog = ref(null)
const mode = ref('')
const title = ref('')
const name = ref('')
const link = ref(null)
const error = ref('')
const saving = ref(false)
const draft = reactive({})
function show(type, heading, value = '') {
  if (saving.value) return
  name.value = value
  error.value = ''
  title.value = heading
  mode.value = type
  Object.assign(draft, props.settings)
  nextTick(() => {
    dialog.value.showModal()
    if (type !== 'preferences') link.value?.focus()
    if (type === 'copy') link.value?.select()
  })
}
function previewTheme(theme) {
  draft.theme = theme
  applyTheme(document, theme)
  window.dispatchEvent(new CustomEvent('wp:theme-preview', { detail: theme }))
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
async function submit() {
  if (saving.value) return
  error.value = ''
  if (mode.value === 'copy') return dialog.value.close()
  saving.value = true
  try {
    if (mode.value === 'preferences') {
      const submitted = { ...draft }
      const layoutChanged = submitted.enabled !== props.settings.enabled
      await request(appUrl('layout'), 'PUT', {
        ...submitted,
        start: submitted.start === props.settings.start ? undefined : submitted.start,
      })

      emit('saved', submitted)
      window.dispatchEvent(
        new CustomEvent('wp:preference-saved', {
          detail: { enabled: submitted.enabled, preload: submitted.preload, theme: submitted.theme },
        }),
      )
      dialog.value.close()
      emit(
        'message',
        layoutChanged
          ? t('Weergave opgeslagen. Vernieuw de pagina om alle apps bij te werken.')
          : t('Weergave opgeslagen'),
      )
      return
    }
    const filename = name.value.trim()
    if (!filename || filename.startsWith('.') || /[\\/]/.test(filename)) {
      error.value = t('Kies een naam zonder schuine strepen of een punt aan het begin.')
      return
    }
    const resource = await create(mode.value, filename)
    dialog.value.close()
    openResource(resource)
    emit('created')
  } catch (e) {
    if (mode.value === 'preferences' && !dialog.value.open) {
      window.dispatchEvent(new Event('wp:preference-failed'))
      return
    }
    error.value =
      mode.value === 'preferences'
        ? t('Opslaan is niet gelukt.')
        : [403, 405, 412].includes(e.cause)
          ? t('Deze naam is al in gebruik of je hebt geen schrijfrechten. Probeer een andere naam.')
          : t('Aanmaken is niet gelukt. Controleer de naam en je verbinding.')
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
    <form @submit.prevent="submit">
      <div class="wp-heading">
        <h3 id="wp-title">{{ title }}</h3>
        <button type="button" :aria-label="t('Sluiten')" :disabled="saving" @click="dialog.close()"><X /></button>
      </div>
      <template v-if="mode === 'preferences'">
        <ThemePicker
          :model-value="draft.theme"
          :label="t('Kleurthema')"
          :disabled="saving"
          @update:model-value="previewTheme"
        />
        <label class="wp-checkbox"
          ><input type="checkbox" v-model="draft.start" :disabled="saving" />{{
            t('OneSpace als startpagina na inloggen')
          }}</label
        >
        <label class="wp-checkbox"
          ><input type="checkbox" v-model="draft.resume" :disabled="saving" />{{ t('Verder werken tonen') }}</label
        >
        <label class="wp-checkbox"
          ><input type="checkbox" v-model="draft.compact" :disabled="saving" />{{ t('Compacte bestandslijst') }}</label
        >
        <label class="wp-checkbox"
          ><input type="checkbox" v-model="draft.enabled" :disabled="saving" />{{
            t('OneSpace ook in andere apps gebruiken')
          }}</label
        >
        <label class="wp-checkbox"
          ><input type="checkbox" v-model="draft.preload" :disabled="saving || !draft.enabled" />{{
            t('Veelgebruikte apps vooraf laden')
          }}</label
        >
        <p v-if="draft.preload && draft.enabled">
          {{
            t(
              'Op een snelle verbinding kan OneSpace Start, Bestanden, Mail en Agenda alvast openen als je even niets doet.',
            )
          }}
        </p>
        <p v-else>
          {{ t('Wissel via de vaste appbalk tussen je geopende apps. Je keuze geldt alleen voor jouw account.') }}
        </p>
        <a
          v-if="home.extensionsUrl"
          class="wp-extensions-link"
          :href="home.extensionsUrl"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Puzzle :size="17" /> {{ t('Extensies beheren') }} <ExternalLink :size="14" />
        </a>
      </template>
      <template v-else>
        <label for="wp-name">{{ mode === 'copy' ? t('Alleen voor mensen met toegang') : t('Naam') }}</label>
        <div class="wp-input">
          <input
            ref="link"
            v-model="name"
            id="wp-name"
            required
            :readonly="saving || mode === 'copy'"
            autocomplete="off"
          />
          <span v-if="mode.startsWith('.') && !name.toLowerCase().endsWith(mode)">{{ mode }}</span>
        </div>
        <p v-if="mode !== 'copy'">{{ t('Wordt opgeslagen in Mijn bestanden.') }}</p>
      </template>
      <p v-if="error" class="wp-error" role="alert">{{ error }}</p>
      <div class="wp-buttons">
        <button v-if="mode !== 'copy'" type="button" :disabled="saving" @click="dialog.close()">
          {{ t('Annuleren') }}
        </button>
        <button class="wp-primary" type="submit" :disabled="saving">
          {{ mode === 'preferences' ? t('Opslaan') : mode === 'copy' ? t('Sluiten') : t('Maken') }}
        </button>
      </div>
    </form>
  </dialog>
</template>
