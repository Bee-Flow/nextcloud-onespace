// SPDX-License-Identifier: AGPL-3.0-or-later
import { ref, computed, nextTick } from 'vue'
import { t } from '../../shared/i18n.js'
import { panelEntry } from '../../shared/workspace-panel.js'
import { navigation } from '../../shared/nextcloud.js'
import { types } from '../model.js'

export function useQuickCard(p, area, batch) {
  const draft = ref(''),
    creating = ref(''),
    kind = ref('task')
  const editing = ref(false)
  // A direct create must never inherit hidden filters or overwrite a draft.
  const connected = !!panelEntry(navigation)
  const canAddByTitle = computed(
    () =>
      connected &&
      p.active &&
      p.edit &&
      !p.busy &&
      !p.current &&
      !p.dragging &&
      !p.offline &&
      !p.filterCount &&
      !editing.value &&
      !creating.value,
  )
  function start(id) {
    if (editing.value) return
    if (!creating.value) kind.value = p.filters.type || 'task'
    creating.value = id
    nextTick(() => {
      const input = area.value?.querySelector('.pl-quick-add input')
      input?.focus({ preventScroll: true })
      input?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    })
  }
  function cancelQuick() {
    if (editing.value) return
    area.value?.querySelector('.pl-lane:has(.pl-quick-add) .pl-lane-add')?.focus({ preventScroll: true })
    creating.value = ''
    draft.value = ''
  }
  function addByTitle(lane, title, session) {
    if (!canAddByTitle.value || lane.done || !p.lists.some((list) => list.id === lane.id && !list.done)) return false
    if (typeof title !== 'string' || title.length > 255) return false
    return create(lane, title, session)
  }

  function cardDefaults(lane, title, quickEntry) {
    const f = p.filters
    const data = { title, type: quickEntry ? kind.value : 'task', list: lane.id }
    if (f.mine) data.assignees = [p.uid]
    else if (f.assignee && f.assignee !== '-') data.assignees = [f.assignee]
    if (f.sprint && f.sprint !== '-' && p.sprintById(f.sprint)?.status !== 'closed') data.sprint = f.sprint
    if (f.priority) data.priority = f.priority
    if (f.parent && types[data.type].parents.includes('epic')) data.parent = f.parent
    if (f.label) data.labels = [f.label]
    if (f.due === 'today') data.due = p.today

    return data
  }

  async function create(lane, approvedTitle, session) {
    const quickEntry = approvedTitle === undefined
    const title = (quickEntry ? draft.value : approvedTitle).trim()
    if (!title || editing.value || p.busy) return false
    editing.value = true

    let result
    try {
      result = await p.change('card.create', cardDefaults(lane, title, quickEntry))
    } finally {
      editing.value = false
    }
    if (result) {
      if (!p.visible.some((c) => c.id === result.id)) p.notify(t('Kaart gemaakt. Wis de filters om de kaart te zien.'))
      else if (batch.next(lane) && !p.filters.sort) p.notify(t('Kaart toegevoegd aan het einde van de kolom.'))
      else if (quickEntry) p.notify(t('Kaart gemaakt'))
      if (!quickEntry) {
        const card = p.cardById(result.id)
        if (
          session?.flow &&
          !session.signal?.aborted &&
          p.active &&
          !p.current &&
          card?.title === title &&
          card.list === lane.id
        )
          p.openCard(card.id)
        return true
      }
      draft.value = ''
      await nextTick()
      const input = area.value?.querySelector('.pl-quick-add input')
      input?.focus()
      input?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
    return !!result
  }

  return { draft, creating, kind, editing, canAddByTitle, start, cancelQuick, create, addByTitle }
}
