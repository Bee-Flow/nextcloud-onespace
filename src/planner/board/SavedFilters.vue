<script setup>
import { computed, ref } from 'vue'
import { Bookmark, Plus, Trash2, X } from '@lucide/vue'
import { t } from '../../shared/i18n.js'
import { usePlan } from '../model.js'
import { setting, remember } from '../store/preferences.js'
import Pop from '../components/PlannerPopover.vue'

const p = usePlan()
const props = defineProps({ fields: Array, sorts: Object })
const property = 'filters.' + p.board.id
const title = ref('')
const error = ref('')
const saved = ref([])
const duplicate = computed(() => saved.value.some((item) => item.name === title.value.trim()))
function refresh() {
  const entries = setting(property, [])
  saved.value = Array.isArray(entries)
    ? entries.filter(
        (item) => typeof item?.name === 'string' && item.name && item.filters && typeof item.filters === 'object',
      )
    : []
}
function load() {
  error.value = title.value = ''
  refresh()
}
function modify(action) {
  const run = () => {
    refresh()
    action()
  }
  if (navigator.locks) return navigator.locks.request('onespace.planner.' + property, run)
  run()
}
function write(items) {
  if (!remember(property, items)) {
    error.value = t('Opslaan in deze browser is niet gelukt.')
    return false
  }
  saved.value = items
  error.value = ''
  return true
}
function save(close) {
  const name = title.value.trim()
  if (!name || duplicate.value || !p.filterCount) return
  const filters = { ...p.filters }
  modify(() => {
    if (saved.value.some((entry) => entry.name === name)) return
    if (write([...saved.value, { name, filters }])) {
      close(true)
      p.notify(t('Filter opgeslagen'))
    }
  })
}
function remove(item) {
  modify(() =>
    write(
      saved.value.filter(
        (entry) => entry.name !== item.name || JSON.stringify(entry.filters) !== JSON.stringify(item.filters),
      ),
    ),
  )
}
function apply(item, close) {
  const filters = item.filters
  const allowed = props.fields.every(
    (field) => !filters[field.key] || field.items.some((i) => i.id === filters[field.key]),
  )
  if (
    !allowed ||
    Object.keys(p.filters).some((key) => typeof filters[key] !== typeof p.filters[key]) ||
    !Object.hasOwn(props.sorts, filters.sort)
  ) {
    error.value = t('Een filteroptie bestaat niet meer. Kies nieuwe filters.')
    return
  }
  for (const key of Object.keys(p.filters)) p.filters[key] = filters[key]
  close(true)
}
</script>
<template>
  <Pop
    stay
    class="pl-tool-button pl-bookmarks"
    :label="t('Opgeslagen filters')"
    :title="t('Opgeslagen filters')"
    @opened="load"
  >
    <template #trigger
      ><Bookmark /><span>{{ t('Opgeslagen') }}</span></template
    >
    <template #default="{ close }">
      <div class="pl-pop-heading">
        <strong>{{ t('Opgeslagen filters') }}</strong><button
          class="pl-icon"
          :aria-label="t('Sluiten')"
          @click="close(true)"
        >
          <X />
        </button>
      </div>
      <div v-for="item in saved" :key="item.name" class="pl-saved-row">
        <button @click="apply(item, close)">
          <Bookmark /><span class="pl-truncate">{{ item.name }}</span>
        </button>
        <button
          class="pl-icon"
          :aria-label="t('Filter verwijderen · {name}', { name: item.name })"
          @click="remove(item)"
        >
          <Trash2 />
        </button>
      </div>
      <form v-if="p.filterCount" class="pl-save-filter" @submit.prevent="save(close)">
        <label
          >{{ t('Huidige filters opslaan')
          }}<input v-model="title" maxlength="60" required :placeholder="t('Naam van filter')"
        /></label>
        <p class="pl-muted">{{ t('Inclusief zoektekst en sortering. Alleen voor dit bord in deze browser.') }}</p>
        <p v-if="duplicate" class="pl-muted">{{ t('Kies een andere naam.') }}</p>
        <button type="submit" class="pl-primary" :disabled="!title.trim() || duplicate">
          <Plus />{{ t('Opslaan') }}
        </button>
      </form>
      <p v-else class="pl-muted">{{ t('Kies filters of zoek naar kaarten om je selectie op te slaan.') }}</p>
      <p v-if="error" role="alert" class="pl-danger-text">{{ error }}</p>
    </template>
  </Pop>
</template>
