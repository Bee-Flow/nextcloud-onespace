<script setup>
import { ExternalLink, Puzzle } from '@lucide/vue'
import { t } from '../../shared/i18n.js'
import { home } from '../../shared/nextcloud.js'
import ThemePicker from './ThemePicker.vue'

defineProps({ disabled: Boolean })
const settings = defineModel({ type: Object, required: true })
defineEmits(['preview'])

const groups = [
  {
    label: t('Start'),
    fields: [
      { key: 'start', label: t('OneSpace als startpagina na inloggen') },
      { key: 'resume', label: t('Verder werken tonen') },
      { key: 'compact', label: t('Compacte bestandslijst') },
    ],
  },
  {
    label: t('Appbalk'),
    fields: [
      { key: 'enabled', label: t('OneSpace ook in andere apps gebruiken') },
      { key: 'preload', label: t('Veelgebruikte apps vooraf laden') },
    ],
  },
]
</script>

<template>
  <ThemePicker
    :model-value="settings.theme"
    :label="t('Kleurthema')"
    :disabled="disabled"
    @update:model-value="$emit('preview', $event)"
  />
  <fieldset v-for="group in groups" :key="group.label" class="wp-settings-group" :disabled="disabled">
    <legend>{{ group.label }}</legend>
    <label v-for="field in group.fields" :key="field.key" class="wp-checkbox">
      <input
        type="checkbox"
        :checked="settings[field.key]"
        :disabled="disabled || (field.key === 'preload' && !settings.enabled)"
        :aria-describedby="field.key === 'preload' ? 'wp-preload-help' : undefined"
        @change="settings = { ...settings, [field.key]: $event.target.checked }"
      />
      {{ field.label }}
    </label>
  </fieldset>
  <p id="wp-preload-help">
    {{
      settings.preload && settings.enabled
        ? t(
            'Op een snelle verbinding kan OneSpace Start, Bestanden, Mail en Agenda alvast openen als je even niets doet.',
          )
        : t('Wissel via de vaste appbalk tussen je geopende apps. Je keuze geldt alleen voor jouw account.')
    }}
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
