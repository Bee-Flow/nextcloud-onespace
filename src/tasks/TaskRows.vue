<script setup>
import {
  ArrowUpRight,
  CalendarClock,
  CalendarDays,
  Check,
  CornerDownRight,
  FileText,
  List,
  ListChecks,
  LockKeyhole,
  Repeat,
  Star,
} from '@lucide/vue'
import { t } from '../shared/i18n.js'
import WorkspaceAction from '../shared/WorkspaceAction.vue'
import { types } from '../planner/tasks.js'
import { day, dueText } from '../shared/dates.js'
import TaskFileShortcut from './TaskFileShortcut.vue'
import { important } from './task-groups.js'

const props = defineProps({
  items: Array,
  today: String,
  busy: Set,
  markers: Map,
  sourceMap: Map,
  childrenOf: Function,
  parentOf: Function,
  complete: Function,
})
const emit = defineEmits(['edit', 'change'])
const late = (item) => Boolean(!item.done && item.due && item.due < props.today)
</script>
<template>
  <ul class="wt-rows">
    <!-- Match the normal row height while off-screen. Keep every item
       in the DOM for keyboard navigation, search and assistive tools. -->
    <li
      v-for="item in items"
      :key="item.key"
      class="wt-row"
      style="content-visibility: auto; contain-intrinsic-block-size: auto 65px"
      :class="{ 'wt-complete': item.done, 'wt-project': item.boardId }"
      :data-task="item.key"
    >
      <button
        type="button"
        class="wt-check"
        :onespaceAction.prop="!complete || item.done || item.readOnly ? null : () => complete(item)"
        :aria-pressed="markers.get(item.key)?.done ?? item.done"
        :disabled="item.readOnly || busy.has(item.key)"
        :aria-label="
          item.done ? t('Heropen {title}', { title: item.title }) : t('Voltooi {title}', { title: item.title })
        "
        :title="item.readOnly ? t('Alleen-lezen') : item.done ? t('Taak heropenen') : t('Taak voltooien')"
        @click="emit('change', item, { done: !item.done })"
      >
        <Check />
      </button>
      <button
        type="button"
        class="wt-open"
        @click="emit('edit', item)"
        :title="item.boardId ? t('Open kaart in Planner') : item.title"
      >
        <span class="wt-content">
          <span class="wt-title">
            <CornerDownRight v-if="item.parent" />
            <span>{{ item.title }}</span>
            <LockKeyhole v-if="item.readOnly" />
            <Repeat v-if="item.recurring" />
            <FileText v-if="item.description" class="wt-file" />
            <small v-if="childrenOf(item).length" class="wt-steps"
              ><ListChecks />{{ childrenOf(item).filter((task) => task.done).length }}/{{
                childrenOf(item).length
              }}</small
            >
          </span>
          <span class="wt-meta">
            <template v-if="item.boardId">
              <component :is="types[item.type].icon" :style="{ '--tint': types[item.type].color }" />{{
                types[item.type].label
              }}<em>·</em>
            </template>
            <List v-else :style="{ '--tint': sourceMap.get(item.sourceKey)?.color }" />
            <span>{{ parentOf(item)?.title || item.source }}</span>
            <span v-if="item.progress > 0 && !item.done">· {{ item.progress }}%</span>
          </span>
        </span>
        <span v-if="item.labels.length" class="wt-tags">
          <span v-for="(tag, i) in item.labels.slice(0, 2)" :key="i">{{ tag }}</span>
        </span>
        <span class="wt-deadline" :class="{ 'wt-overdue': late(item), 'wt-today': !item.done && item.due === today }">
          <template v-if="item.due"><CalendarDays />{{ dueText(item.due, today) }}</template>
          <template v-else-if="item.start"><CalendarClock />{{ t('Start {day}', { day: day(item.start) }) }}</template>
        </span>
      </button>
      <TaskFileShortcut v-if="item.url" :item="item" />
      <WorkspaceAction compact kind="task" :name="item.title" />
      <button
        v-if="!item.boardId && !item.readOnly"
        class="wt-icon wt-star"
        :aria-pressed="important(item)"
        :disabled="busy.has(item.key)"
        :aria-label="
          important(item)
            ? t('Markering verwijderen · {title}', { title: item.title })
            : t('Belangrijk maken · {title}', { title: item.title })
        "
        :title="important(item) ? t('Markering verwijderen') : t('Belangrijk maken')"
        @click="emit('change', item, { priority: important(item) ? 'normal' : 'high' })"
      >
        <Star />
      </button>
      <span v-else-if="important(item)" class="wt-marked" :title="t('Belangrijk')"><Star /></span>
      <button
        v-else-if="item.boardId"
        class="wt-icon wt-project-link"
        :aria-label="t('Naar Planner · {title}', { title: item.title })"
        :title="t('Openen in Planner')"
        @click="emit('edit', item)"
      >
        <ArrowUpRight />
      </button>
      <span v-else class="wt-blank"></span>
    </li>
  </ul>
</template>
