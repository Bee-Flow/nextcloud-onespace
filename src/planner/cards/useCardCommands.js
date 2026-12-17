// SPDX-License-Identifier: AGPL-3.0-or-later
import { ref } from 'vue'
import { t } from '../../shared/i18n.js'
import { clone } from '../model.js'

export function useCardCommands(p, draft) {
  const { existing, current, edit, data, conflicts, dirty, changes, addStep } = draft
  const form = ref(null)
  const discussion = ref(null)
  const local = ref('')
  function close() {
    if (!dirty.value && !discussion.value?.dirty) {
      p.close()
      return
    }
    p.confirm(
      t('Wijzigingen weggooien?'),
      t('Niet-opgeslagen wijzigingen op deze kaart gaan verloren.'),
      t('Weggooien'),
      () => {
        p.close()
        p.close()
        return false
      },
    )
  }
  async function save() {
    if (!edit.value || p.busy || conflicts.value.length || !form.value?.reportValidity()) return
    if (discussion.value?.dirty) {
      local.value = t('Plaats je reactie of rond het uploaden af voordat je de kaart sluit.')
      discussion.value.focusDraft()
      return
    }
    if (!data.title.trim()) {
      local.value = t('Geef de kaart een titel.')
      return
    }
    if (data.start && data.due && data.due < data.start) {
      local.value = t('De deadline valt voor de startdatum.')
      return
    }
    data.title = data.title.trim()
    if (data.points === '') data.points = null
    addStep()
    if (data.checks.some((c) => !c.text.trim())) {
      local.value = t('Verwijder lege stappen uit de checklist of geef ze een naam.')
      return
    }
    if (existing && !dirty.value) {
      p.close()
      return
    }
    local.value = ''
    const result = await p.change(
      existing ? 'card.update' : 'card.create',
      existing ? { id: current.value.id, ...changes.value } : clone(data),
      existing ? t('Kaart opgeslagen') : t('Kaart gemaakt'),
    )
    if (!result) return
    const stored = p.cardById(result.id)
    p.close()
    if (!p.visible.some((c) => c.id === result.id) && p.filterCount)
      p.notify(t('Kaart opgeslagen. Wis de filters om de kaart te zien.'))
    else if (data.backlog && p.view === 'bord') p.notify(t('Kaart opgeslagen in de backlog'))
    return !!stored && stored.title === data.title
  }
  function addChild() {
    p.addCard({
      parent: current.value.id,
      type: data.type === 'epic' ? 'story' : data.type === 'story' ? 'task' : 'subtask',
      sprint: data.sprint,
      backlog: data.backlog,
      list: data.list,
    })
  }
  function openRelated(id) {
    if (dirty.value || discussion.value?.dirty) {
      local.value = t('Sla je wijzigingen eerst op.')
      return
    }
    p.openCard(id)
  }
  async function duplicate() {
    const result = await p.change('card.copy', { id: current.value.id }, t('Kaart gekopieerd'))
    if (result?.id) p.openCard(result.id)
  }
  function retire(remove) {
    const c = current.value
    p.confirm(
      remove ? t('Kaart verwijderen?') : t('Kaart archiveren?'),
      remove
        ? t('Je kunt deze kaart terugzetten vanuit de prullenbak.')
        : t('Je kunt deze kaart terugzetten vanuit het archief.'),
      remove ? t('Verwijderen') : t('Archiveren'),
      async () => {
        const result = await p.change(
          'card.update',
          { id: c.id, [remove ? 'deleted' : 'archived']: true },
          remove ? t('Kaart verwijderd') : t('Kaart gearchiveerd'),
        )
        if (result) {
          p.close()
          p.close()
        }
        return false
      },
      remove,
    )
  }

  return { form, discussion, local, close, save, addChild, openRelated, duplicate, retire }
}
