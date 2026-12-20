<script setup>
import { ref, onBeforeUnmount, onMounted } from 'vue'
import { X } from '@lucide/vue'
import { t } from '../shared/i18n.js'

defineProps({ title: { type: String, required: true }, busy: Boolean })
defineEmits(['close'])
const dialog = ref(null)
onMounted(() => dialog.value?.showModal())
onBeforeUnmount(() => dialog.value?.close())
</script>
<template>
  <dialog ref="dialog" class="oe-dialog" :aria-label="title" @cancel.prevent="!busy && $emit('close')">
    <header>
      <h2>{{ title }}</h2>
      <button
        type="button"
        class="oe-btn oe-square"
        :aria-label="t('Sluiten')"
        :disabled="busy"
        @click="$emit('close')"
      >
        <X />
      </button>
    </header>
    <slot />
  </dialog>
</template>
