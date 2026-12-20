// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, ref, watch } from 'vue'
import { ListChecks, CircleCheckBig, Star, CalendarDays, Sun, Columns3, List, UserRoundCheck } from '@lucide/vue'
import { t, locale } from '../shared/i18n.js'
import { dateISO, noon } from '../shared/dates.js'
import { important, groupTasks, taskFamily } from './task-groups.js'

export function useTaskView({ tasks, sources, projects, errors, writable, busy, markers }) {
  const today = ref(dateISO())
  const chosenDay = ref(today.value)
  watch(today, (date) => {
    chosenDay.value = date
  })
  const screen = ref('all')
  const groupBy = ref('due')
  const query = ref('')
  const showDone = ref(false)
  const mobileMenu = ref(false)
  const listArea = ref(null)
  const collapsed = ref(new Set())
  const firstLetterUpper = (text) => text[0].toLocaleUpperCase(locale) + text.slice(1)
  const fullDate = computed(() =>
    firstLetterUpper(
      noon(screen.value === 'day' ? chosenDay.value : today.value).toLocaleDateString(locale, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }),
    ),
  )
  const filters = [
    {
      id: 'day',
      name: t('Mijn dag'),
      icon: Sun,
      accent: '#bb6304',
      test: (task) => (task.due || task.start) === chosenDay.value,
    },
    { id: 'all', name: t('Mijn taken'), icon: ListChecks, accent: '#1465c7', test: () => true },
    { id: 'important', name: t('Belangrijk'), icon: Star, accent: '#ba3c59', test: important },
    {
      id: 'assigned',
      name: t('Toegewezen aan mij'),
      icon: UserRoundCheck,
      accent: '#7554c2',
      test: (task) => !!task.boardId,
    },
    {
      id: 'planned',
      name: t('Gepland'),
      icon: CalendarDays,
      accent: '#007e77',
      test: (task) => task.start || task.due,
    },
    { id: 'done', name: t('Voltooid'), icon: CircleCheckBig, accent: '#19825f', test: (task) => task.done },
  ]
  const live = (task) => !task.deck
  const sections = computed(() => [
    ...filters.map((view) => ({ ...view, test: (task) => live(task) && view.test(task) })),
    ...sources.value.map((s) => ({
      id: s.key,
      name: s.name,
      icon: List,
      accent: s.color,
      source: s,
      test: (task) => task.sourceKey === s.key,
    })),
    ...projects.value.map((s) => ({
      id: s.key,
      name: s.name,
      icon: Columns3,
      accent: '#7450c4',
      source: s,
      test: (task) => task.sourceKey === s.key,
    })),
  ])
  // A list or board deep link may arrive before discovery. Never let it
  // show the combined list or use the first writable list as its destination.
  const pending = { id: '', name: t('Taken laden…'), test: () => false }
  const current = computed(() => sections.value.find((s) => s.id === screen.value) || pending)
  const unavailable = computed(() => current.value === pending || (!!errors.dav && !writable.value.length))
  const list = computed(() => current.value.source)
  // Count each source in one pass even when hundreds of lists and boards are visible.
  const counts = computed(() => {
    const totals = Object.create(null)
    for (const task of tasks.value) {
      if (!task.done) totals[task.sourceKey] = (totals[task.sourceKey] || 0) + 1
      if (!live(task)) continue
      for (const view of filters) {
        if (task.done === (view.id === 'done') && view.test(task)) totals[view.id] = (totals[view.id] || 0) + 1
      }
    }
    return totals
  })
  const selected = computed(() => tasks.value.filter(current.value.test))
  const totalDone = computed(() => selected.value.filter((task) => task.done).length)
  const sourceMap = computed(() => new Map(sources.value.map((s) => [s.key, s])))

  const family = computed(() => taskFamily(tasks.value))
  const parentOf = (task) => family.value.parentOf(task)
  const childrenOf = (task) => family.value.childrenOf(task)
  // Task objects are replaced on every data change. Keep an immutable list of
  // pending edits as the other input to the memoized list groups.
  const pendingRows = computed(() => Array.from(busy, (key) => markers.get(key)))
  const filtered = computed(() => {
    const term = query.value.trim().toLocaleLowerCase(locale)
    return selected.value.filter(
      (item) =>
        (!item.done || showDone.value || screen.value === 'done') &&
        (!term ||
          [item.title, item.source, item.description, ...item.labels].some((text) =>
            text?.toLocaleLowerCase(locale).includes(term),
          )),
    )
  })
  const defaults = computed(() => ({
    due: screen.value === 'day' ? chosenDay.value : screen.value === 'planned' ? today.value : '',
    priority: screen.value === 'important' ? 'high' : 'normal',
  }))
  const assignedSource = computed(() => (list.value?.add ? list.value : writable.value[0])?.key || '')

  const groups = computed(() => groupTasks(filtered.value, groupBy.value, today.value))
  function select(key) {
    screen.value = key
    mobileMenu.value = false
    query.value = ''
    collapsed.value.clear()
    showDone.value = false
    if (listArea.value) listArea.value.scrollTop = 0
  }
  function revealNew(result) {
    if (result && !filtered.value.some((task) => task.key === result.key)) select(result.sourceKey)
    collapsed.value.clear()
  }

  return {
    today,
    chosenDay,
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
    revealNew,
  }
}
