<script setup>
import { computed, ref, watch } from 'vue'
import { ChevronRight, ChevronsDownUp, ChevronsUpDown, ListFilter, Plus, ArrowDownUp, TriangleAlert } from '@lucide/vue'
import { t, n } from '../../shared/i18n.js'
import { usePlan, priorities, types, isDone, sum, fmtPoints } from '../model.js'
import { useBatches, vAutoLoad } from '../board/batches.js'
import { setting, remember } from '../store/preferences.js'
import CardMenu from '../cards/CardMenu.vue'
import Quick from '../cards/CardQuickField.vue'
import Mark from '../components/CardMark.vue'

const p = usePlan()
const batch = useBatches(p, 40)
const options = {
  list: t('Kolom'),
  priority: t('Prioriteit'),
  type: t('Kaarttype'),
  sprint: t('Sprint'),
  none: t('Geen groepen'),
}
const property = 'group.' + p.board.id
const previous = setting(property, 'list')
const preferred = ref(typeof previous === 'string' && Object.hasOwn(options, previous) ? previous : 'list')
const chronological = ref(p.deadlineList)
p.deadlineList = false
const groupBy = computed({
  get: () => (chronological.value && p.filters.sort === 'due' ? 'none' : preferred.value),
  set(value) {
    chronological.value = false
    preferred.value = value
    remember(property, value)
  },
})
const closed = ref(new Set())
const maxGroups = ref(12)
const area = ref()
const groups = computed(() => {
  const map = new Map()
  function group(id, title, color) {
    map.set(id, { id, title, color, cards: [] })
  }
  const key = groupBy.value
  if (key === 'list') {
    for (const list of p.lists) group(list.id, list.title, list.color)
    group('', t('Backlog'))
  } else if (key === 'sprint') {
    for (const sprint of p.board.sprints) group(sprint.id, sprint.title)
    group('', t('Zonder sprint'))
  } else if (key === 'none') group('', t('Alle kaarten'))
  else {
    for (const [id, item] of Object.entries(key === 'type' ? types : priorities)) group(id, item.label, item.color)
  }
  for (const card of p.visible) {
    const id = key === 'none' || (key === 'list' && card.backlog) ? '' : card[key] || ''
    if (!map.has(id)) group(id, t('Onbekend'))
    map.get(id).cards.push(card)
  }
  return [...map.values()].filter((g) => g.cards.length)
})
const collapsed = computed(() => groups.value.every((g) => closed.value.has(g.id)))
function toggle(id) {
  if (closed.value.has(id)) closed.value.delete(id)
  else closed.value.add(id)
}
function sort(key) {
  p.filters.sort = p.filters.sort === key ? '' : key
}
watch(
  () => p.filters.sort,
  () => {
    chronological.value = false
  },
)
watch([groupBy, p.filters], () => {
  batch.reset()
  closed.value.clear()
  maxGroups.value = 12
  area.value.scrollTop = 0
})
</script>
<template>
  <div class="pl-scroll pl-register" ref="area">
    <div class="pl-list-heading">
      <h2>
        {{ t('Alle kaarten') }} <span class="pl-count">{{ p.visible.length }}</span>
      </h2>
      <span class="pl-flex" />
      <label
        ><span>{{ t('Groeperen op') }}</span>
        <select v-model="groupBy" :aria-label="t('Groeperen op')">
          <option v-for="(label, key) in options" :key="key" :value="key">{{ label }}</option>
        </select>
      </label>
      <button
        v-if="groups.length && groupBy !== 'none'"
        class="pl-icon"
        :title="collapsed ? t('Alles uitklappen') : t('Alles inklappen')"
        :aria-label="collapsed ? t('Alles uitklappen') : t('Alles inklappen')"
        @click="closed = collapsed ? new Set() : new Set(groups.map((g) => g.id))"
      >
        <ChevronsUpDown v-if="collapsed" /><ChevronsDownUp v-else />
      </button>
    </div>
    <div v-if="groups.length" class="pl-list-grid">
      <div class="pl-list-columns pl-list-labels">
        <button @click="sort('title')" :aria-pressed="p.filters.sort === 'title'">
          {{ t('Titel') }}<ArrowDownUp />
        </button>
        <span>{{ t('Kolom') }}</span>
        <span>{{ t('Toegewezen aan') }}</span>
        <button @click="sort('priority')" :aria-pressed="p.filters.sort === 'priority'">
          {{ t('Prioriteit') }}<ArrowDownUp />
        </button>
        <button @click="sort('due')" :aria-pressed="p.filters.sort === 'due'">
          {{ t('Deadline') }}<ArrowDownUp />
        </button>
        <span class="pl-list-plan">{{ t('Planning') }}</span>
        <button class="pl-list-points" @click="sort('points')" :aria-pressed="p.filters.sort === 'points'">
          {{ t('Punten') }}<ArrowDownUp />
        </button>
      </div>
      <section v-for="group in groups.slice(0, maxGroups)" :key="group.id" :aria-label="group.title">
        <h3 v-if="groupBy !== 'none'">
          <button type="button" class="pl-list-group" :aria-expanded="!closed.has(group.id)" @click="toggle(group.id)">
            <ChevronRight /><span v-if="group.color" class="pl-dot" :style="{ background: group.color }" />
            <span class="pl-truncate">{{ group.title }}</span><span class="pl-count">{{ group.cards.length }}</span>
            <span class="pl-muted">{{ t('{points} pt', { points: fmtPoints(sum(group.cards)) }) }}</span>
          </button>
        </h3>
        <template v-if="!closed.has(group.id)">
          <article
            v-for="card in batch.items(group)"
            :key="card.id"
            :data-card="card.id"
            :aria-label="card.title"
            class="pl-list-columns pl-item"
            :class="{ 'pl-complete': isDone(card) }"
          >
            <div class="pl-item-main">
              <button
                type="button"
                class="pl-icon pl-toggle"
                :disabled="!p.edit || p.busy"
                :aria-label="
                  isDone(card)
                    ? t('Heropenen {name}', { name: card.title })
                    : t('Afronden {name}', { name: card.title })
                "
                @click="p.toggleDone(card)"
              >
                <Mark :state="card.status" />
              </button>
              <button type="button" class="pl-item-title" :title="card.title" @click="p.openCard(card.id)">
                <Mark :type="card.type" /><span class="pl-item-key">{{ p.key(card) }}</span>
                <TriangleAlert v-if="p.blocked(card)" class="pl-late" role="img" :aria-label="t('Geblokkeerd')" />
                <span class="pl-truncate">{{ card.title }}</span>
                <span v-if="p.filters.sort === 'points'" class="pl-short-points">{{
                  card.points == null ? '–' : t('{points} pt', { points: fmtPoints(card.points) })
                }}</span>
              </button>
            </div>
            <Quick :card="card" field="list" />
            <Quick :card="card" field="assignees" />
            <Quick :card="card" field="priority" />
            <Quick :card="card" field="due" />
            <Quick :card="card" field="sprint" />
            <span class="pl-list-points">{{ card.points == null ? '–' : fmtPoints(card.points) }}</span>
            <CardMenu :card="card" />
          </article>
          <button
            v-if="batch.next(group)"
            class="pl-link pl-more-rows"
            v-auto-load="() => batch.more(group)"
            @click="batch.more(group)"
          >
            {{ t('Meer kaarten ({count})', { count: batch.remaining(group) }) }}
          </button>
        </template>
      </section>
      <button
        v-if="groups.length > maxGroups"
        class="pl-link pl-more-rows"
        v-auto-load="() => (maxGroups += 12)"
        @click="maxGroups += 12"
      >
        {{ n('Nog {count} groep', 'Nog {count} groepen', groups.length - maxGroups) }}
      </button>
    </div>
    <div v-else class="pl-welcome">
      <ListFilter />
      <h3>{{ p.cards.length ? t('Geen kaarten binnen de filters') : t('Nog geen kaarten') }}</h3>
      <button v-if="p.cards.length" class="pl-alt" @click="p.clear">{{ t('Alle filters wissen') }}</button>
      <button v-else-if="p.edit" class="pl-primary" @click="p.addCard()">
        <Plus />{{ p.lists.length ? t('Nieuwe kaart') : t('Kolom toevoegen') }}
      </button>
    </div>
  </div>
</template>
