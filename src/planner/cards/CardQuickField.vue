<script setup>
import { computed, nextTick, ref, shallowRef } from 'vue'
import { CalendarPlus, Check, ChevronDown, Search, UserRoundPlus, X } from '@lucide/vue'
import { language, t } from '../../shared/i18n.js'
import { addDays, day, dueText } from '../../shared/dates.js'
import { usePlan, priorities } from '../model.js'
import Pop from '../components/PlannerPopover.vue'
import Mark from '../components/CardMark.vue'
import Avatar from '../components/UserAvatar.vue'
import Deadline from '../components/CardDeadline.vue'

const props = defineProps({ card: Object, field: String, compact: Boolean })
const p = usePlan()
const query = ref('')
const date = ref('')
const original = shallowRef(null)
const names = computed(() => props.card.assignees.map(p.nameOf).join(', ') || t('Niet toegewezen'))
const labels = {
  list: t('Kolom'),
  priority: t('Prioriteit'),
  due: t('Deadline'),
  assignees: t('Toegewezen aan'),
  sprint: t('Planning'),
}
const value = computed(() => {
  const { card, field } = props
  if (field === 'list') return card.backlog ? t('Backlog') : p.listById(card.list)?.title
  if (field === 'priority') return priorities[card.priority]?.label
  if (field === 'due') return day(card.due, true) || t('Geen deadline')
  if (field === 'assignees') return names.value
  return p.sprintById(card.sprint)?.title || (card.backlog ? t('Backlog') : t('Zonder sprint'))
})
const spoken = computed(() => {
  if (props.field !== 'due') return value.value
  return props.card.due ? dueText(props.card.due, p.today) : t('Geen datum')
})
const people = computed(() => {
  const term = query.value.trim().toLocaleLowerCase(language)
  const known = new Map(p.board.people.map((person) => [person.id, person]))
  for (const id of props.card.assignees) {
    if (!known.has(id)) known.set(id, { id, name: p.nameOf(id) })
  }
  return [...known.values()].filter((person) =>
    (person.name + ' ' + person.id).toLocaleLowerCase(language).includes(term),
  )
})
function prepare() {
  query.value = ''
  date.value = props.card.due || ''
  original.value = props.card
}
async function update(patch, close, assignee) {
  if (!p.edit || p.busy) return
  close(true)
  const { card, field } = props
  const before = original.value
  const keys = ['list', 'sprint'].includes(field) ? ['list', 'sprint', 'backlog', 'status'] : [field]
  const stale =
    assignee !== undefined
      ? before.assignees.includes(assignee) !== card.assignees.includes(assignee)
      : keys.some((key) => before[key] !== card[key])
  if (stale) {
    p.report(
      new Error(
        field === 'due'
          ? t('De deadline is intussen gewijzigd. Controleer de nieuwe datum.')
          : t('De kaart is intussen gewijzigd. Controleer de nieuwe waarde.'),
      ),
    )
    return
  }
  if (Object.entries(patch).every(([key, value]) => card[key] === value)) return
  const root = document.activeElement?.closest('#wp-planner')
  const view = p.view
  const boardId = p.board.id
  await p.change('card.update', { id: card.id, ...patch }, t('Kaart opgeslagen'))
  await nextTick()
  if (
    document.activeElement !== document.body ||
    !root?.isConnected ||
    !p.active ||
    p.current ||
    p.view !== view ||
    p.board?.id !== boardId
  )
    return
  // A regrouped row can be remounted, and filters may remove it entirely.
  const next = root.querySelector('[data-card="' + CSS.escape(card.id) + '"] .pl-inline-' + field)
  const target = next || root.querySelector('.pl-tools input')
  target?.focus({ preventScroll: true })
  if (target?.matches(':focus-visible')) target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}
