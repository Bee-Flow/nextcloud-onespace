<script setup>
import { t, n } from '../../shared/i18n.js'
import { ref, computed } from 'vue'
import { panelEntry } from '../../shared/workspace-panel.js'
import { navigation } from '../../shared/nextcloud.js'
import { bindCardMove } from './card-move.js'
import {
  Plus,
  Ellipsis,
  Archive,
  Pencil,
  ArrowLeft,
  ArrowRight,
  Check,
  Trash2,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  X,
  CircleCheckBig,
} from '@lucide/vue'
import { usePlan, types } from '../model.js'
import { vSort } from './sortable.js'
import { useBatches, vAutoLoad } from './batches.js'
import Pop from '../components/PlannerPopover.vue'

import { useLaneNavigation } from './useLaneNavigation.js'
import { useQuickCard } from './useQuickCard.js'
import KanbanCard from '../cards/KanbanCard.vue'
const p = usePlan()
// Load the next cards as each column approaches its own scroll boundary.
const batch = useBatches(p, 16)

const area = ref()
const { draft, creating, kind, editing, canAddByTitle, start, cancelQuick, create, addByTitle } = useQuickCard(
  p,
  area,
  batch,
)
const lanes = computed(() => {
  const map = new Map(p.lists.map((l) => [l.id, { ...l, cards: [], total: 0 }]))
  for (const c of p.cards) if (!c.backlog && map.has(c.list)) map.get(c.list).total++
  for (const c of p.visible) if (!c.backlog && map.has(c.list)) map.get(c.list).cards.push(c)
  return [...map.values()]
})

const { clipped, first, last, position, jump, scrolled } = useLaneNavigation(p, area, lanes)
const drag = (value) => {
  p.dragging = value
}
function reorderList({ item, newIndex }) {
  p.change('list.update', { id: item.dataset.listId, index: newIndex })
}
function move({ to, item, before }) {
  const id = item.dataset.card
  const list = to.dataset.column
  if (!id || !list || id === before) return
  return p.change('card.move', { id, list, before: before || to.dataset.next || '' })
}
const { locked, vMoveTarget, oneSpaceMove } = bindCardMove({ p, area, lanes, batch, move })
const connected = !!panelEntry(navigation)

