<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { Hand, Maximize, Minus, Plus, Scan } from '@lucide/vue'
import { t } from '../shared/i18n.js'

defineProps({
  scale: { type: Number, required: true },
  minimum: { type: Number, required: true },
  maximum: { type: Number, required: true },
  zoom: { type: Number, required: true },
  showHand: Boolean,
  hand: Boolean,
})
const emit = defineEmits(['zoom', 'toggle-hand'])
</script>

<template>
  <div class="pe-zoom" role="group" :aria-label="t('Zoomniveau')">
    <button
      type="button"
      class="pe-icon"
      :title="t('Uitzoomen')"
      :aria-label="t('Uitzoomen')"
      :disabled="scale <= minimum"
      @click="emit('zoom', scale / 1.25)"
    >
      <Minus />
    </button>
    <button type="button" :title="t('Ware grootte')" @click="emit('zoom', 1)">
      {{ Math.max(1, Math.round(scale * 100)) }}%
    </button>
    <button
      type="button"
      class="pe-icon"
      :title="t('Inzoomen')"
      :aria-label="t('Inzoomen')"
      :disabled="scale >= maximum"
      @click="emit('zoom', scale * 1.25)"
    >
      <Plus />
    </button>
    <button
      type="button"
      class="pe-icon"
      :title="t('Passend maken')"
      :aria-label="t('Passend maken')"
      :aria-pressed="!zoom"
      @click="emit('zoom', 0)"
    >
      <Maximize />
    </button>
    <button
      v-if="showHand"
      type="button"
      class="pe-icon pe-pan"
      :title="t('Foto verschuiven')"
      :aria-label="t('Foto verschuiven')"
      :aria-pressed="hand"
      @click="emit('toggle-hand')"
    >
      <Hand />
    </button>
    <button
      class="pe-actual"
      type="button"
      :title="t('Ware grootte')"
      :aria-pressed="zoom === 1"
      @click="emit('zoom', 1)"
    >
      <Scan />1:1
    </button>
  </div>
</template>
