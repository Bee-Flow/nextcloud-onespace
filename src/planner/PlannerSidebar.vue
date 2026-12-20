<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed } from 'vue'
import {
  ChevronDown,
  ChevronRight,
  Columns3,
  Goal,
  List,
  ListChecks,
  LockKeyhole,
  PanelLeftClose,
  Plus,
  Star,
  X,
} from '@lucide/vue'
import { t } from '../shared/i18n.js'

const props = defineProps({ menu: Object, lists: Object })
const menu = props.menu
const p = menu.planner
const current = (id) => (!menu.board && menu.screen === id ? 'page' : undefined)
const sources = computed(() => (menu.board ? props.lists.sources : menu.sources))
const personal = computed(() => sources.value.filter((s) => !s.deck))
const legacy = computed(() => sources.value.filter((s) => s.deck))
const selectedBoard = (id) => menu.board && p.board?.id === id
const assignments = computed(() => new Set(menu.board ? [] : menu.projects.map((s) => s.id)))
const projects = computed(() => {
  const boards = menu.boards
  if (menu.showAll || boards.length <= 8) return boards
  const items = boards.slice(0, 7)
  const selected = boards.find((b) => selectedBoard(b.id) || current('plan:' + b.id))
  if (selected && !items.includes(selected)) items.push(selected)
  return items
})
const closeLabel = computed(() => (menu.narrow ? t('Menu sluiten') : t('Navigatie inklappen')))

function assignmentLabel(item) {
  const name = t('Mijn taken in {name}', { name: item.title })
  const count = menu.counts['plan:' + item.id]
  return count ? name + ' · ' + t('{count} open', { count }) : name
}

