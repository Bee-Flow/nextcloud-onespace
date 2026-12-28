<script setup>
import { computed } from 'vue'
import { ArrowDown, ArrowUp, Check, ChevronDown } from '@lucide/vue'
import { t } from '../../shared/i18n.js'
import Popover from '../../shared/ActionPopover.vue'

const props = defineProps({ sortBy: String, ascending: Boolean })
defineEmits(['sort'])

const fields = {
  name: t('Naam'),
  mtime: t('Gewijzigd'),
  size: t('Grootte'),
}
const toggleLabel = computed(() => (props.ascending ? t('Aflopend sorteren') : t('Oplopend sorteren')))
</script>

<template>
  <div class="wp-sort" role="group" :aria-label="t('Sorteren op')">
    <span>{{ t('Sorteren op') }}</span>
    <Popover :aria-label="t('Sorteren op {order}', { order: fields[sortBy] })">
      <template #button>{{ fields[sortBy] }}<ChevronDown :size="14" /></template>
      <button
        v-for="(label, field) in fields"
        :key="field"
        :aria-pressed="sortBy === field"
        @click="field !== sortBy && $emit('sort', field)"
      >
        {{ label }}<Check v-if="sortBy === field" />
      </button>
    </Popover>
    <button :title="toggleLabel" :aria-label="toggleLabel" @click="$emit('sort', sortBy)">
      <component :is="ascending ? ArrowUp : ArrowDown" :size="17" />
    </button>
  </div>
</template>
