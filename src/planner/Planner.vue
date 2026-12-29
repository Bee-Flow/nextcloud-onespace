<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, ref, provide, onMounted, onBeforeUnmount } from 'vue'
import {
  ArrowRight,
  Check,
  CircleAlert,
  CloudOff,
  FileDown,
  FolderKanban,
  LockKeyhole,
  Plus,
  RefreshCw,
  RotateCcw,
  X,
} from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { createPlanner } from './store/create-planner.js'
import BoardActions from './board/BoardActions.vue'
import BoardViews from './board/BoardViews.vue'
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

defineOptions({ name: 'PlannerView' })
const props = defineProps({ active: Boolean, path: { type: String, default: '' }, store: Object })
const p = props.store || createPlanner(props)
provide('wp-planner', p)

const area = ref()
const filterBar = ref()
const b = computed(() => p.board)
const tools = computed(() => ['bord', 'lijst', 'backlog', 'tijdlijn'].includes(p.view))
const tabs = {
  bord: Kanban,
  lijst: BoardList,
  backlog: Backlog,
  sprints: Sprints,
  tijdlijn: Timeline,
  inzicht: Insights,
  poker: Poker,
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
onMounted(() => document.addEventListener('keydown', keyboard))
onBeforeUnmount(() => document.removeEventListener('keydown', keyboard))
</script>
<template>
  <main ref="area" id="wp-planner" tabindex="-1" :aria-label="t('Planner')">
    <header class="pl-header">
      <BoardActions :filterable="tools">
        <template #navigation><slot name="navigation" /></template>
      </BoardActions>
      <div class="pl-bar" v-if="b">
        <BoardViews />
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