function remove(list) {
  p.confirm(
    t('Kolom verwijderen?'),
    t('De kolom ‘{name}’ en de kaarten erin gaan naar de prullenbak.', { name: list.title }),
    t('Verwijderen'),
    () => p.change('list.update', { id: list.id, deleted: true }, t('Kolom verwijderd')),
  )
}
</script>
<template>
  <div
    ref="area"
    class="pl-board"
    :oneSpaceMove.prop="connected ? oneSpaceMove : null"
    @scroll.passive="scrolled"
    role="region"
    :aria-label="t('Kanbanbord')"
    v-sort="{
      draggable: '.pl-lane',
      handle: '.pl-lane-title',
      direction: 'horizontal',
      lock: !p.edit || p.busy,
      drag,
      change: reorderList,
    }"
  >
    <section
      v-for="(lane, i) in lanes"
      :key="lane.id"
      class="pl-lane"
      tabindex="-1"
      :data-list-id="lane.id"
      :style="{ '--pl-lane-color': lane.color }"
      :aria-label="lane.title"
    >
      <div class="pl-lane-head">
        <h2 class="pl-lane-title" :class="{ 'pl-grab': p.edit }" :title="lane.title">
          <CircleCheckBig v-if="lane.done" :size="17" class="pl-lane-done" /><span v-else class="pl-lane-dot" />
          <span class="pl-truncate">{{ lane.title }}</span>
          <span
            class="pl-count"
            :class="{ 'pl-at-limit': lane.limit && lane.total >= lane.limit }"
            :title="lane.limit ? n('Maximaal {count} kaart', 'Maximaal {count} kaarten', lane.limit) : ''"
            >{{
              lane.total !== lane.cards.length
                ? t('{count} van {total}', { count: lane.cards.length, total: lane.total })
                : lane.limit
                  ? lane.total + '/' + lane.limit
                  : lane.total
            }}</span
          >
        </h2>
        <template v-if="p.edit">
          <button
            type="button"
            class="pl-icon pl-lane-add"
            :onespaceAction.prop="
              canAddByTitle && !lane.done ? (title, session) => addByTitle(lane, title, session) : null
            "
            :title="t('Kaart toevoegen aan {name}', { name: lane.title })"
            :aria-label="t('Kaart toevoegen aan {name}', { name: lane.title })"
            @click="start(lane.id)"
          >
            <Plus />
          </button>
          <Pop class="pl-icon" :label="t('Acties voor {name}', { name: lane.title })" :title="t('Kolomacties')">
            <template #trigger><Ellipsis /></template>
            <button @click="p.open('list', { list: lane })"><Pencil />{{ t('Kolom bewerken') }}</button>
            <button @click="p.addCard({ list: lane.id })"><Plus />{{ t('Nieuwe kaart') }}</button>
            <button :disabled="i === 0" @click="p.change('list.update', { id: lane.id, index: i - 1 })">
              <ArrowLeft />{{ t('Naar links') }}
            </button>
            <button :disabled="i === lanes.length - 1" @click="p.change('list.update', { id: lane.id, index: i + 1 })">
              <ArrowRight />{{ t('Naar rechts') }}
            </button>
            <hr />
            <button @click="p.change('list.update', { id: lane.id, archived: true }, t('Kolom gearchiveerd'))">
              <Archive />{{ t('Archiveren') }}
            </button>
            <button class="pl-danger-text" @click="remove(lane)"><Trash2 />{{ t('Verwijderen') }}</button>
          </Pop>
        </template>
      </div>
      <form
        v-if="creating === lane.id && p.edit"
        class="pl-quick-add"
        @submit.prevent="create(lane)"
        @keydown.esc.stop.prevent="cancelQuick"
      >
        <input
          :readonly="editing"
          required
          maxlength="255"
          v-model="draft"
          :placeholder="t('Titel van de kaart')"
          :aria-label="t('Titel van de kaart')"
        />
        <div class="pl-row">
          <select v-model="kind" :disabled="editing" :aria-label="t('Kaarttype')">
            <option v-for="(entry, key) in types" :key="key" :value="key">{{ entry.label }}</option>
          </select>
          <button type="submit" class="pl-primary" :disabled="editing || p.busy || !draft.trim()">
            <Check />{{ t('Toevoegen') }}
          </button>
          <button type="button" class="pl-icon" :title="t('Annuleren')" :disabled="editing" @click="cancelQuick">
            <X />
          </button>
        </div>
      </form>
      <div class="pl-lane-scroll">
        <div
          class="pl-stack"
          v-move-target="lane"
          :data-column="lane.id"
          :data-next="batch.next(lane)"
          v-sort="{
            group: 'wp-planner-cards',
            draggable: '.pl-card',
            direction: 'vertical',
            drag,
            change: move,
            lock: locked,
          }"
        >
          <KanbanCard v-for="card in batch.items(lane)" :key="card.id" v-move-target="card" :card="card" />
          <div v-if="!lane.cards.length && !p.dragging && (!p.edit || lane.total)" class="pl-lane-empty">
            {{ lane.total ? t('Geen kaarten binnen de filters') : t('Geen kaarten') }}
          </div>
        </div>
        <button
          type="button"
          class="pl-add-card"
          v-if="batch.next(lane)"
          v-auto-load="() => batch.more(lane)"
          @click="batch.more(lane)"
        >
          {{ t('Meer kaarten ({count})', { count: batch.remaining(lane) }) }}
        </button>
        <button
          v-if="creating !== lane.id && p.edit"
          class="pl-add-card"
          type="button"
          :aria-label="t('Kaart toevoegen aan {name}', { name: lane.title })"
          @click="start(lane.id)"
        >
          <Plus />{{ t('Kaart toevoegen') }}
        </button>
      </div>
    </section>
    <button v-if="p.edit && !clipped" type="button" class="pl-new-lane" @click="p.open('list')">
      <Plus />{{ t('Kolom toevoegen') }}
    </button>
    <p v-else-if="!lanes.length" class="pl-muted">{{ t('Dit bord heeft nog geen actieve kolommen.') }}</p>
  </div>
  <nav v-if="clipped" class="pl-lane-nav" :aria-label="t('Kolommen')">
    <button type="button" class="pl-icon" :disabled="!first" :aria-label="t('Vorige kolom')" @click="jump(first - 1)">
      <ChevronLeft />
    </button>
    <Pop class="pl-lane-picker" :label="t('Ga naar kolom') + ' · ' + position">
      <template #trigger
        ><span class="pl-truncate">{{ position }}</span
        ><ChevronDown
      /></template>
      <button
        v-for="(lane, i) in lanes"
        :key="lane.id"
        type="button"
        :aria-current="first === i ? true : undefined"
        @click="jump(i)"
      >
        <span class="pl-dot" :style="{ background: lane.color }" />{{ lane.title
        }}<span class="pl-count pl-end">{{ lane.cards.length }}</span>
      </button>
    </Pop>
    <button
      type="button"
      class="pl-icon"
      :disabled="last >= lanes.length - 1"
      :aria-label="t('Volgende kolom')"
      @click="jump(Math.min(first + 1, lanes.length - 1))"
    >
      <ChevronRight />
    </button>
    <button
      v-if="p.edit"
      type="button"
      class="pl-icon pl-new-lane"
      :title="t('Kolom toevoegen')"
      :aria-label="t('Kolom toevoegen')"
      @click="p.open('list')"
    >
      <Plus />
    </button>
  </nav>
</template>
