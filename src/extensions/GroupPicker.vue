<script setup>
import { nextTick, ref, watch } from 'vue'
import { Search, X } from '@lucide/vue'
import { findGroups, t } from './api.js'

defineProps({ item: { type: Object, required: true } })
const groups = defineModel('groups', { type: Array, required: true })
const audience = defineModel('audience', { type: String, required: true })
const search = ref('')
const field = ref(null)
const choices = ref([])
const loading = ref(false)
const failed = ref(false)
const retry = ref(0)

watch(
  [search, audience, retry],
  ([query, mode], _, onCleanup) => {
    if (mode !== 'groups') return
    let active = true
    loading.value = true
    failed.value = false
    const timer = setTimeout(
      async () => {
        try {
          const result = await findGroups(query.trim())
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

async function retrySearch() {
  retry.value++
  await nextTick()
  field.value?.focus()
}

async function removeGroup(group) {
  groups.value = groups.value.filter((value) => value !== group)
  await nextTick()
  field.value?.focus()
}
</script>

<template>
  <fieldset class="osx-audience">
    <legend>{{ t('Wie mag deze extensie gebruiken?') }}</legend>
    <div class="osx-audience-options">
      <label class="osx-option">
        <input v-model="audience" :name="item.id" type="radio" value="groups" />
        {{ t('Geselecteerde groepen') }}
      </label>
      <label class="osx-option">
        <input v-model="audience" :name="item.id" type="radio" value="everyone" />
        {{ t('Iedereen met toegang tot OneSpace') }}
      </label>
    </div>
    <div v-if="audience === 'groups'" class="osx-groups">
      <label class="osx-search" :for="item.id + '-groups'">{{ t('Groepen zoeken') }}</label>
      <div class="osx-search-field">
        <Search :size="16" aria-hidden="true" />
        <input
          :id="item.id + '-groups'"
          ref="field"
          v-model="search"
          type="search"
          autocomplete="off"
          @keydown.enter.prevent
        />
      </div>
      <p v-if="failed" role="alert">{{ t('Groepen laden mislukt.') }}</p>
      <button v-if="failed" type="button" class="osx-link" @click="retrySearch">
        {{ t('Opnieuw proberen') }}
      </button>
      <p v-else-if="loading" role="status">{{ t('Groepen laden…') }}</p>
      <p v-else-if="!choices.length" role="status">{{ t('Geen groepen gevonden') }}</p>
      <div v-else class="osx-choices">
        <label v-for="group of choices" :key="group.id" class="osx-option">
          <input type="checkbox" v-model="groups" :value="group.id" />
          <span>
            {{ group.label }}<small v-if="group.label !== group.id"> ({{ group.id }})</small>
          </span>
        </label>
      </div>
      <ul v-if="groups.length" class="osx-selected" role="list">
        <li v-for="group of groups" :key="group">
          <button
            class="osx-button"
            type="button"
            :aria-label="t('Groep {name} verwijderen', { name: group })"
            @click="removeGroup(group)"
          >
            {{ group }} <X :size="15" aria-hidden="true" />
          </button>
        </li>
      </ul>
      <p v-else>{{ t('Kies minstens één bestaande groep.') }}</p>
    </div>
  </fieldset>
</template>
