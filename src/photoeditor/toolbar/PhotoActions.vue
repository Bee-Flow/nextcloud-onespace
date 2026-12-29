<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { Columns2, Download, Redo2, RotateCcw, Undo2 } from '@lucide/vue'
import { t } from '../../shared/i18n.js'

defineProps({
  locked: Boolean,
  pending: Boolean,
  status: { type: Object, required: true },
  compare: Boolean,
  canCompare: Boolean,
  exporting: Boolean,
})
const emit = defineEmits(['undo', 'redo', 'reset', 'compare', 'export'])
const compareShortcut = 'B'
</script>

<template>
  <div class="pe-top">
    <div class="pe-group-actions">
      <button
        type="button"
        :disabled="locked || (!pending && !status.canUndo)"
        class="pe-icon"
        :title="t('Ongedaan maken')"
        :aria-label="t('Ongedaan maken')"
        @click="emit('undo')"
      >
        <Undo2 />
      </button>
      <button
        type="button"
        :disabled="locked || pending || !status.canRedo"
        class="pe-icon"
        :title="t('Opnieuw uitvoeren')"
        :aria-label="t('Opnieuw uitvoeren')"
        @click="emit('redo')"
      >
        <Redo2 />
      </button>
      <button
        type="button"
        class="pe-reset-all"
        :disabled="locked || pending || !status.changed"
        :title="t('Alle bewerkingen herstellen')"
        :aria-label="t('Alle bewerkingen herstellen')"
        @click="emit('reset')"
      >
        <RotateCcw /><span>{{ t('Herstellen') }}</span>
      </button>
    </div>
    <div class="pe-group-actions">
      <button
        type="button"
        :disabled="locked || pending || !canCompare"
        :aria-pressed="compare"
        :aria-keyshortcuts="compareShortcut"
        :title="t('Vergelijk kleuren met behoud van uitsnede en afschermingen')"
        @click="emit('compare')"
      >
        <Columns2 />{{ t('Vergelijken') }}<kbd aria-hidden="true">{{ compareShortcut }}</kbd>
      </button>
      <button type="button" class="pe-export" :disabled="locked" :aria-pressed="exporting" @click="emit('export')">
        <Download />{{ t('Exporteren') }}
      </button>
    </div>
  </div>
</template>
