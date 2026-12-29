<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { Search, X } from '@lucide/vue'
import { t } from './i18n.js'

const query = defineModel({ type: String, required: true })
const field = ref(null)

function clear() {
  query.value = ''
  field.value.focus()
}
function shortcut(event) {
  if (
    event.key !== '/' ||
    event.defaultPrevented ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    event.isComposing ||
    event.target.closest?.('input,textarea,select,[contenteditable],dialog,[popover],#header,#wp-launcher') ||
    document.querySelector('dialog[open],[aria-modal="true"]:not([hidden]),:popover-open') ||
    !field.value?.getClientRects().length ||
    field.value.closest('[inert]')
  )
    return
  event.preventDefault()
  field.value.select()
}
onMounted(() => window.addEventListener('keydown', shortcut))
onBeforeUnmount(() => window.removeEventListener('keydown', shortcut))
defineExpose({ clear })
</script>
<template>
  <div class="wp-file-search">
    <Search :size="17" />
    <input
      ref="field"
      v-model="query"
      type="search"
      maxlength="180"
      autocomplete="off"
      :aria-label="t('Filter deze lijst op naam of map')"
      :placeholder="t('Filter bestanden')"
      aria-keyshortcuts="/"
      @keydown.esc.stop.prevent="clear"
    />
    <button v-if="query" :aria-label="t('Zoekveld wissen')" @click="clear"><X :size="16" /></button>
    <kbd v-else aria-hidden="true">/</kbd>
  </div>
</template>
