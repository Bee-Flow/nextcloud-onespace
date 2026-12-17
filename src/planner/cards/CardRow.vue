<script setup>
import { t, n } from '../../shared/i18n.js'
import { computed } from 'vue'
import { GripVertical, TriangleAlert } from '@lucide/vue'
import { usePlan, fmtPoints, isDone, states } from '../model.js'
import Avatar from '../components/UserAvatar.vue'
import Mark from '../components/CardMark.vue'
import Deadline from '../components/CardDeadline.vue'
import CardMenu from './CardMenu.vue'
const props = defineProps({ card: Object, selectable: Boolean, drag: Boolean, depth: { type: Number, default: 0 } })
const checked = defineModel({ default: [] })
const p = usePlan()
const parent = computed(() => p.cardById(props.card.parent))
</script>
<template>
  <div
    class="pl-card-row"
    :data-card="card.id"
    :class="{ 'pl-checked': selectable && checked.includes(card.id), 'pl-complete': isDone(card) }"
  >
    <GripVertical v-if="drag" class="pl-grab pl-row-handle" :size="16" aria-hidden="true" />
    <input
      v-if="selectable"
      type="checkbox"
      v-model="checked"
      :value="card.id"
      :aria-label="t('Selecteer {name}', { name: card.title })"
    />
    <button class="pl-row-title" type="button" :style="{ '--pl-depth': depth }" @click="p.openCard(card.id)">
      <Mark :type="card.type" /><span class="pl-muted">{{ p.key(card) }}</span
      ><span class="pl-truncate" :title="card.title">{{ card.title }}</span>
      <Deadline v-if="card.due" class="pl-mobile-date" :card="card" />
    </button>
    <span v-if="parent && !depth" class="pl-parent pl-truncate" :title="parent.title">{{ parent.title }}</span>
    <TriangleAlert v-if="p.blocked(card)" class="pl-danger-text" :size="16" :aria-label="t('Geblokkeerd')" />
    <span class="pl-row-prio"><Mark :priority="card.priority" /></span>
    <button
      v-if="p.edit"
      type="button"
      class="pl-row-status"
      :disabled="p.busy"
      :aria-label="
        states[card.status].label +
        ' · ' +
        (isDone(card) ? t('Heropenen {name}', { name: card.title }) : t('Afronden {name}', { name: card.title }))
      "
      :title="isDone(card) ? t('Heropenen') : t('Afronden')"
      @click="p.toggleDone(card)"
    >
      <Mark :state="card.status" text />
    </button>
    <span v-else class="pl-row-status"><Mark :state="card.status" text /></span>
    <Deadline class="pl-desktop-date" :card="card" />
    <span
      class="pl-points"
      :title="
        card.points === null ? t('Geen schatting') : n('{count} story point', '{count} story points', card.points)
      "
      >{{ card.points === null ? '–' : fmtPoints(card.points) }}</span
    >
    <span class="pl-overlap">
      <Avatar v-for="id in card.assignees.slice(0, 2)" :key="id" :uid="id" />
      <span class="pl-face" v-if="card.assignees.length > 2" :title="card.assignees.slice(2).map(p.nameOf).join(', ')"
        >+{{ card.assignees.length - 2 }}</span
      >
    </span>
    <CardMenu :card="card" />
  </div>
</template>
