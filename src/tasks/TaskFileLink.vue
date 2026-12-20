<script setup>
import { ExternalLink, Link2, Link2Off, Undo2 } from '@lucide/vue'
import { t } from '../shared/i18n.js'

defineProps({ href: String, name: String, readOnly: Boolean, attached: Boolean })
defineEmits(['toggle'])
</script>
<template>
  <div class="wt-file-link">
    <div v-if="attached">
      <a :href="href" target="_blank" rel="noopener noreferrer">
        <Link2 :size="17" /><span>{{ name || t('Openen in Bestanden') }}</span
        ><ExternalLink :size="16" />
      </a>
      <p v-if="name">{{ t('De lijst toont de link. De toegang tot het bestand blijft hetzelfde.') }}</p>
    </div>
    <p v-else>{{ t('Link verwijderd') }}</p>
    <button
      v-if="!readOnly"
      class="wt-icon"
      type="button"
      :aria-label="attached ? t('Link verwijderen') : t('Link herstellen')"
      :title="attached ? t('Link verwijderen') : t('Link herstellen')"
      @click="$emit('toggle')"
    >
      <Link2Off v-if="attached" /><Undo2 v-else />
    </button>
  </div>
</template>
