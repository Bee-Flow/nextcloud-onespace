<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { ref, watch } from 'vue'
import { Crop, Palette, Shield, SlidersHorizontal, Sparkles, Type } from '@lucide/vue'
import { t } from '../../shared/i18n.js'

const props = defineProps({ tool: { type: String, required: true }, locked: Boolean })
const emit = defineEmits(['select'])
const tools = [
  ['adjust', SlidersHorizontal, t('Aanpassen')],
  ['filters', Palette, t('Filters')],
  ['crop', Crop, t('Bijsnijden')],
  ['retouch', Sparkles, t('Retouche')],
  ['text', Type, t('Tekst')],
  ['redact', Shield, t('Afschermen')],
]

const current = ref(0)
function followSelection() {
  current.value = Math.max(
    0,
    tools.findIndex(([name]) => name === props.tool),
  )
}
watch(() => props.tool, followSelection, { immediate: true })

// Move focus only. Space or Enter selects the tool and respects pending edits.
function navigate(event) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  const { currentTarget: bar, key } = event
  if (key === 'Home') current.value = 0
  else if (key === 'End') current.value = tools.length - 1
  else if (key === 'ArrowLeft' || key === 'ArrowRight') {
    const rtl = getComputedStyle(bar).direction === 'rtl'
    const step = (key === 'ArrowRight') !== rtl ? 1 : -1
    current.value = (current.value + step + tools.length) % tools.length
  } else return
  event.preventDefault()
  bar.children[current.value].focus()
}
</script>

<template>
  <div
    class="pe-tools"
    role="toolbar"
    :aria-label="t('Fotogereedschap')"
    @keydown="navigate"
    @focusout="!$event.currentTarget.contains($event.relatedTarget) && followSelection()"
  >
    <button
      type="button"
      v-for="([name, icon, label], index) in tools"
      :key="name"
      :title="label"
      :aria-label="label"
      :disabled="locked"
      :aria-pressed="tool === name"
      :tabindex="current === index ? 0 : -1"
      @focus="current = index"
      @click="emit('select', name)"
    >
      <component :is="icon" /><span>{{ label }}</span>
    </button>
  </div>
</template>
