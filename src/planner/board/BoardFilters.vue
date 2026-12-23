<script setup>
import { t, n, language } from '../../shared/i18n.js'
import { computed, ref, nextTick } from 'vue'
import {
  ArrowDownUp,
  Check,
  ListFilter,
  RotateCcw,
  Search,
  X,
  UserRound,
  ArrowRight,
  CalendarClock,
  TriangleAlert,
  UserRoundMinus,
} from '@lucide/vue'
import { usePlan, types, priorities, states } from '../model.js'
import SavedFilters from './SavedFilters.vue'
import Pop from '../components/PlannerPopover.vue'
const p = usePlan(),
  f = p.filters
const search = ref(),
  chips = ref()
const sorts = {
  '': t('Handmatig'),
  priority: t('Prioriteit'),
  due: t('Deadline'),
  points: t('Story points'),
  updated: t('Laatst gewijzigd'),
  title: t('Titel'),
}
const names = (entries) => Object.entries(entries).map(([id, item]) => ({ id, title: item.label }))
const fields = computed(() => [
  { key: 'type', label: t('Kaarttype'), empty: t('Alle typen'), items: names(types) },
  {
    key: 'status',
    label: t('Status'),
    empty: t('Alle statussen'),
    items: [{ id: 'open', title: t('Openstaand') }, ...names(states), { id: 'blocked', title: t('Geblokkeerd') }],
  },
  { key: 'priority', label: t('Prioriteit'), empty: t('Alle prioriteiten'), items: names(priorities) },
  {
    key: 'due',
    label: t('Deadline'),
    empty: t('Alle datums'),
    items: [
      { id: 'late', title: t('Te laat') },
      { id: 'today', title: t('Vandaag') },
      { id: 'soon', title: t('Komende week') },
      { id: 'none', title: t('Geen deadline') },
    ],
  },
  { key: 'label', label: t('Label'), empty: t('Alle labels'), items: p.board.labels },
  {
    key: 'assignee',
    label: t('Toegewezen aan'),
    empty: t('Iedereen'),
    items: [
      { id: '-', title: t('Niemand') },
      ...p.board.people.map((person) => ({ id: person.id, title: person.name })),
    ],
  },
  {
    key: 'sprint',
    label: t('Sprint'),
    empty: t('Alle sprints'),
    items: [{ id: '-', title: t('Zonder sprint') }, ...p.board.sprints],
  },
  { key: 'parent', label: t('Epic'), empty: t('Alle epics'), items: p.cards.filter((c) => c.type === 'epic') },
])
const shortcuts = computed(() =>
  [
    { key: 'due', value: 'late', label: t('Te laat'), icon: CalendarClock },
    { key: 'status', value: 'blocked', label: t('Geblokkeerd'), icon: TriangleAlert },
    { key: 'assignee', value: '-', label: t('Niet toegewezen'), icon: UserRoundMinus },
  ].map((item) => ({ ...item, count: p.countFor(item.key, item.value, p.view === 'bord') })),
)
function toggle(item) {
  if (item.key === 'assignee') f.mine = false
  f[item.key] = f[item.key] === item.value ? '' : item.value
}
function mine() {
  f.mine = !f.mine
  if (f.mine && f.assignee === '-') f.assignee = ''
}
const active = computed(() =>
  fields.value
    .filter((field) => f[field.key])
    .map((field) => ({
      key: field.key,
      label: field.label,
      title: field.items.find((item) => item.id === f[field.key])?.title || t('Onbekend'),
    })),
)
const number = computed(() => active.value.length)
const backlog = computed(() => (p.view === 'bord' ? p.visible.filter((c) => c.backlog).length : 0))
const results = computed(() => p.visible.length - backlog.value)
const sorted = computed(() => f.sort && p.view !== 'tijdlijn')
const filtered = computed(() => number.value || f.mine || f.query)
function focus() {
  search.value?.focus()
  search.value?.select()
}
async function remove(key, index) {
  f[key] = ''
  await nextTick()
  const buttons = chips.value?.querySelectorAll('button')
  const target = buttons?.[index] || buttons?.[index - 1] || search.value
  target?.focus()
}
function clear() {
  p.clear()
  focus()
}
defineExpose({ focus })
function clearSearch() {
  f.query = ''
  focus()
}
</script>
<template>
  <div class="pl-tools">
    <div class="pl-find">
      <Search /><input
        ref="search"
        v-model="f.query"
        type="search"
        :aria-label="t('Zoeken op het bord')"
        :placeholder="t('Zoek kaarten')"
        aria-keyshortcuts="/"
        @keydown.esc.stop="f.query = ''"
      /><button v-if="f.query" type="button" class="pl-icon" :title="t('Zoekveld wissen')" @click="clearSearch">
        <X /></button
      ><kbd v-else>/</kbd>
    </div>
    <button
      class="pl-tool-button"
      :aria-label="t('Van mij · Aan mij toegewezen')"
      :title="t('Aan mij toegewezen')"
      :aria-pressed="f.mine"
      @click="mine"
    >
      <UserRound /><span>{{ t('Van mij') }}</span>
    </button>
    <button
      v-for="item in shortcuts"
      :key="item.key"
      type="button"
      class="pl-tool-button pl-preset"
      :data-preset="item.key"
      :aria-pressed="f[item.key] === item.value"
      :title="p.view === 'tijdlijn' ? item.label + ' · ' + t('Alle datums') : item.label"
      @click="toggle(item)"
    >
      <component :is="item.icon" /><span>{{ item.label }}</span
      ><em>{{ item.count }}</em>
    </button>
    <span class="pl-flex" />
    <SavedFilters :fields="fields" :sorts="sorts" />
    <Pop
      stay
      wide
      :label="number ? t('Filters {count}', { count: number }) : t('Filters')"
      :title="t('Filters')"
      class="pl-tool-button"
      :class="{ 'pl-selected': number > 0 }"
    >
      <template #trigger
        ><ListFilter /><span>{{ t('Filters') }}</span
        ><em v-if="number" aria-hidden="true" :data-count="number"
      /></template>
      <template #default="{ close }">
        <div class="pl-pop-heading">
          <strong>{{ t('Filters') }}</strong><button class="pl-icon" :title="t('Sluiten')" @click="close(true)">
            <X />
          </button>
        </div>
        <div class="pl-narrow-presets">
          <button
            v-for="item in shortcuts"
            :key="item.key"
            type="button"
            class="pl-tool-button"
            :aria-pressed="f[item.key] === item.value"
            @click="toggle(item)"
          >
            <component :is="item.icon" />{{ item.label }}<em>{{ item.count }}</em>
          </button>
        </div>
        <div class="pl-fields">
          <label v-for="field in fields" :key="field.key"
            >{{ field.label }}
            <select v-model="f[field.key]" @change="field.key === 'assignee' && f.assignee === '-' && (f.mine = false)">
              <option value="">{{ field.empty }}</option>
              <option v-for="item in field.items" :key="item.id" :value="item.id">{{ item.title }}</option>
            </select>
          </label>
        </div>
        <div class="pl-pop-foot">
          <button class="pl-link" @click="p.clear"><RotateCcw />{{ t('Wissen') }}</button
          ><button class="pl-primary" @click="close(true)">{{ t('Gereed') }}</button>
        </div>
      </template>
    </Pop>
    <Pop
      v-if="p.view !== 'tijdlijn'"
      :label="f.sort ? t('Kaarten sorteren · {order}', { order: sorts[f.sort] }) : t('Kaarten sorteren')"
      :title="t('Sorteren op {order}', { order: sorts[f.sort].toLocaleLowerCase(language) })"
      class="pl-tool-button"
      :class="{ 'pl-selected': !!f.sort }"
    >
      <template #trigger
        ><ArrowDownUp /><span>{{ t('Sorteren') }}</span></template
      >
      <div class="pl-pop-heading">
        <strong>{{ t('Sorteren op') }}</strong>
      </div>
      <button v-for="(label, key) in sorts" :key="key" @click="f.sort = key">
        {{ label }}<Check v-if="f.sort === key" class="pl-end" />
      </button>
    </Pop>
  </div>
  <div v-if="filtered || sorted" class="pl-filter-info">
    <div class="pl-filter-results">
      <template v-if="p.view === 'tijdlijn'">
        <span role="status">{{ t('Alle datums') }} · {{ n('{count} kaart', '{count} kaarten', results) }}</span>
        <button v-if="results" type="button" class="pl-link" @click="p.go('lijst')">
          {{ t('Lijst') }}<ArrowRight />
        </button>
      </template>
      <span v-else role="status">{{ n('{count} kaart zichtbaar', '{count} kaarten zichtbaar', results) }}</span>
      <button v-if="backlog && filtered" type="button" class="pl-link" @click="p.go('backlog')">
        {{ t('{count} in de backlog', { count: backlog }) }}<ArrowRight />
      </button>
    </div>
    <div v-if="active.length || sorted" ref="chips" class="pl-filter-chips">
      <button
        v-for="(item, index) in active"
        :key="item.key"
        type="button"
        :title="item.label + ' · ' + item.title"
        :aria-label="t('Filter verwijderen · {label} · {value}', { label: item.label, value: item.title })"
        @click="remove(item.key, index)"
      >
        <span class="pl-truncate">{{ item.title }}</span><X />
      </button>
      <button
        v-if="sorted"
        type="button"
        :title="t('Kies handmatig sorteren om kaarten te slepen.')"
        :aria-label="sorts[f.sort] + ' · ' + t('Handmatig sorteren')"
        @click="remove('sort', active.length)"
      >
        <ArrowDownUp />{{ sorts[f.sort] }}<X />
      </button>
    </div>
    <button type="button" class="pl-link pl-clear" @click="clear"><X />{{ t('Alle filters wissen') }}</button>
  </div>
</template>
