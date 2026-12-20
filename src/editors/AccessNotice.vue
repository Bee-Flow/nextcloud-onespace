<script setup>
import { FileWarning, LockKeyhole } from '@lucide/vue'
import { generateUrl } from '@nextcloud/router'
import { editorLabel } from '../shared/editor-types.js'
import { t } from '../shared/i18n.js'

defineProps({
  kind: { type: String, required: true },
  revoked: Boolean,
  failed: String,
  retry: Boolean,
  busy: Boolean,
})
const emit = defineEmits(['back', 'reload', 'resume'])
</script>
<template>
  <div v-if="revoked || failed" class="oe-center" role="alert">
    <FileWarning /><span>{{ revoked ? t('Je hebt geen toegang meer tot dit bestand.') : failed }}</span>
    <div>
      <button class="oe-btn oe-primary" @click="emit('back')">{{ editorLabel(kind) }}</button>
      <button v-if="retry" class="oe-btn" @click="emit('reload')">{{ t('Opnieuw proberen') }}</button>
    </div>
  </div>
  <div v-else role="alert" class="oe-center">
    <LockKeyhole /><span>{{
      t(
        'Meld je in een nieuw tabblad opnieuw aan met hetzelfde account. Laat dit tabblad open om je wijzigingen te behouden.',
      )
    }}</span>
    <div>
      <a class="oe-btn oe-secondary" :href="generateUrl('/login')" target="_blank" rel="noopener noreferrer">{{
        t('Aanmelden')
      }}</a>
      <button class="oe-btn oe-primary" :disabled="busy" @click="emit('resume')">{{ t('Opnieuw proberen') }}</button>
    </div>
  </div>
</template>
