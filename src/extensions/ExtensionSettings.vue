<script setup>
import { ref, onMounted } from 'vue'
import { RefreshCw } from '@lucide/vue'
import { failure, listExtensions, t } from './api.js'
import ExtensionItem from './ExtensionItem.vue'
import YouTrackSettings from './YouTrackSettings.vue'

const entries = ref([])
const working = ref(false)
const error = ref('')
const revision = ref(0)
async function refresh() {
  if (working.value) return
  working.value = true
  error.value = ''
  try {
    entries.value = await listExtensions()
    revision.value++
  } catch (e) {
    error.value = failure(e)
  } finally {
    working.value = false
  }
}
onMounted(refresh)
</script>

<template>
  <div class="osx-heading">
    <h2>{{ t('Extensies') }}</h2>
    <button class="osx-button" type="button" :disabled="working" @click="refresh">
      <RefreshCw :size="16" />{{ t('Status vernieuwen') }}
    </button>
  </div>
  <p class="osx-subtitle">{{ t('Voeg functies toe aan OneSpace en kies wie ze mag gebruiken.') }}</p>
  <p v-if="error" class="osx-error" role="alert">{{ error }}</p>
  <p v-if="!entries.length && working" role="status">{{ t('Extensies laden…') }}</p>
  <ExtensionItem
    v-for="item of entries"
    :key="item.id + revision"
    :item="item"
    :busy="working"
    @busy="working = $event"
    @changed="entries = $event"
  />
  <YouTrackSettings :busy="working" @busy="working = $event" />
</template>
