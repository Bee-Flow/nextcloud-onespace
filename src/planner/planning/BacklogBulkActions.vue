<script setup>
import { computed, ref } from 'vue'
import { Archive, Check, X } from '@lucide/vue'
import { t, n } from '../../shared/i18n.js'
import { usePlan, priorities, states } from '../model.js'
import { backlogTarget } from './backlog-target.js'

const props = defineProps({ selected: { type: Array, required: true } })
const emit = defineEmits(['clear'])
const p = usePlan()
const toolbar = ref()
const operation = ref('planning')
const value = ref('')

const options = computed(
  () =>
    ({
      planning: {
        '-': t('Backlog'),
        board: t('Bord zonder sprint'),
        ...Object.fromEntries(p.openSprints.map((s) => [s.id, s.title])),
      },
      list: Object.fromEntries(p.lists.map((l) => [l.id, l.title])),
      status: Object.fromEntries(Object.entries(states).map(([k, v]) => [k, v.label])),
      priority: Object.fromEntries(Object.entries(priorities).map(([k, v]) => [k, v.label])),
      assignees: { '-': t('Niemand'), ...Object.fromEntries(p.board.people.map((person) => [person.id, person.name])) },
      labels: { '-': t('Geen label'), ...Object.fromEntries(p.board.labels.map((l) => [l.id, l.title])) },
    })[operation.value],
)
async function apply(patch, restoreAfterDialog = false) {
  const count = props.selected.length
  const result = await p.change(
    'card.bulk',
    { ids: props.selected, patch },
    n('{count} kaart bijgewerkt', '{count} kaarten bijgewerkt', count),
  )
  if (result) {
    const active = document.activeElement
    emit('clear', restoreAfterDialog || active === document.body || Boolean(toolbar.value?.contains(active)))
  }
  return result
}
function commit() {
  if (!value.value) return
  const patch =
    operation.value === 'planning'
      ? backlogTarget(value.value)
      : {
          [operation.value]: ['assignees', 'labels'].includes(operation.value)
            ? value.value === '-'
              ? []
              : [value.value]
            : value.value,
        }
  return apply(patch)
}
function archive() {
  p.confirm(
    t('Selectie archiveren?'),
    t('Zet alle geselecteerde kaarten in het archief. Vanuit het bordmenu kun je ze terugzetten.'),
    t('Archiveren'),
    () => apply({ archived: true }, true),
    false,
  )
}
</script>

<template>
  <div v-if="selected.length && p.edit" ref="toolbar" class="pl-bulk">
    <button type="button" class="pl-icon" :aria-label="t('Selectie opheffen')" @click="emit('clear', true)">
      <X />
    </button>
    <strong>{{ t('{count} geselecteerd', { count: selected.length }) }}</strong>
    <select v-model="operation" :aria-label="t('Geselecteerde kaarten wijzigen')" @change="value = ''">
      <option value="planning">{{ t('Inplannen') }}</option>
      <option value="list">{{ t('Naar kolom') }}</option>
      <option value="status">{{ t('Status') }}</option>
      <option value="priority">{{ t('Prioriteit') }}</option>
      <option value="assignees">{{ t('Toewijzingen vervangen') }}</option>
      <option value="labels">{{ t('Labels vervangen') }}</option>
    </select>
    <select v-if="options" v-model="value" :aria-label="t('Nieuwe waarde')">
      <option value="">{{ t('Kiezen…') }}</option>
      <option v-for="(label, id) in options" :key="id" :value="id">{{ label }}</option>
    </select>
    <button type="button" class="pl-primary" @click="commit" :disabled="!value || p.busy || selected.length > 250">
      <Check />{{ t('Toepassen') }}
    </button>
    <button type="button" class="pl-alt" @click="archive" :disabled="p.busy || selected.length > 250">
      <Archive />{{ t('Archiveren') }}
    </button>
    <p v-if="selected.length > 250">{{ t('Selecteer maximaal 250 kaarten.') }}</p>
  </div>
</template>
