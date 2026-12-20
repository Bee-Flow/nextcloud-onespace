// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { bounds, centerOf, translated } from './geometry.js'
import { check } from './model.js'
import { journey, brainstorm, retro, kanban, swot } from './workshops.js'

export const templates = {
  journey: { title: t('Klantreis'), hint: t('Breng belangrijke momenten en knelpunten in kaart.'), build: journey },
  brainstorm: { title: t('Brainstorm'), hint: t('Verzamel ideeën en kies samen een richting.'), build: brainstorm },
  retro: { title: t('Terugblik'), hint: t('Bespreek wat je wilt starten, stoppen en behouden.'), build: retro },
  kanban: { title: t('Kanbanbord'), hint: t('Verplaats werk van idee naar voltooiing.'), build: kanban },
  swot: { title: t('SWOT-analyse'), hint: t('Leg interne en externe factoren naast elkaar.'), build: swot },
}

export function workshop(name, center) {
  check(Object.hasOwn(templates, name))
  const result = templates[name].build()
  const mid = centerOf(bounds(result))
  return result.map((item) => translated(item, center.x - mid.x, center.y - mid.y))
}

export const samples = Object.entries(templates).map(([name, { title, hint }]) => ({
  name,
  title,
  hint,
  items: workshop(name, { x: 0, y: 0 }),
}))
