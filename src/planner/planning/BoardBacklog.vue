<script setup>
import { t, n } from '../../shared/i18n.js'
import { computed, ref, watch } from 'vue'
import {
  Plus,
  Goal,
  ListChecks,
  CircleCheckBig,
  Columns3,
  ChevronDown,
  ChevronRight,
  Archive,
  X,
  Play,
  Flag,
  Network,
  Check,
} from '@lucide/vue'
import { usePlan, sum, priorities, states } from '../model.js'
import { day } from '../../shared/dates.js'
import { vSort } from '../board/sortable.js'
import { useBatches, vAutoLoad } from '../board/batches.js'
import CardRow from '../cards/CardRow.vue'
const p = usePlan()
const batch = useBatches(p)
const byParent = ref(false)
// Hierarchy groups contain entire card trees, so render fewer at a time.
const groupSize = computed(() => (byParent.value ? 8 : 25))
const maxGroups = ref(groupSize.value)
function moreGroups() {
  if (!p.dragging) maxGroups.value += groupSize.value
}
const closed = ref(new Set())
const chosen = ref([])
const bulk = ref('planning'),
  value = ref('')
watch([groupSize, p.filters], () => {
  maxGroups.value = groupSize.value
})
const apt = computed(() => p.edit && !byParent.value && !p.filters.sort)
const groups = computed(() => {
  if (byParent.value) {
    const map = new Map(p.visible.map((c) => [c.id, { card: c, children: [] }]))
    const groups = []
    for (const node of map.values()) {
      const parent = map.get(node.card.parent)
      if (parent) parent.children.push(node)
    }
    const add = (node, out, depth = 0) => {
      out.push({ ...node.card, depth })
      node.children.forEach((child) => add(child, out, depth + 1))
    }
    const loose = { id: 'loose', title: t('Zonder bovenliggende kaart'), icon: ListChecks, cards: [] }
    for (const node of map.values()) {
      if (map.has(node.card.parent)) continue
      if (!node.children.length && node.card.type !== 'epic') {
        loose.cards.push(node.card)
        continue
      }
      const group = { id: node.card.id, title: node.card.title, icon: Network, cards: [], parent: node.card }
      add(node, group.cards)
      groups.push(group)
    }
    if (loose.cards.length || !groups.length) groups.push(loose)
    return groups
  }
  const backlog = { id: 'backlog', title: t('Backlog'), icon: ListChecks, cards: [] }
  const board = { id: 'board', title: t('Bord zonder sprint'), icon: Columns3, cards: [] }
  const history = { id: 'closed', title: t('Eerdere sprints'), icon: CircleCheckBig, cards: [] }
  const groups = p.openSprints
    .map((s) => ({ id: s.id, title: s.title, icon: Goal, cards: [], sprint: s }))
    .sort(
      (a, b) =>
        Number(b.sprint.status === 'active') - Number(a.sprint.status === 'active') ||
        a.sprint.start.localeCompare(b.sprint.start),
    )
  const map = new Map(groups.map((g) => [g.id, g]))
  for (const c of p.visible) {
    const target = c.backlog ? backlog : c.sprint ? map.get(c.sprint) || history : board
    target.cards.push(c)
  }
  const active = groups.filter((g) => g.sprint.status === 'active')
  const planned = groups.filter((g) => g.sprint.status === 'planned')
  return [
    backlog,
    ...active,
    ...planned,
    ...(board.cards.length || !groups.length ? [board] : []),
    ...(history.cards.length ? [history] : []),
  ]
})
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
    })[bulk.value],
)
watch(
  () => p.visible,
  (items) => {
    const ids = new Set(items.map((c) => c.id))
    chosen.value = chosen.value.filter((id) => ids.has(id))
  },
)
function selectAll(group) {
  const next = new Set(chosen.value)
  const all = group.cards.every((c) => next.has(c.id))
  group.cards.forEach((c) => (all ? next.delete(c.id) : next.add(c.id)))
  chosen.value = [...next]
}
function toggle(id) {
  if (closed.value.has(id)) closed.value.delete(id)
  else closed.value.add(id)
}
function target(id) {
  return { backlog: id === 'backlog' || id === '-', sprint: ['backlog', 'board', '-'].includes(id) ? '' : id }
}
function add(group) {
  if (byParent.value) {
    const c = group.parent
    p.addCard(
      c
        ? {
            parent: c.id,
            type: c.type === 'epic' ? 'story' : c.type === 'story' ? 'task' : 'subtask',
            backlog: c.backlog,
            sprint: c.sprint,
          }
        : { backlog: true },
    )
  } else p.addCard(target(group.id))
}
function move({ to, item, before }) {
  const id = item.dataset.card
  p.change('card.update', { id, ...target(to.dataset.group), before: before || to.dataset.next || '' })
}
function drag(value) {
  p.dragging = value
}
async function apply(patch) {
  const count = chosen.value.length
  const result = await p.change(
    'card.bulk',
    { ids: chosen.value, patch },
    n('{count} kaart bijgewerkt', '{count} kaarten bijgewerkt', count),
  )
  if (result) chosen.value = []
  return result
}
function commit() {
  if (!value.value) return
  const patch =
    bulk.value === 'planning'
      ? target(value.value)
      : {
          [bulk.value]: ['assignees', 'labels'].includes(bulk.value)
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
    () => apply({ archived: true }),
    false,
  )
}
</script>
<template>
  <div class="pl-scroll">
    <div class="pl-backlog">
      <div class="pl-section-heading">
        <h2>
          {{ byParent ? t('Hiërarchie') : t('Backlog') }}<span class="pl-count">{{ p.visible.length }}</span>
        </h2>
        <div class="pl-row">
          <button type="button" class="pl-alt" :aria-pressed="byParent" @click="byParent = !byParent">
            <Network />{{ t('Hiërarchie') }}
          </button>
          <button type="button" v-if="p.edit" class="pl-alt" @click="p.open('sprint')">
            <Goal />{{ t('Sprint maken') }}
          </button>
        </div>
      </div>
      <div v-if="chosen.length && p.edit" class="pl-bulk">
        <button type="button" class="pl-icon" :aria-label="t('Selectie opheffen')" @click="chosen = []"><X /></button>
        <strong>{{ t('{count} geselecteerd', { count: chosen.length }) }}</strong>
        <select v-model="bulk" :aria-label="t('Geselecteerde kaarten wijzigen')" @change="value = ''">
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
        <button type="button" class="pl-primary" @click="commit" :disabled="!value || p.busy || chosen.length > 250">
          <Check />{{ t('Toepassen') }}
        </button>
        <button type="button" class="pl-alt" @click="archive" :disabled="p.busy || chosen.length > 250">
          <Archive />{{ t('Archiveren') }}
        </button>
        <p v-if="chosen.length > 250">{{ t('Selecteer maximaal 250 kaarten.') }}</p>
      </div>
      <section v-for="group in groups.slice(0, maxGroups)" :key="group.id" class="pl-group">
        <div class="pl-group-head">
          <input
            v-if="p.edit"
            type="checkbox"
            :aria-label="t('Selecteer alle kaarten in {name}', { name: group.title })"
            :disabled="!group.cards.length"
            :checked="group.cards.length > 0 && group.cards.every((c) => chosen.includes(c.id))"
            :indeterminate="
              group.cards.some((c) => chosen.includes(c.id)) && !group.cards.every((c) => chosen.includes(c.id))
            "
            @change="selectAll(group)"
          />
          <button type="button" class="pl-simple" :aria-expanded="!closed.has(group.id)" @click="toggle(group.id)">
            <ChevronRight v-if="closed.has(group.id)" /><ChevronDown v-else /> <component :is="group.icon" /><span
              class="pl-truncate"
              >{{ group.title }}</span
            ><span class="pl-count">{{ group.cards.length }}</span>
          </button>
          <span class="pl-chip pl-green" v-if="group.sprint?.status === 'active'">{{ t('Actief') }}</span>
          <span v-if="group.sprint" class="pl-muted">{{ day(group.sprint.start) }} – {{ day(group.sprint.end) }}</span>
          <span class="pl-flex"></span>
          <span class="pl-muted">{{ n('{count} punt', '{count} punten', sum(group.cards)) }}</span>
          <button
            type="button"
            v-if="p.edit && group.sprint?.status === 'active'"
            class="pl-alt pl-compact"
            @click="p.open('close-sprint', { sprint: group.sprint })"
          >
            <Flag />{{ t('Afronden') }}
          </button>
          <button
            type="button"
            v-if="p.edit && group.sprint?.status === 'planned' && !p.activeSprint"
            class="pl-alt pl-compact"
            @click="p.change('sprint.start', { id: group.id }, t('Sprint gestart'))"
          >
            <Play />{{ t('Starten') }}
          </button>
          <button
            type="button"
            class="pl-icon"
            v-if="p.edit && group.id !== 'closed'"
            :aria-label="t('Nieuwe kaart in {name}', { name: group.title })"
            :title="t('Kaart toevoegen')"
            @click="add(group)"
          >
            <Plus />
          </button>
        </div>
        <div
          v-show="!closed.has(group.id)"
          :data-group="group.id"
          :data-next="batch.next(group)"
          class="pl-group-list"
          v-sort="{
            group: 'wp-planner-groups',
            handle: '.pl-row-handle',
            draggable: '.pl-card-row',
            direction: 'vertical',
            change: move,
            drag,
            lock: !apt || p.busy || group.id === 'closed',
          }"
        >
          <CardRow
            v-for="c in batch.items(group)"
            :key="c.id"
            v-model="chosen"
            :card="c"
            :selectable="p.edit"
            :drag="apt && group.id !== 'closed'"
            :depth="c.depth"
          />
          <button v-if="batch.next(group)" type="button" class="pl-link pl-more-rows" @click="batch.more(group)">
            {{ t('Meer kaarten ({count})', { count: batch.remaining(group) }) }}
          </button>
          <div v-if="!group.cards.length" class="pl-group-empty">
            {{
              p.filterCount
                ? t('Geen kaarten binnen de filters')
                : apt
                  ? t('Sleep hier een kaart naartoe')
                  : t('Nog geen kaarten')
            }}
          </div>
        </div>
      </section>
      <button
        v-if="groups.length > maxGroups"
        type="button"
        class="pl-alt"
        v-auto-load="moreGroups"
        @click="moreGroups"
      >
        {{ t('Meer groepen ({count})', { count: groups.length - maxGroups }) }}
      </button>
    </div>
  </div>
</template>
