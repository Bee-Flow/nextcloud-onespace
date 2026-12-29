<script setup>
import { onMounted, ref } from 'vue'
import { RefreshCw } from '@lucide/vue'
import { failure, listExtensions, t } from './api.js'
import ExtensionItem from './ExtensionItem.vue'
import YouTrackSettings from './YouTrackSettings.vue'

const entries = ref(null)
const working = ref(false)
const refreshing = ref(false)
const error = ref('')
const revision = ref(0)

async function refresh() {
  if (working.value) return
  working.value = true
  refreshing.value = true
  error.value = ''
  try {
    entries.value = await listExtensions()
    revision.value++
  } catch (e) {
    error.value = failure(e)
  } finally {
    refreshing.value = false
    working.value = false
  }
}

onMounted(refresh)
</script>

<template>
  <section class="osx-catalog" aria-labelledby="onespace-extension-title">
    <header class="osx-heading">
      <div>
        <h2 id="onespace-extension-title">{{ t('Extensies') }}</h2>
        <p>{{ t('Voeg functies toe aan OneSpace en kies wie ze mag gebruiken.') }}</p>
      </div>
      <button class="osx-button" type="button" :aria-disabled="working" @click="refresh">
        <RefreshCw :size="16" aria-hidden="true" />{{ t('Status vernieuwen') }}
      </button>
    </header>
    <p v-if="error" class="osx-feedback osx-error" role="alert">{{ error }}</p>
    <p v-if="refreshing" class="osx-feedback" role="status">{{ t('Extensies laden…') }}</p>
    <p v-else-if="entries?.length === 0" class="osx-feedback">{{ t('Er zijn geen extensies beschikbaar.') }}</p>
    <div v-if="entries?.length" class="osx-cards" :aria-busy="refreshing">
      <ExtensionItem
        v-for="item of entries"
        :key="item.id + '-' + revision"
        :item="item"
        :busy="working"
        @busy="working = $event"
        @changed="entries = $event"
      />
    </div>
  </section>
  <YouTrackSettings :busy="working" @busy="working = $event" />
</template>
