<script setup>
import { Star } from '@lucide/vue'
import { t } from '../shared/i18n.js'

defineProps({ file: { type: Object, required: true }, busy: Boolean })
defineEmits(['favorite'])
</script>

<template>
  <button
    class="wp-star"
    :aria-pressed="file.favorite"
    :aria-label="t('Favoriet {name}', { name: file.name })"
    :title="file.favorite ? t('Uit favorieten verwijderen') : t('Toevoegen aan favorieten')"
    :disabled="busy"
    @click="$emit('favorite', file)"
  >
    <Star :fill="file.favorite ? 'currentColor' : 'none'" />
  </button>
</template>
