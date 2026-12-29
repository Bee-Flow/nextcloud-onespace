<script setup>
import { ref } from 'vue'
import { t } from './api.js'

defineProps({
  busy: Boolean,
  addressError: { type: String, default: '' },
})
const url = defineModel({ type: String, required: true })
const emit = defineEmits(['edit', 'submit'])
const field = ref()
defineExpose({ focus: () => field.value?.focus() })
</script>

<template>
  <form class="osx-form osx-address-form" @submit.prevent="emit('submit', url.trim())">
    <slot />
    <div class="osx-address-entry">
      <label>
        {{ t('YouTrack-adres') }}
        <input
          ref="field"
          v-model="url"
          type="url"
          inputmode="url"
          spellcheck="false"
          required
          :readonly="busy"
          :aria-invalid="Boolean(addressError)"
          :aria-describedby="
            addressError ? 'onespace-youtrack-url-hint onespace-youtrack-url-error' : 'onespace-youtrack-url-hint'
          "
          @input="emit('edit')"
        />
      </label>
      <button class="osx-button osx-primary" type="submit" :disabled="busy || !url.trim()">
        {{ t('Adres toestaan') }}
      </button>
    </div>
    <p id="onespace-youtrack-url-hint">{{ t('Vul de HTTPS-basis-URL van YouTrack in.') }}</p>
    <p v-if="addressError" id="onespace-youtrack-url-error" class="osx-error" role="alert">{{ addressError }}</p>
  </form>
</template>
