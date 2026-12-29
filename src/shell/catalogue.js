// SPDX-License-Identifier: AGPL-3.0-or-later
import { hasMailCalendar, isMailOrCalendarPane, isMailPane } from './mail.js'
import { t } from '../shared/i18n.js'
import { panelEntry } from '../shared/workspace-panel.js'
import { editorKinds, editorLabel } from '../shared/editor-types.js'
import { local, workspaceParent, workspacePath } from '../shared/workspace-url.js'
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
      parent: key === moduleId ? workspaceParent(id) : other.parent,
    })
  }
  add('home', t('Start'), 'home', main, moduleId)
  add('files', t('Bestanden'), 'files', links.files)
  const mailKey = links.onespace_mail ? 'onespace_mail' : links.beeflow_mail ? 'beeflow_mail' : 'mail'
  const office = isMailPane(mailKey) && links[mailKey]
  add('mail', t('Mail'), 'mail', office ? office + '#/mail' : links.mail, mailKey)
  const calendarKey = hasMailCalendar(mailKey, links)
    ? mailKey
    : links.onespace_calendar
      ? 'onespace_calendar'
      : links.beeflow_agenda
        ? 'beeflow_agenda'
        : 'calendar'
  const calendar = links[calendarKey]
  add(
    'calendar',
    t('Agenda'),
    'calendar',
    isMailOrCalendarPane(calendarKey) ? calendar + '#/agenda' : calendar,
    calendarKey,
  )
  const internal = (id, name) => add(id, name, id, main + '#/' + workspacePath(id), moduleId)
  internal('planner', t('Planner'))
  internal('tasks', t('Mijn taken'))
  if (main && links.files) for (const key of editorKinds) internal(key, editorLabel(key))
  add('spreed', t('Talk'), 'talk', links.spreed)
  if (links.calendar) internal('bookings', t('Afspraaklinks'))
  add('contacts', t('Personen'), 'contacts', links.contacts)
  add('notes', t('Notities'), 'notes', links.notes)
  for (const entry of apps || []) {
    if (
      result.has(entry.id) ||
      isMailOrCalendarPane(entry.id) ||
      [moduleId, 'deck', 'beeflow_agenda'].includes(entry.id)
    )
      continue
    if (entry.id === panel?.id) {
      add(panel.id, panel.name, '', panel.href, panel.id, panel)
      continue
    }
    const symbol = ['office', 'activity', 'dashboard', 'photos', 'circles'].includes(entry.id) ? entry.id : ''
    add(entry.id, entry.name, symbol, entry.href, entry.id, entry)
  }
  return result
}