function assign(id, close) {
  const ids = props.card.assignees
  update({ assignees: ids.includes(id) ? ids.filter((uid) => uid !== id) : [...ids, id] }, close, id)
}
function setDate(due, close) {
  update({ due }, close)
}
</script>
<template>
  <Pop
    :class="['pl-inline', 'pl-inline-' + field, { 'pl-inline-compact': compact }]"
    :disabled="!p.edit || p.busy"
    :label="labels[field] + ' · ' + spoken + ' · ' + p.key(card)"
    :title="labels[field] + ' · ' + value"
    :quick="field === 'assignees'"
    stay
    @opened="prepare"
  >
    <template #trigger>
      <template v-if="field === 'assignees'">
        <span v-if="card.assignees.length" class="pl-overlap" aria-hidden="true">
          <Avatar decorative v-for="uid in card.assignees.slice(0, 2)" :key="uid" :uid="uid" />
          <span v-if="card.assignees.length > 2" class="pl-face" :data-initials="'+' + (card.assignees.length - 2)" />
        </span>
        <UserRoundPlus v-else />
        <span v-if="!compact" class="pl-truncate">{{ names }}</span>
      </template>
      <template v-else-if="field === 'due'">
        <Deadline v-if="card.due" :card="card" />
        <template v-else
          ><CalendarPlus /><span v-if="!compact">{{ t('Geen datum') }}</span></template
        >
      </template>
      <Mark
        v-else-if="field === 'priority'"
        :priority="card.priority"
        :text="!compact || ['high', 'urgent'].includes(card.priority)"
      />
      <template v-else>
        <span
          v-if="field === 'list'"
          class="pl-dot"
          :style="{ background: card.backlog ? 'var(--pl-meta)' : p.listById(card.list)?.color }"
        />
        <span class="pl-truncate">{{ value }}</span><ChevronDown v-if="p.edit" />
      </template>
    </template>
    <template #default="{ close }">
      <div class="pl-pop-heading">
        <strong>{{ labels[field] }}</strong><button class="pl-icon" :aria-label="t('Sluiten')" @click="close(true)">
          <X />
        </button>
      </div>
      <template v-if="field === 'assignees'">
        <div class="pl-find">
          <Search /><input
            type="search"
            v-model="query"
            :aria-label="t('Teamleden zoeken')"
            :placeholder="t('Teamleden zoeken')"
          />
        </div>
        <div class="pl-choices">
          <button
            v-for="person in people"
            :key="person.id"
            :aria-pressed="card.assignees.includes(person.id)"
            @click="assign(person.id, close)"
          >
            <Avatar decorative :uid="person.id" /><span
              >{{ person.name
              }}<small v-if="person.id !== person.name" class="pl-person-id">{{ person.id }}</small></span
            ><Check class="pl-end" v-if="card.assignees.includes(person.id)" />
          </button>
          <p v-if="!people.length" class="pl-muted">{{ t('Geen resultaten') }}</p>
        </div>
      </template>
      <template v-else-if="field === 'priority'">
        <button v-for="(item, id) in priorities" :key="id" @click="update({ priority: id }, close)">
          <Mark :priority="id" text /><Check v-if="card.priority === id" class="pl-end" />
        </button>
      </template>
      <template v-else-if="field === 'due'">
        <button :disabled="!!card.start && card.start > p.today" @click="setDate(p.today, close)">
          {{ t('Vandaag') }}
        </button>
        <button
          :disabled="!!card.start && card.start > addDays(p.today, 1)"
          @click="setDate(addDays(p.today, 1), close)"
        >
          {{ t('Morgen') }}
        </button>
        <form class="pl-date-form" @submit.prevent="setDate(date, close)">
          <input v-model="date" type="date" required :min="card.start || undefined" :aria-label="t('Andere datum')" />
          <button type="submit" class="pl-primary" :aria-label="t('Datum opslaan')"><Check /></button>
        </form>
        <button v-if="card.due" @click="setDate('', close)"><X />{{ t('Deadline verwijderen') }}</button>
      </template>
      <template v-else-if="field === 'list'">
        <button v-for="list in p.lists" :key="list.id" @click="update({ list: list.id, backlog: false }, close)">
          <span class="pl-dot" :style="{ background: list.color }" />{{ list.title
          }}<Check class="pl-end" v-if="!card.backlog && card.list === list.id" />
        </button>
        <hr />
        <button @click="update({ backlog: true, sprint: '' }, close)">
          {{ t('Backlog') }}<Check v-if="card.backlog" class="pl-end" />
        </button>
      </template>
      <template v-else>
        <button @click="update({ sprint: '', backlog: false }, close)">
          {{ t('Bord zonder sprint') }}<Check v-if="!card.sprint && !card.backlog" class="pl-end" />
        </button>
        <button @click="update({ sprint: '', backlog: true }, close)">
          {{ t('Backlog') }}<Check v-if="card.backlog" class="pl-end" />
        </button>
        <button v-for="s in p.openSprints" :key="s.id" @click="update({ sprint: s.id, backlog: false }, close)">
          {{ s.title }}<Check v-if="card.sprint === s.id" class="pl-end" />
        </button>
      </template>
    </template>
  </Pop>
</template>
