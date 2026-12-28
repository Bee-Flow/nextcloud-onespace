<script setup>
import { ref, shallowRef, watch } from 'vue'
import { Search } from '@lucide/vue'
import { t } from '../../shared/i18n.js'
import { searchUsers } from '../sharing.js'
import RecipientIdentity from './RecipientIdentity.vue'

defineEmits(['select', 'change'])
const field = ref(null)
const results = ref(null)
const query = ref('')
const attempt = ref(0)
const found = shallowRef([])
const loading = ref(false)
const failed = ref(false)

watch([query, attempt], ([text], _, cleanup) => {
  failed.value = false
  found.value = []
  loading.value = text.trim().length >= 2
  if (!loading.value) return

  const lookup = new AbortController()
  const timeout = setTimeout(async () => {
    try {
      const users = await searchUsers(text.trim(), lookup.signal)
      if (!lookup.signal.aborted) found.value = users
    } catch {
      if (!lookup.signal.aborted) failed.value = true
    } finally {
      if (!lookup.signal.aborted) loading.value = false
    }
  }, 280)
  cleanup(() => {
    clearTimeout(timeout)
    lookup.abort()
  })
})

function focus() {
  field.value?.focus()
}
function retry() {
  attempt.value++
  focus()
}
function navigate(event) {
  if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return
  const buttons = Array.from(results.value?.querySelectorAll('button') ?? [])
  if (!buttons.length) return
  const index = buttons.indexOf(event.target)
  if (event.key === 'Escape' && index >= 0) {
    event.preventDefault()
    focus()
    return
  }
  if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return
  event.preventDefault()
  const next = index + (event.key === 'ArrowDown' ? 1 : -1)
  if (index < 0 && event.key === 'ArrowUp') buttons.at(-1).focus()
  else if (next < 0 || next >= buttons.length) focus()
  else buttons[next].focus()
}
defineExpose({ focus })
</script>
<template>
  <div class="oe-invite" @keydown="navigate">
    <label class="oe-filter">
      <Search />
      <input
        ref="field"
        v-model="query"
        type="search"
        :aria-label="t('Zoek een persoon')"
        :placeholder="t('Zoek een persoon')"
        autocomplete="off"
        autofocus
        maxlength="125"
        @input="$emit('change')"
      />
    </label>
    <p v-if="loading" role="status">{{ t('Zoeken…') }}</p>
    <div v-else-if="failed">
      <p role="alert">{{ t('Kan geen personen zoeken. Probeer het opnieuw.') }}</p>
      <button class="oe-btn oe-secondary" type="button" @click="retry">{{ t('Opnieuw proberen') }}</button>
    </div>
    <div v-else-if="found.length" ref="results" class="oe-results">
      <button v-for="user of found" :key="user.uid" class="oe-btn" type="button" @click="$emit('select', user)">
        <RecipientIdentity :user="user" />
      </button>
    </div>
    <p v-else-if="query.trim().length >= 2" role="status">{{ t('Geen personen gevonden.') }}</p>
  </div>
</template>
