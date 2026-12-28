<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed } from 'vue'
import { Check, Goal } from '@lucide/vue'
import { day } from '../../shared/dates.js'
import { t } from '../../shared/i18n.js'
import { isDone, percent, usePlan } from '../model.js'

const props = defineProps({ filterable: Boolean, inMenu: Boolean })
const p = usePlan()
const sprint = computed(() => p.activeSprint)
const selected = computed(() => p.filters.sprint === sprint.value.id)
const action = computed(() => t('Filter op {name}', { name: sprint.value.title }))
const dates = computed(() => day(sprint.value.start) + ' – ' + day(sprint.value.end))
const progress = computed(() => {
  const cards = p.cards.filter((card) => card.sprint === sprint.value.id)
  const done = cards.filter(isDone).length
  return { percent: percent(done, cards.length), label: t('{done} van {total} klaar', { done, total: cards.length }) }
})
function toggle() {
  p.filters.sprint = selected.value ? '' : sprint.value.id
  if (!props.filterable) p.go('bord')
}
</script>

<template>
  <button
    type="button"
    class="pl-sprint-shortcut"
    :aria-pressed="selected"
    :aria-description="inMenu ? undefined : action"
    :title="action + ' · ' + dates"
    @click="toggle"
  >
    <Check v-if="selected" /><Goal v-else />
    <span class="pl-sprint-summary">
      <strong class="pl-truncate">{{ inMenu ? action : sprint.title }}</strong>
      <span class="pl-sprint-dates">{{ dates }}</span>
    </span>
    <span class="pl-sprint-progress" :title="progress.label">
      <span class="pl-meter" aria-hidden="true"><span :style="{ width: progress.percent + '%' }" /></span>
      {{ progress.label }}
    </span>
  </button>
</template>