function tab(event) {
  if (!menu.drawer) return
  const items = [...event.currentTarget.querySelectorAll('button:enabled')].filter((el) => el.offsetWidth)
  const first = items[0],
    last = items.at(-1)
  if (event.target !== (event.shiftKey ? first : last)) return
  event.preventDefault()
  ;(event.shiftKey ? last : first).focus()
}
</script>
<template>
  <button
    v-if="menu.drawer"
    type="button"
    class="wt-shade"
    tabindex="-1"
    :aria-label="t('Menu sluiten')"
    @click="menu.toggle"
  />
  <aside
    v-show="menu.visible"
    id="wt-sidebar"
    class="wt-sidebar"
    :aria-label="t('Planner-navigatie')"
    @keydown.tab="tab"
    @keydown.esc="menu.drawer && menu.toggle()"
  >
    <div class="pw-head">
      <strong>{{ t('Planner') }}</strong>
      <button class="pw-icon" :aria-label="closeLabel" :title="closeLabel" @click="menu.toggle">
        <component :is="menu.narrow ? X : PanelLeftClose" />
      </button>
    </div>
    <nav :aria-label="t('Filter taken')">
      <button
        v-for="view in menu.filters"
        :key="view.id"
        :data-destination="view.id"
        :aria-current="current(view.id)"
        @click="menu.select(view.id)"
      >
        <component :is="view.icon" :style="{ '--tint': view.accent }" /><span>{{ view.name }}</span>
        <small v-if="menu.counts[view.id]">{{ menu.counts[view.id] }}</small>
      </button>
    </nav>
    <nav class="pw-team" :aria-label="t('Teamplanning')">
      <button
        data-destination="boards"
        :aria-current="menu.board && p.view !== 'sprints' ? 'page' : undefined"
        @click="menu.open('boards')"
      >
        <Columns3 style="--tint: #1465c7" /><span>{{ t('Borden') }}</span>
      </button>
      <button
        data-destination="sprints"
        :aria-current="menu.board && p.view === 'sprints' ? 'page' : undefined"
        @click="menu.open('sprints')"
      >
        <Goal style="--tint: #8c54c2" /><span>{{ t('Sprints') }}</span>
      </button>
    </nav>
    <div class="pw-sub">
      <button aria-controls="pw-lists" :aria-expanded="menu.listsOpen" @click="menu.listsOpen = !menu.listsOpen">
        <component :is="menu.listsOpen ? ChevronDown : ChevronRight" />{{ t('Mijn lijsten') }}
      </button>
      <button class="pw-icon" :aria-label="t('Nieuwe lijst')" :title="t('Nieuwe lijst')" @click="menu.newList">
        <Plus />
      </button>
    </div>
    <nav v-show="menu.listsOpen" id="pw-lists" :aria-label="t('Mijn lijsten')">
      <button
        v-for="s in personal"
        :key="s.key"
        :data-destination="s.key"
        :aria-current="current(s.key)"
        :title="s.name"
        @click="menu.select(s.key)"
      >
        <List :style="{ '--tint': s.color }" /><span dir="auto">{{ s.name }}</span>
        <LockKeyhole v-if="s.readOnly" class="pw-lock" :aria-label="t('Alleen lezen')" />
        <small v-if="menu.counts[s.key]">{{ menu.counts[s.key] }}</small>
      </button>
      <button v-if="menu.board && lists.failed" class="pw-retry" @click="lists.retry">
        {{ t('Lijsten opnieuw laden') }}
      </button>
      <button
        v-else-if="menu.board ? !lists.loading && !personal.length : menu.canCreate"
        class="pw-retry"
        @click="menu.newList"
      >
        <Plus />{{ t('Lijst maken') }}
      </button>
    </nav>
    <div class="pw-sub">
      <button aria-controls="pw-boards" :aria-expanded="menu.boardsOpen" @click="menu.boardsOpen = !menu.boardsOpen">
        <component :is="menu.boardsOpen ? ChevronDown : ChevronRight" />{{ t('Projectborden') }}
      </button>
      <button class="pw-icon" :aria-label="t('Nieuw bord')" :title="t('Nieuw bord')" @click="menu.open('nieuw')">
        <Plus />
      </button>
    </div>
    <nav id="pw-boards" v-show="menu.boardsOpen" class="pw-boards" :aria-label="t('Projectborden')">
      <div v-for="item in projects" :key="item.id" class="pw-project">
        <button
          :data-destination="'project:' + item.id"
          :aria-current="selectedBoard(item.id) ? 'true' : undefined"
          :title="item.title"
          @click="menu.open(item.id + (menu.board && p.view === 'sprints' ? '/sprints' : '/bord'))"
        >
          <i class="pw-color" :style="{ backgroundColor: item.color }" aria-hidden="true" />
          <span dir="auto">{{ item.title }}</span>
          <Star v-if="p.favorites.has(item.id)" class="pw-star" :aria-label="t('Favoriet')" />
          <LockKeyhole v-if="item.role === 'viewer'" class="pw-lock" :aria-label="t('Alleen lezen')" />
        </button>
        <button
          v-if="assignments.has(item.id)"
          class="pw-assigned"
          :aria-current="current('plan:' + item.id)"
          :aria-label="assignmentLabel(item)"
          :title="assignmentLabel(item)"
          @click="menu.select('plan:' + item.id)"
        >
          <ListChecks /><small v-if="menu.counts['plan:' + item.id]">{{ menu.counts['plan:' + item.id] }}</small>
        </button>
      </div>
      <button v-if="p.boardsFailed" class="pw-retry" @click="p.ensureBoards(true)">
        {{ t('Borden opnieuw laden') }}
      </button>
      <button v-else-if="!projects.length && !p.boardsLoading" class="pw-retry" @click="menu.open('nieuw')">
        <Plus />{{ t('Bord maken') }}
      </button>
      <button v-else-if="menu.boards.length > 8" class="pw-retry" @click="menu.showAll = !menu.showAll">
        {{ menu.showAll ? t('Minder weergeven') : t('Alle borden ({count})', { count: menu.boards.length }) }}
      </button>
    </nav>
    <template v-if="legacy.length">
      <h3>{{ t('Oude borden') }}</h3>
      <nav :aria-label="t('Uit Deck')">
        <button
          v-for="s in legacy"
          :key="s.key"
          :data-destination="s.key"
          :aria-current="current(s.key)"
          :title="s.name"
          @click="menu.select(s.key)"
        >
          <Columns3 /><span dir="auto">{{ s.name.replace(/^Deck: /, '') }}</span
          ><LockKeyhole class="pw-lock" />
        </button>
      </nav>
    </template>
  </aside>
</template>
