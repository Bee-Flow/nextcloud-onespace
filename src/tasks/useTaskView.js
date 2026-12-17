// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, ref } from 'vue'
import { ListChecks, CircleCheckBig, Star, CalendarDays, Sun, Columns3, List } from '@lucide/vue'
import { t, locale } from '../shared/i18n.js'
import { dateISO, noon } from '../shared/dates.js'
import { important, groupTasks, taskFamily } from './task-groups.js'

export function useTaskView({ tasks, sources, projects, errors, writable, busy, markers }) {
  const today = ref(dateISO())
  const screen = ref('all')
  const groupBy = ref('due')
  const query = ref('')
  const showDone = ref(false)
  const mobileMenu = ref(false)
  const unavailable = computed(() => !!errors.dav && !writable.value.length)
  const listArea = ref(null)
  const collapsed = ref(new Set())
  const firstLetterUpper = (text) => text[0].toLocaleUpperCase(locale) + text.slice(1)
  const fullDate = computed(() =>
    firstLetterUpper(noon(today.value).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })),
  )
  const filters = [
    { id: 'all', name: t('Mijn taken'), icon: ListChecks, accent: '#1465c7', test: () => true },
    {
      id: 'today',
      name: t('Vandaag'),
      icon: Sun,
      accent: '#bb6304',
      test: (task) => task.due === today.value || (!task.due && task.start === today.value),
    },
    { id: 'important', name: t('Belangrijk'), icon: Star, accent: '#ba3c59', test: important },
    {
      id: 'planned',
      name: t('Gepland'),
      icon: CalendarDays,
      accent: '#007e77',
      test: (task) => task.start || task.due,
    },
    {
      id: 'assigned',
      name: t('Toegewezen aan mij'),
      icon: Columns3,
      accent: '#7554c2',
      test: (task) => !!task.boardId,
    },
    { id: 'done', name: t('Voltooid'), icon: CircleCheckBig, accent: '#19825f', test: (task) => task.done },
  ]
  const live = (task) => !task.deck
  const personal = computed(() => sources.value.filter((s) => !s.deck))
  const oldBoards = computed(() => sources.value.filter((s) => s.deck))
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
  const current = computed(() => sections.value.find((s) => s.id === screen.value) || sections.value[0])
  const list = computed(() => current.value.source)
  const counts = computed(() =>
    Object.fromEntries(
      sections.value.map((s) => [
        s.id,
        tasks.value.filter((item) => item.done === (s.id === 'done') && s.test(item)).length,
      ]),
    ),
  )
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
    due: screen.value === 'today' || screen.value === 'planned' ? today.value : '',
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
    revealNew,
  }
}
