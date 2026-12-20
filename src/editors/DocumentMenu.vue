<script setup>
import { ref, onBeforeUnmount, onMounted } from 'vue'
import { ChevronRight, Copy, FolderOpen, History, MoreHorizontal } from '@lucide/vue'
import { generateUrl } from '@nextcloud/router'
import { home } from '../shared/nextcloud.js'
import { t } from '../shared/i18n.js'

defineProps({ id: { type: String, required: true }, canCopy: Boolean, busy: Boolean })
const emit = defineEmits(['copy', 'history'])
function choose(action) {
  close()
  emit(action)
}
const details = ref(null)
function close() {
  if (!details.value?.open) return
  details.value.open = false
  details.value.querySelector('summary')?.focus()
}
function away(event) {
  if (details.value?.open && !details.value.contains(event.target)) details.value.open = false
}
onMounted(() => {
  document.addEventListener('pointerdown', away, true)
  document.addEventListener('focusin', away)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', away, true)
  document.removeEventListener('focusin', away)
})
</script>
<template>
  <details ref="details" class="oe-more" @keydown.esc.stop="close">
    <summary class="oe-btn oe-square" :aria-label="t('Meer opties')" :title="t('Meer opties')">
      <MoreHorizontal />
    </summary>
    <div>
      <button v-if="canCopy" class="oe-btn" :disabled="busy" @click="choose('copy')">
        <Copy />{{ t('Kopie opslaan') }}
      </button>
      <button v-if="home.editors?.versions" class="oe-btn" :disabled="busy" @click="choose('history')">
        <History />{{ t('Versiegeschiedenis') }}
      </button>
      <a
        class="oe-btn"
        :href="generateUrl('/f/{id}', { id }) + '?openfile=false'"
        rel="noopener noreferrer"
        target="_blank"
        @click="close"
        ><FolderOpen />{{ t('Tonen in Bestanden') }}<ChevronRight
      /></a>
    </div>
  </details>
</template>
