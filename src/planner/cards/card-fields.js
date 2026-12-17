// SPDX-License-Identifier: AGPL-3.0-or-later
import { types, palette } from '../model.js'

import { validDate } from '../../shared/dates.js'

function lookup(items, name, value) {
  const same = items.filter((item) => name(item)?.trim().toLowerCase() === value.toLowerCase())
  return same.length === 1 ? same[0].id : null
}

function selectOption({ data, setList, setStatus, location, children, parents, p }, key, el, value) {
  if (![...el.options].some((o) => !o.disabled && !o.selected && o.value === value)) return false
  if (key === 'list') {
    data.list = value
    setList()
  } else if (key === 'status') {
    data.status = value
    setStatus()
  } else if (key === 'sprint') location.value = value
  else if (key === 'type') {
    if (
      !types[value] ||
      children.value.some((c) => !types[c.type].parents.includes(value)) ||
      (data.parent && !types[value].parents.includes(p.cardById(data.parent)?.type))
    )
      return false
    data.type = value
  } else if (key === 'priority') data.priority = value
  else if (key === 'parent' && parents.value.some((c) => c.id === value)) data.parent = value
  else return false

  return true
}

function addReference({ data, p, links }, key, value) {
  const id =
    key === 'assignees'
      ? lookup(p.board.people, (i) => i.name, value)
      : key === 'labels'
        ? lookup(p.board.labels, (i) => i.title, value)
        : lookup(links.value, (i) => i.key, value)
  if (!id || data[key].includes(id)) return false
  data[key].push(id)

  return true
}

function updateText({ data, editing }, key, value) {
  if (!value) return false
  if (key === 'title' && value.length <= 255) data.title = value
  else if (key === 'description') {
    const updated = data.description ? data.description + '\n\n' + value : value
    if (updated.length > 65535) return false
    editing.value = true
    data.description = updated
  } else if (key === 'checks' && data.checks.length < 500 && !data.checks.some((c) => c.text === value))
    data.checks.push({ text: value, done: false })
  else return false
  return true
}

// Mutate only the draft. The editor owns the revision and the eventual save.
export function applyCardField(context, key, el, value) {
  const { data } = context
  if (el.localName === 'select') return selectOption(context, key, el, value)
  if (key === 'color') {
    if (!palette.includes(value)) return false
    data.color = value
  } else if (key === 'start' || key === 'due') {
    if (!validDate(value) || (el.min && value < el.min) || (el.max && value > el.max)) return false
    data[key] = value
  } else if (key === 'points' && /^\d{1,5}(?:[.,]\d{1,2})?$/.test(value) && Number(value.replace(',', '.')) <= 10000)
    data.points = Number(value.replace(',', '.'))
  else if (value && ['assignees', 'labels', 'depends'].includes(key)) return addReference(context, key, value)
  else return updateText(context, key, value)
  return true
}
