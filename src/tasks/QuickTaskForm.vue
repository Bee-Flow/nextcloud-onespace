<script setup>
import { List, Plus } from '@lucide/vue'
import { ref, useId } from 'vue'
import { t } from '../shared/i18n.js'

defineProps({ destination: { type: String, required: true }, loading: Boolean, busy: Boolean })
const emit = defineEmits(['add'])
const title = defineModel({ type: String, required: true })
const input = ref(null)
const destinationId = useId()

defineExpose({ focus: () => input.value?.focus() })
</script>

<template>
  <form class="wt-quick" @submit.prevent="emit('add')">
    <Plus aria-hidden="true" />
    <input
      ref="input"
      v-model="title"
      :disabled="loading"
      type="text"
      :aria-label="t('Snel een taak toevoegen')"
      :placeholder="t('Taak toevoegen')"
      :aria-describedby="destinationId"
      maxlength="512"
    />
    <button v-if="title" type="submit" class="wt-primary" :disabled="busy || loading || !title.trim()">
      {{ t('Toevoegen') }}
    </button>
    <p :id="destinationId" class="wt-destination">
      <List aria-hidden="true" />{{ t('Toevoegen aan {list}', { list: destination }) }}
    </p>
  </form>
</template>
