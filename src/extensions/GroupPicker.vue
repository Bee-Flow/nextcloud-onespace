<script setup>
import { ref, watch } from 'vue'
import { Search, X } from '@lucide/vue'
import { findGroups, t } from './api.js'

const props = defineProps({ item: { type: Object, required: true } })
const groups = defineModel('groups', { type: Array, required: true })
const audience = defineModel('audience', { type: String, required: true })
const search = ref('')
const choices = ref([])
const loading = ref(false)
const failed = ref(false)

watch(
  [search, audience],
  ([query, mode], _, onCleanup) => {
    if (mode !== 'groups') return
    let active = true
    loading.value = true
    failed.value = false
    const timer = setTimeout(
      async () => {
        try {
          const result = await findGroups(query)
          if (active) choices.value = result
        } catch {
          if (active) failed.value = true
        } finally {
          if (active) loading.value = false
        }
      },
      query ? 200 : 0,
    )
    onCleanup(() => {
      active = false
      clearTimeout(timer)
    })
  },
  { immediate: true },
)
</script>

<template>
  <fieldset class="osx-audience">
    <legend>{{ t('Wie mag deze extensie gebruiken?') }}</legend>
    <label class="osx-option">
      <input v-model="audience" :name="props.item.id" type="radio" value="groups" />
      {{ t('Geselecteerde groepen') }}
    </label>
    <div v-if="audience === 'groups'" class="osx-groups">
      <div v-if="groups.length" class="osx-selected">
        <button
          v-for="group of groups"
          :key="group"
          class="osx-button"
          type="button"
          :aria-label="t('Groep {name} verwijderen', { name: group })"
          @click="groups = groups.filter((value) => value !== group)"
        >
          {{ group }} <X :size="15" />
        </button>
      </div>
      <label class="osx-search">
        <Search :size="16" />
        <input
          v-model="search"
          type="search"
          :placeholder="t('Groepen zoeken')"
          :aria-label="t('Groepen zoeken')"
          autocomplete="off"
        />
      </label>
      <div class="osx-choices" :aria-busy="loading">
        <p v-if="failed" role="alert">{{ t('Groepen laden mislukt. Probeer opnieuw te zoeken.') }}</p>
        <p v-else-if="loading">{{ t('Groepen laden…') }}</p>
        <p v-else-if="!choices.length">{{ t('Geen groepen gevonden') }}</p>
        <label v-for="group of loading || failed ? [] : choices" :key="group.id" class="osx-option">
          <input type="checkbox" v-model="groups" :value="group.id" />
          <span
            >{{ group.label }}<small v-if="group.label !== group.id"> ({{ group.id }})</small></span
          >
        </label>
      </div>
    </div>
    <label class="osx-option">
      <input v-model="audience" :name="props.item.id" type="radio" value="everyone" />
      {{ t('Iedereen met toegang tot OneSpace') }}
    </label>
  </fieldset>
</template>
