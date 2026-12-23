<script setup>
import { t } from '../shared/i18n.js'
import { computed, ref, provide, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import {
  FolderKanban,
  Goal,
  Settings2,
  Star,
  Plus,
  UsersRound,
  Ellipsis,
  FileDown,
  Link2,
  Copy,
  Archive,
  Trash2,
  RotateCcw,
  CircleAlert,
  X,
  Tag,
  History,
  Check,
  Columns3,
  CloudOff,
  RefreshCw,
  LockKeyhole,
  ArrowRight,
  ChevronDown,
} from '@lucide/vue'
import { createPlanner } from './store/create-planner.js'
import { views, percent, isDone } from './model.js'
import { day } from '../shared/dates.js'
import Avatar from './components/UserAvatar.vue'
import Pop from './components/PlannerPopover.vue'
import Filters from './board/BoardFilters.vue'
import Kanban from './board/KanbanBoard.vue'
import BoardList from './planning/BoardList.vue'
import Backlog from './planning/BoardBacklog.vue'
import Sprints from './planning/SprintList.vue'
import Timeline from './planning/BoardTimeline.vue'
import Insights from './planning/BoardInsights.vue'
import Poker from './planning/PlanningPoker.vue'
import Settings from './board/BoardSettings.vue'
import CardEditor from './cards/CardEditor.vue'
import FormDialog from './board/FormDialog.vue'
import DeckImport from './board/DeckImport.vue'
import YouTrackImport from './board/YouTrackImport.vue'

import BoardPicker from './board/BoardPicker.vue'

defineOptions({ name: 'PlannerView' })
const props = defineProps({ active: Boolean, path: { type: String, default: '' }, store: Object })
const p = props.store || createPlanner(props)
provide('wp-planner', p)

const area = ref(),
  filterBar = ref()
const b = computed(() => p.board)
const playable = computed(() => b.value?.poker && b.value.poker.status !== 'finished')
const live = computed(() => p.activeSprint && p.filters.sprint === p.activeSprint.id)
const tools = computed(() => ['bord', 'lijst', 'backlog', 'tijdlijn'].includes(p.view))
const sprintProgress = computed(() => {
  const cards = p.cards.filter((c) => c.sprint === p.activeSprint.id)
  const done = cards.filter(isDone).length
  return { percent: percent(done, cards.length), label: t('{done} van {total} klaar', { done, total: cards.length }) }
})
const tabs = {
  bord: Kanban,
  lijst: BoardList,
  backlog: Backlog,
  sprints: Sprints,
  tijdlijn: Timeline,
  inzicht: Insights,
  poker: Poker,
}
const secondary = { tijdlijn: views.tijdlijn, inzicht: views.inzicht, poker: views.poker }
function openSecondary(id, close) {
  close(true)
  p.go(id)
}
function toggleSprint() {
  const selected = live.value
  p.filters.sprint = selected ? '' : p.activeSprint.id
  if (!tools.value) p.go('bord')
}
function keyboard(e) {
  if (!props.active || !b.value || p.current || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey)
    return
  if (
    e.target.closest?.('input,textarea,select,[contenteditable],[popover]') ||
    area.value?.querySelector(':popover-open')
  )
    return
  if (e.key === '/' && tools.value) {
    e.preventDefault()
    filterBar.value?.focus()
  }
}
function tabKeys(e) {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
  const buttons = [...e.currentTarget.querySelectorAll(':scope > button')].filter((el) => el.offsetWidth)
  const index = buttons.indexOf(e.target)
  if (index < 0 || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
  e.preventDefault()
  const step = e.key === 'ArrowRight' ? 1 : -1
  const to =
    e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length - 1 : (index + step + buttons.length) % buttons.length
  buttons[to].focus()
}
watch([() => p.view, () => b.value?.id], async () => {
  await nextTick()
  if (!area.value) return
  const tab = [...area.value.querySelectorAll('.pl-tabs > [aria-current]')].find((el) => el.offsetWidth)
  if (tab) tab.scrollIntoView({ block: 'nearest', inline: 'nearest' })
})
onMounted(() => document.addEventListener('keydown', keyboard))
onBeforeUnmount(() => document.removeEventListener('keydown', keyboard))
</script>
<template>
  <main ref="area" id="wp-planner" tabindex="-1" :aria-label="t('Planner')">
    <header class="pl-header">
      <div class="pl-project">
        <slot name="navigation" />
        <BoardPicker />
        <template v-if="b">
          <button
            type="button"
            class="pl-icon pl-star pl-project-star"
            :aria-pressed="p.favorites.has(b.id)"
            :title="t('Favoriet')"
            :aria-label="t('Favoriet bord')"
            @click="p.star(b.id)"
          >
            <Star />
          </button>
          <button
            type="button"
            v-if="p.activeSprint"
            class="pl-sprint-shortcut"
            :aria-pressed="!!live"
            :title="
              t('Filter op {name}', { name: p.activeSprint.title }) +
              ' · ' +
              day(p.activeSprint.start) +
              ' – ' +
              day(p.activeSprint.end)
            "
            @click="toggleSprint"
          >
            <Goal /><span class="pl-sprint-summary">
              <strong class="pl-truncate">{{ p.activeSprint.title }}</strong>
              <span class="pl-sprint-dates">{{ day(p.activeSprint.start) }} – {{ day(p.activeSprint.end) }}</span>
            </span>
            <span class="pl-sprint-progress" :title="sprintProgress.label">
              <span class="pl-meter" aria-hidden="true"><span :style="{ width: sprintProgress.percent + '%' }" /></span>
              {{ sprintProgress.label }}
            </span>
          </button>
          <span class="pl-flex"></span>
          <span class="pl-faces" role="group" :aria-label="t('Teamleden')">
            <span class="pl-overlap">
              <Avatar v-for="member in b.people.slice(0, 4)" :key="member.id" :uid="member.id" :name="member.name" />
              <span v-if="b.people.length > 4" class="pl-face">+{{ b.people.length - 4 }}</span>
            </span>
          </span>
          <button
            type="button"
            class="pl-alt pl-share"
            :aria-label="p.manage ? t('Delen') : t('Toegang bekijken')"
            @click="p.open('settings', { tab: 'team' })"
          >
            <UsersRound /><span>{{ p.manage ? t('Delen') : t('Toegang') }}</span>
          </button>
          <Pop class="pl-icon pl-more" :label="t('Bordmenu')" :title="t('Bordmenu')">
            <template #trigger><Ellipsis /></template>
            <button type="button" @click="p.open('settings')"><Settings2 />{{ t('Bordinstellingen') }}</button>
            <button type="button" @click="p.open('settings', { tab: 'team' })">
              <UsersRound />{{ t('Team en toegang') }}
            </button>
            <button type="button" @click="p.open('settings', { tab: 'labels' })"><Tag />{{ t('Labels') }}</button>
            <button type="button" @click="p.open('settings', { tab: 'events' })">
              <History />{{ t('Activiteit') }}
            </button>
            <button type="button" @click="p.open('settings', { tab: 'archief' })"><Archive />{{ t('Archief') }}</button>
            <button type="button" @click="p.open('settings', { tab: 'trash' })"><Trash2 />{{ t('Prullenbak') }}</button>
            <hr />
            <button type="button" @click="p.copy(p.link())"><Link2 />{{ t('Link naar bord kopiëren') }}</button>
            <button type="button" v-if="p.edit" @click="p.open('list')"><Columns3 />{{ t('Kolom toevoegen') }}</button>
            <button type="button" @click="p.open('copy')"><Copy />{{ t('Bord kopiëren') }}</button>
            <button type="button" @click="p.open('new')"><Plus />{{ t('Bord maken') }}</button>
            <button type="button" @click="p.open('import')"><FileDown />{{ t('Uit Deck importeren') }}</button>
          </Pop>
          <button
            type="button"
            v-if="p.edit"
            class="pl-primary pl-new"
            :aria-label="p.lists.length ? t('Nieuwe kaart') : t('Kolom toevoegen')"
            @click="p.addCard()"
          >
            <Plus /><span>{{ p.lists.length ? t('Nieuwe kaart') : t('Kolom toevoegen') }}</span>
          </button>
        </template>
      </div>
      <div class="pl-bar" v-if="b">
        <nav class="pl-tabs" :aria-label="t('Bordweergaven')" @keydown="tabKeys">
          <button
            v-for="(item, id) in views"
            :key="id"
            type="button"
            :class="{ 'pl-secondary-tab': secondary[id] }"
            :aria-current="p.view === id ? 'page' : undefined"
            :aria-label="id === 'poker' ? item.name : undefined"
            :aria-description="id === 'poker' && playable ? t('Actieve ronde') : undefined"
            @click="p.go(id)"
          >
            <component :is="item.icon" /><span>{{ item.name }}</span>
            <span
              v-if="id === 'poker' && playable"
              class="pl-live"
              role="img"
              :aria-label="t('Actieve ronde')"
              :title="t('Actieve stemronde')"
            ></span>
          </button>
          <Pop
            class="pl-more-views"
            :label="secondary[p.view] ? secondary[p.view].name + ' · ' + t('Meer weergaven') : t('Meer weergaven')"
            :aria-current="secondary[p.view] ? 'page' : undefined"
          >
            <template #trigger>
              <span class="pl-truncate">{{ secondary[p.view]?.name || t('Meer') }}</span><ChevronDown />
            </template>
            <template #default="{ close }">
              <button
                type="button"
                v-for="(item, id) in secondary"
                :key="id"
                :aria-current="p.view === id ? 'page' : undefined"
                @click="openSecondary(id, close)"
              >
                <component :is="item.icon" />{{ item.name }}
                <span
                  v-if="id === 'poker' && playable"
                  class="pl-live"
                  role="img"
                  :aria-label="t('Actieve ronde')"
                ></span>
                <Check v-if="p.view === id" class="pl-end" />
              </button>
            </template>
          </Pop>
        </nav>
        <Filters v-if="tools" :key="b.id" ref="filterBar" />
      </div>
    </header>
    <div v-if="p.error && !p.current" class="pl-alert" role="alert">
      <CircleAlert />{{ p.error
      }}<button type="button" class="pl-icon" :aria-label="t('Foutmelding sluiten')" @click="p.error = ''">
        <X />
      </button>
    </div>
    <div v-if="p.offline" class="pl-warning" role="status">
      <CloudOff />{{ t('Wijzigingen van anderen zijn mogelijk nog niet zichtbaar.') }}
      <button class="pl-link" type="button" @click="p.poll(true)">{{ t('Opnieuw laden') }}</button>
    </div>
    <div v-if="p.fault" class="pl-welcome">
      <CircleAlert />
      <h2>{{ t('Dit bord is niet beschikbaar') }}</h2>
      <p>{{ p.fault }}</p>
      <div class="pl-row">
        <button type="button" class="pl-alt" @click="p.route"><RefreshCw />{{ t('Opnieuw proberen') }}</button>
        <button type="button" class="pl-primary" @click="p.navigate('planner', '', true)">
          {{ t('Naar Planner') }}<ArrowRight />
        </button>
      </div>
    </div>
    <template v-else-if="b">
      <div v-if="!p.edit" class="pl-info">
        <LockKeyhole />{{
          b.deleted
            ? t('Dit bord staat in de prullenbak.')
            : b.archived
              ? t('Dit bord staat in het archief.')
              : t('Je kunt dit bord alleen bekijken.')
        }}
        <button
          v-if="p.manage"
          type="button"
          class="pl-link"
          @click="p.change('board.update', { archived: false, deleted: false }, t('Bord teruggezet'))"
        >
          <RotateCcw />{{ t('Terugzetten') }}
        </button>
        <button v-if="p.owner && b.deleted" type="button" class="pl-link pl-danger-text" @click="p.open('settings')">
          {{ t('Beheren') }}
        </button>
      </div>
      <component :is="tabs[p.view]" :key="b.id" v-bind="p.view === 'poker' ? { path } : {}" />
    </template>
    <div v-else-if="p.loading" class="pl-welcome" role="status">{{ t('Borden ophalen…') }}</div>
    <div v-else class="pl-welcome">
      <FolderKanban />
      <h2>{{ t('Plan je eerste project') }}</h2>
      <p>
        {{ t('Orden je werk op een kanbanbord, plan sprints met je team en schat samen hoeveel tijd een kaart kost.') }}
      </p>
      <div class="pl-row">
        <button type="button" class="pl-primary" @click="p.open('new')"><Plus />{{ t('Bord maken') }}</button>
        <button type="button" class="pl-alt" @click="p.open('import')">
          <FileDown />{{ t('Uit Deck importeren') }}
        </button>
      </div>
    </div>
    <div v-if="p.notice && !p.current" class="pl-toast" role="status">
      <Check />{{ p.notice
      }}<button class="pl-icon" type="button" :aria-label="t('Melding sluiten')" @click="p.notice = ''"><X /></button>
    </div>
    <template v-for="modal in p.modals" :key="modal.key">
      <CardEditor v-if="modal.name === 'card' && b" :params="modal.params" />
      <Settings v-else-if="modal.name === 'settings' && b" :params="modal.params" />
      <DeckImport v-else-if="modal.name === 'import'" />
      <YouTrackImport v-else-if="modal.name === 'youtrack'" />
      <FormDialog v-else :name="modal.name" :params="modal.params" />
    </template>
  </main>
</template>
