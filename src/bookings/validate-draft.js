// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { enabledDays, firstScheduled } from './availability.js'
import { asDate, days, getZone, nowIn, slotTimestamp, weekdays } from './dates.js'
import { asDraft, serialize } from './draft.js'

function validateDetails(draft) {
  if (!draft.name.trim()) return t('Geef de afspraak een naam.')
  if (draft.name.trim().length > 128) return t('Kies een naam met maximaal 128 tekens.')
  if (!Number.isInteger(draft.length) || draft.length < 1 || draft.length >= 1440)
    return t('Kies een duur tussen 1 en 1439 minuten.')

  return ''
}

function validatePeriod(draft) {
  const today = nowIn(draft.zone).startOf('day')
  if (!today.isValid) return t('Kies een geldige tijdzone.')
  const start = asDate(draft.from, draft.zone)
  const end = draft.period === 'single' ? start : asDate(draft.until, draft.zone)
  if (draft.period === 'single' && (!start.isValid || start < today)) return t('Kies vandaag of een latere dag.')
  if (draft.period === 'range') {
    if (!start.isValid && !end.isValid) return t('Kies een begindatum of een einddatum.')
    if (end.isValid && end < today) return t('De einddatum ligt in het verleden.')
    if (start.isValid && end.isValid && end < start) return t('De einddatum ligt voor de begindatum.')
  }

  return ''
}

function validateSlots(draft, source) {
  if (!Number.isInteger(draft.increment) || draft.increment < 5 || draft.increment % 5)
    return t('Kies een startinterval van minstens vijf minuten, in stappen van vijf minuten.')
  const keys = enabledDays(draft)
  if (!keys.length) return t('Kies minstens één dag met beschikbare tijden.')
  const unchanged =
    source && getZone(source) === draft.zone && source.increment === draft.increment * 60 ? asDraft(source) : null
  for (const key of keys) {
    const index = weekdays.indexOf(key)
    const [, name, weekday] = days[index]
    const slots = [...draft.slots[key]].sort((a, b) => a.from.localeCompare(b.from))
    for (const [i, range] of slots.entries()) {
      const { from, to } = range
      if (!from || !to || from >= to)
        return t('{name} heeft een onvolledig tijdvak of een eindtijd die te vroeg valt.', { name })
      if (i && slots[i - 1].to > from) return t('Op {weekday} overlappen twee tijdvakken.', { weekday })
      const start = slotTimestamp(index, from, draft.zone)
      const end = slotTimestamp(index, to, draft.zone)
      if (end - start < draft.length * 60) return t('Het tijdvak op {weekday} is korter dan de afspraak.', { weekday })
      if (
        (start % (draft.increment * 60) || end % (draft.increment * 60)) &&
        !unchanged?.slots[key]?.some((x) => x.from === from && x.to === to)
      ) {
        return t(
          'Laat de tijden op {weekday} aansluiten op het startinterval van {minutes} minuten. Zo rondt de agenda geen tijden af.',
          { weekday, minutes: draft.increment },
        )
      }
    }
  }

  return ''
}

function validateCalendar(draft, calendars, source) {
  if (!calendars.some((calendar) => calendar.uri === draft.target && calendar.writable))
    return t('Kies een agenda waarin je afspraken mag opslaan.')
  if (![draft.before, draft.after, draft.lead].every((n) => Number.isInteger(n) && n >= 0))
    return t('Vul de extra tijd en aanmeldtermijn in hele minuten in.')
  if (draft.max !== null && (!Number.isInteger(draft.max) || draft.max < 1))
    return t('Kies minstens één afspraak per dag of zet het maximum uit.')
  if (draft.horizon !== null && (!Number.isFinite(draft.horizon) || draft.horizon <= 0))
    return t('Kies hoeveel dagen vooruit mensen kunnen boeken.')
  const config = serialize(draft, source)
  if (config.futureLimit && config.futureLimit <= config.timeBeforeNextSlot + config.length) {
    return t(
      'De aanmeldtermijn en de afspraak passen niet in de gekozen boekingstermijn. Laat bezoekers verder vooruit boeken.',
    )
  }
  if (
    config.end &&
    config.end < Math.max(Date.now() / 1000, config.start || 0) + config.timeBeforeNextSlot + config.length
  ) {
    return t('De aanmeldtermijn laat geen ruimte voor een afspraak. Verkort de termijn of verleng de periode.')
  }
  // A rolling horizon may exclude every date right now, yet still let the
  // host share a link that opens for booking later.
  if (config.end && !firstScheduled({ ...config, futureLimit: null }))
    return t('Er past geen afspraak binnen de gekozen periode. Controleer de beschikbaarheid en de aanmeldtermijn.')

  return ''
}

export function validate(draft, step, calendars = [], source = null) {
  switch (step) {
    case 0:
      return validateDetails(draft)
    case 1:
      return validatePeriod(draft) || validateSlots(draft, source)
    case 2:
      return validateCalendar(draft, calendars, source)
    default:
      return ''
  }
}
