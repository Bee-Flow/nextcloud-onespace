<script setup>
import {
  BadgeCheck,
  Check,
  ChevronDown,
  CircleAlert,
  CircleCheckBig,
  Columns3,
  List,
  ListFilter,
  PanelLeft,
  PencilLine,
  Plus,
  RefreshCw,
  Search,
  X,
} from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { navigate } from '../shared/navigate.js'
import { useTaskView } from './useTaskView.js'
import { useTaskActions } from './useTaskActions.js'
import { useTaskScreen } from './useTaskScreen.js'
import TaskEditor from './TaskEditor.vue'
import TaskSidebar from './TaskSidebar.vue'
import TaskRows from './TaskRows.vue'

defineOptions({ name: 'TasksView' })
const props = defineProps({ active: Boolean, path: String, draft: Object, data: { type: Object, required: true } })

const data = props.data
const { tasks, writable, projects, loading, refreshing, busy, errors, markers } = data
const view = useTaskView(data)
const {
  today,
  screen,
  groupBy,
  query,
  showDone,
  mobileMenu,
  unavailable,
  listArea,
  collapsed,
  fullDate,
  filters,
  personal,
  oldBoards,
  current,
  list,
  counts,
  selected,
  totalDone,
  sourceMap,
  parentOf,
  childrenOf,
  pendingRows,
  defaults,
  assignedSource,
  groups,
  select,
} = view
const actions = useTaskActions(props, data, view)
const {
  connected,
  canAddByTitle,
  newTitle,
  editor,
  saving,
  issue,
  notice,
  problematic,
  undo,
  quick,
  add,
  addByTitle,
  edit,
  close,
  submit,
  remove,
  change,
  complete,
  reverse,
} = actions
const { reload, menuButton, sidebar, search } = useTaskScreen(props, data, view, actions)
</script>
<template>
  <main id="wp-tasks" tabindex="-1" :aria-label="t('Mijn taken')" :class="{ 'wt-menu-open': mobileMenu }">
    <button
      v-if="mobileMenu"
      type="button"
      class="wt-shade"
      tabindex="-1"
      :aria-label="t('Menu sluiten')"
      @click="mobileMenu = false"
    ></button>
    <aside ref="sidebar" id="wt-sidebar" class="wt-sidebar" :aria-label="t('Taakweergaven')">
      <TaskSidebar
        :screen="screen"
        :filters="filters"
        :counts="counts"
        :personal="personal"
        :old-boards="oldBoards"
        :projects="projects"
        :can-create="!writable.length && !loading"
        @select="select"
        @new-list="edit(null, true)"
        @close="mobileMenu = false"
      />
    </aside>
    <section class="wt-surface" :inert="mobileMenu">
      <div class="wt-top">
        <div class="wt-heading">
          <button
            ref="menuButton"
            type="button"
            class="wt-icon wt-mobile"
            aria-controls="wt-sidebar"
            :aria-expanded="mobileMenu"
            :aria-label="t('Lijsten en filters')"
            @click="mobileMenu = !mobileMenu"
          >
            <PanelLeft />
          </button>
          <div class="wt-name">
            <h2>{{ current.name }}</h2>
            <p>
              {{ fullDate
              }}<span v-if="screen !== 'done'"> · {{ t('{count} open', { count: selected.length - totalDone }) }}</span>
            </p>
          </div>
          <button
            v-if="list?.rename"
            type="button"
            class="wt-icon"
            :aria-label="t('Lijst bewerken')"
            :title="t('Lijst bewerken')"
            @click="edit(list, true)"
          >
            <PencilLine />
          </button>
          <div
            class="wt-progress"
            v-if="selected.length && screen !== 'done'"
            :style="{ '--pct': (100 * totalDone) / selected.length + '%' }"
          >
            <div class="wt-wheel"><Check /></div>
            <span
              ><b>{{ t('{done} van {count}', { done: totalDone, count: selected.length }) }}</b>
              {{ t('voltooid') }}</span
            >
          </div>
          <button v-if="list?.deck" class="wt-primary" @click="navigate('planner', 'import')">
            <Columns3 />{{ t('Importeren') }}
          </button>
          <button v-else-if="list?.board" class="wt-primary" @click="navigate('planner', list.id)">
            <Columns3 />{{ t('Naar bord') }}
          </button>
          <button
            v-else
            :key="screen + '|' + assignedSource"
            class="wt-primary wt-new-task"
            :disabled="loading || unavailable"
            :onespaceAction.prop="canAddByTitle ? addByTitle : null"
            @click="edit()"
          >
            <Plus />{{ t('Nieuwe taak') }}
          </button>
        </div>
        <div class="wt-toolbar">
          <label class="wt-search"
            ><Search /><input
              ref="search"
              v-model="query"
              type="search"
              :placeholder="t('Zoeken in taken')"
              :aria-label="t('Zoeken in taken')"
            /><kbd v-if="!query">/</kbd></label
          >
          <div class="wt-hflex"></div>
          <button
            v-if="screen !== 'done'"
            class="wt-toggle"
            :title="showDone ? t('Voltooide taken verbergen') : t('Voltooide taken tonen')"
            :aria-pressed="showDone"
            :aria-label="t('Voltooide taken tonen')"
            @click="showDone = !showDone"
          >
            <CircleCheckBig /><span>{{ t('Voltooide taken') }}</span>
          </button>
          <label class="wt-select">
            <ListFilter />
            <select v-model="groupBy" :aria-label="t('Groeperen op')" @change="collapsed.clear()">
              <option value="due">{{ t('Einddatum') }}</option>
              <option value="source">{{ t('Lijst of bord') }}</option>
              <option value="priority">{{ t('Prioriteit') }}</option>
              <option value="alpha">{{ t('Taaknaam') }}</option>
            </select>
            <ChevronDown />
          </label>
          <button
            class="wt-icon"
            :disabled="refreshing || busy.size > 0"
            :aria-label="t('Taken vernieuwen')"
            :title="t('Vernieuwen')"
            @click="reload()"
          >
            <RefreshCw :class="{ 'wt-spin': refreshing }" />
          </button>
        </div>
        <p v-if="errors.dav || errors.planner" class="wt-error" role="alert">
          <CircleAlert />{{ errors.dav }} {{ errors.planner }}
        </p>
      </div>
      <div class="wt-scroll" ref="listArea">
        <div
          v-if="
            !unavailable && !list?.board && !list?.readOnly && !list?.deck && !['done', 'assigned'].includes(screen)
          "
          class="wt-quick"
        >
          <Plus />
          <form style="display: contents" @submit.prevent="add()">
            <input
              v-model="newTitle"
              ref="quick"
              type="text"
              :aria-label="t('Snel een taak toevoegen')"
              :placeholder="t('Taak toevoegen')"
              maxlength="512"
            />
            <button v-if="newTitle" class="wt-primary" :disabled="busy.has('new') || loading || !newTitle.trim()">
              {{ t('Toevoegen') }}
            </button>
          </form>
          <span v-if="!newTitle" class="wt-destination"
            ><List />{{ writable.find((s) => s.key === assignedSource)?.name || t('Taken') }}</span
          >
        </div>
        <div v-if="loading && !tasks.length" class="wt-loading" role="status">{{ t('Taken laden…') }}</div>
        <div v-else-if="!groups.length && (errors.dav || errors.planner)" class="wt-empty">
          <button type="button" :disabled="refreshing || busy.size > 0" @click="reload()">
            <RefreshCw />{{ t('Opnieuw proberen') }}
          </button>
        </div>
        <div v-else-if="!groups.length" class="wt-empty" role="status">
          <BadgeCheck v-if="!query" /><Search v-else />
          <h3>
            {{
              query
                ? t('Geen taken gevonden')
                : screen === 'done'
                  ? t('Nog geen voltooide taken')
                  : t('Geen open taken')
            }}
          </h3>
          <button v-if="query" type="button" @click="query = ''">{{ t('Zoekopdracht wissen') }}</button>
          <button v-else-if="totalDone && !showDone" @click="showDone = true">{{ t('Voltooide taken tonen') }}</button>
          <button v-else-if="screen !== 'all'" @click="select('all')">{{ t('Naar Mijn taken') }}</button>
        </div>
        <section
          v-for="group in groups"
          :key="group.key"
          class="wt-group"
          v-memo="[group, collapsed.has(group.key), today, sourceMap, pendingRows]"
        >
          <h3>
            <button
              :aria-expanded="!collapsed.has(group.key)"
              :class="{ 'wt-overdue': groupBy === 'due' && group.order === 0 }"
              @click="collapsed.has(group.key) ? collapsed.delete(group.key) : collapsed.add(group.key)"
            >
              <ChevronDown />{{ group.name }}<small>{{ group.items.length }}</small>
            </button>
          </h3>

          <TaskRows
            v-if="!collapsed.has(group.key)"
            :items="group.items"
            :today="today"
            :busy="busy"
            :markers="markers"
            :source-map="sourceMap"
            :children-of="childrenOf"
            :parent-of="parentOf"
            :complete="connected ? complete : null"
            @edit="edit"
            @change="change"
          />
        </section>
      </div>
    </section>
    <TaskEditor
      v-if="editor"
      :key="editor.nonce"
      :active="active"
      :prefill="editor.prefill"
      :file-id="editor.fileId"
      :item="editor.item"
      :parent="editor.parent"
      :list-editor="editor.listEditor"
      :lists="writable"
      :source-key="editor.parent?.sourceKey || assignedSource"
      :task-access="editor.access"
      :save-task="submit"
      :children="childrenOf(editor.item)"
      :defaults="editor.due ? { due: editor.due, priority: 'normal' } : defaults"
      :busy="saving"
      :error="issue"
      @close="close"
      @save="submit"
      @remove="remove"
      @open="edit"
      @add-child="edit(null, false, editor.item)"
      @toggle="(item) => change(item, { done: !item.done })"
    />
    <div
      v-if="notice && !editor"
      class="wt-notice"
      :class="{ 'wt-problem': problematic }"
      :role="problematic ? 'alert' : 'status'"
    >
      {{ notice }}<button v-if="undo" type="button" @click="reverse">{{ t('Ongedaan maken') }}</button>
      <button type="button" class="wt-icon" :aria-label="t('Sluiten')" @click="notice = ''"><X /></button>
    </div>
  </main>
</template>
