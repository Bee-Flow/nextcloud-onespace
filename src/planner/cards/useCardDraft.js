// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, ref, reactive, watch } from 'vue'
import { t } from '../../shared/i18n.js'
import { active, allowedParent, types, clone, diff } from '../model.js'

export const fields = {
  title: t('Titel'),
  description: t('Beschrijving'),
  type: t('Type'),
  priority: t('Prioriteit'),
  list: t('Kolom'),
  status: t('Status'),
  points: t('Story points'),
  backlog: t('Backlog'),
  sprint: t('Sprint'),
  labels: t('Labels'),
  assignees: t('Toegewezen aan'),
  depends: t('Afhankelijkheden'),
  checks: t('Checklist'),
  parent: t('Bovenliggende kaart'),
  start: t('Startdatum'),
  due: t('Deadline'),
  color: t('Kleur'),
}

function initialFields(p, params, existing) {
  const f = p.filters
  const defaults = {
    title: '',
    description: '',
    type: f.type || 'task',
    priority: f.priority || 'normal',
    list: p.lists[0]?.id || '',
    status: 'todo',
    points: null,
    backlog: p.view === 'backlog',
    sprint: '',
    labels: f.label ? [f.label] : [],
    assignees: f.mine ? [p.uid] : f.assignee && f.assignee !== '-' ? [f.assignee] : [],
    depends: [],
    checks: [],
    parent: '',
    start: '',
    due: f.due === 'today' ? p.today : '',
    color: '',
  }
  if (!existing) {
    if (p.openSprints.some((s) => s.id === f.sprint)) {
      defaults.sprint = f.sprint
      defaults.backlog = false
    }
    if (f.parent && types[defaults.type].parents.includes('epic')) defaults.parent = f.parent
    Object.assign(defaults, params.data)
    if (defaults.sprint && p.sprintById(defaults.sprint)?.status === 'closed') defaults.sprint = ''
    if (defaults.sprint) defaults.backlog = false
    if (p.listById(defaults.list)?.done) defaults.status = 'done'
    else if (defaults.list !== p.lists[0]?.id) defaults.status = 'busy'
  }

  return defaults
}

// The editable projection intentionally excludes board permissions,
// attachments, comments and other server-owned fields.
export function useCardDraft(p, params) {
  const existing = Boolean(params.id)
  const current = computed(() => (existing ? p.cardById(params.id) : undefined))
  const edit = computed(
    () => p.edit && (!existing || (active(current.value) && active(p.listById(current.value.list)))),
  )

  const defaults = initialFields(p, params, existing)
  const project = (card) =>
    clone(Object.fromEntries(Object.keys(defaults).map((key) => [key, card[key] ?? defaults[key]])))
  const original = ref(project(current.value || defaults))
  const data = reactive(clone(original.value))
  const editing = ref(!existing || !data.description)
  const conflicts = ref([])
  const step = ref('')
  const changes = computed(() => diff(original.value, data))
  const dirty = computed(() => Boolean(Object.keys(changes.value).length || step.value.trim()))
  const options = computed(() => p.cards.filter((c) => c.id !== params.id))
  const parents = computed(() => options.value.filter((c) => allowedParent(data.type, c)))
  const links = computed(() => options.value.map((c) => ({ id: c.id, title: c.title, key: p.key(c), type: c.type })))
  const children = computed(() => (existing ? p.childCards(current.value || {}) : []))
  const location = computed({
    get: () => (data.backlog ? '-' : data.sprint || ''),
    set: (id) => {
      data.backlog = id === '-'
      data.sprint = data.backlog ? '' : id
    },
  })
  // Keep unsaved field edits while applying other people's changes to untouched fields.
  watch(current, (value) => {
    if (!value) return
    const latest = project(value)
    const changed = diff(original.value, latest)
    const mine = changes.value
    for (const key in changed) {
      if (key in mine && JSON.stringify(mine[key]) !== JSON.stringify(changed[key])) continue
      data[key] = clone(latest[key])
      original.value[key] = latest[key]
    }
    conflicts.value = Object.keys(diff(original.value, latest))
  })
  function acceptLatest(key, keepMine = false) {
    const latest = project(current.value)
    if (!keepMine) data[key] = clone(latest[key])
    original.value[key] = latest[key]
    conflicts.value = conflicts.value.filter((k) => k !== key)
  }
  function setStatus() {
    if (data.status === 'done') {
      const target = p.lists.find((l) => l.done)
      if (target && !p.listById(data.list)?.done) data.list = target.id
      return
    }
    const open = p.lists.filter((l) => !l.done)
    if (!open.length) {
      data.status = 'done'
      return
    }
    if (data.status === 'todo') data.list = open[0].id
    else if (!open.slice(1).some((l) => l.id === data.list)) data.list = (open[1] || open[0]).id
  }
  function typeChanged() {
    if (data.parent && !parents.value.some((c) => c.id === data.parent)) data.parent = ''
  }
  function setList() {
    const list = p.listById(data.list)
    if (list?.done) data.status = 'done'
    else data.status = list?.id === p.lists.find((l) => !l.done)?.id ? 'todo' : 'busy'
  }

  function addStep() {
    if (!step.value.trim()) return
    data.checks.push({ text: step.value.trim(), done: false })
    step.value = ''
  }
  return {
    existing,
    current,
    edit,
    data,
    editing,
    conflicts,
    step,
    changes,
    dirty,
    parents,
    links,
    children,
    location,
    acceptLatest,
    setStatus,
    typeChanged,
    setList,
    addStep,
  }
}
