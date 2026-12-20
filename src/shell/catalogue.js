// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { panelEntry } from '../shared/workspace-panel.js'
import { editorKinds, editorLabel } from '../shared/editor-types.js'
import { local } from '../shared/workspace-url.js'
import { moduleId } from '../shared/initial-state.js'
export function catalogue(state) {
  const { apps, links } = state
  const panel = panelEntry(state)
  const result = new Map()
  const main = links[moduleId]
  const add = (id, name, symbol, href, key = id, other = {}) => {
    if (!href) return
    let url
    try {
      url = new URL(href, location.href)
    } catch {
      return
    }
    if (!['http:', 'https:'].includes(url.protocol)) return
    const external = !local(href) || !!other.newtab
    result.set(id, {
      id,
      name,
      symbol,
      href,
      key,
      external,
      icon: other.icon,
      assistant: id === panel?.id,
      parent: other.parent,
    })
  }
  add('home', t('Start'), 'home', main, moduleId)
  add('files', t('Bestanden'), 'files', links.files)
  const office = links.beeflow_mail
  add('mail', t('Mail'), 'mail', office ? office + '#/mail' : links.mail, office ? 'beeflow_mail' : 'mail')
  add(
    'calendar',
    t('Agenda'),
    'calendar',
    office ? office + '#/agenda' : links.beeflow_agenda || links.calendar,
    office ? 'beeflow_mail' : links.beeflow_agenda ? 'beeflow_agenda' : 'calendar',
  )
  add('planner', t('Planner'), 'planner', main + '#/planner', moduleId)
  add('tasks', t('Mijn taken'), 'tasks', main + '#/tasks', moduleId)
  if (main && links.files) for (const key of editorKinds) add(key, editorLabel(key), key, main + '#/' + key, moduleId)
  add('spreed', t('Talk'), 'talk', links.spreed)
  if (links.calendar)
    add('bookings', t('Afspraaklinks'), 'bookings', main + '#/calendar/bookings', moduleId, { parent: 'calendar' })
  add('contacts', t('Personen'), 'contacts', links.contacts)
  add('notes', t('Notities'), 'notes', links.notes)
  for (const entry of apps || []) {
    if (result.has(entry.id) || [moduleId, 'deck', 'beeflow_mail', 'beeflow_agenda'].includes(entry.id)) continue
    if (entry.id === panel?.id) {
      add(panel.id, panel.name, '', panel.href, panel.id, panel)
      continue
    }
    const symbol = ['office', 'activity', 'dashboard', 'photos', 'circles'].includes(entry.id) ? entry.id : ''
    add(entry.id, entry.name, symbol, entry.href, entry.id, entry)
  }
  return result
}
