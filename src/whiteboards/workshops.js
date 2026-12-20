// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { connect } from './connections.js'
import { createItem } from './model.js'

const navy = '#273650',
  muted = '#566987'
const yellow = '#ffeb99',
  mint = '#baf2dc',
  blue = '#c5e3ff',
  pink = '#ffcbda',
  lilac = '#ddd4ff',
  peach = '#ffd6ae'
const green = '#15966d',
  ocean = '#2872d7',
  iris = '#8055ce',
  coral = '#d75674',
  amber = '#e68d29'

function shape(type, x, y, w, h, text, color, fontSize, bold = false) {
  return createItem(type, { x, y, w, h, text, color, fontSize, bold })
}
const label = (x, y, w, h, text, size = 20, color = navy, bold = false) =>
  shape('text', x, y, w, h, text, color, size, bold)
const frame = (x, y, w, h, title, color) => shape('frame', x, y, w, h, title, color, 24, true)
const note = (x, y, w, h, text, color, size = 22) => shape('note', x, y, w, h, text, color, size)
const step = (x, y, w, h, text, color, size = 21) => shape('rectangle', x, y, w, h, text, color, size, true)

function heading(title, subtitle, tag, color) {
  return [
    label(0, 0, 908, 58, title, 44, navy, true),
    label(1, 63, 998, 34, subtitle, 21, muted),
    step(1036, 12, 204, 44, tag, color, 17),
  ]
}

export function journey() {
  const items = heading(
    t('De eerste week in Orbit'),
    t('Van een eerste bezoek tot het eerste gedeelde project. Waar loopt een nieuw team vast?'),
    t('Klantreis'),
    lilac,
  )
  const columns = [
    [
      t('Ontdekken'),
      t('Een eerste indruk'),
      t('“Kan ik mijn eigen bestanden meenemen?”'),
      t('Toon een voorbeeldproject met geïmporteerde bestanden.'),
      blue,
      ocean,
    ],
    [
      t('Instellen'),
      t('Een leeg scherm'),
      t('“Ik weet niet met welk sjabloon ik moet beginnen.”'),
      t('Stel een sjabloon voor op basis van het teamdoel.'),
      yellow,
      amber,
    ],
    [
      t('Uitnodigen'),
      t('De eerste collega'),
      t('“Wat kan mijn collega straks zien?”'),
      t('Laat de toegangsrechten zien voordat de uitnodiging vertrekt.'),
      pink,
      coral,
    ],
    [
      t('Terugkomen'),
      t('Een nieuw ritme'),
      t('“Ik wil meteen zien wat er is veranderd.”'),
      t('Begin de volgende sessie met een overzicht van nieuwe reacties.'),
      mint,
      green,
    ],
  ]
  let previous
  for (const [index, [stage, title, quote, action, color, accent]] of columns.entries()) {
    const x = index * 318
    const node = step(x + 24, 142, 238, 66, index + 1 + '   ' + stage, color, 23)
    if (previous) items.push(connect(previous, node))
    items.push(
      node,
      frame(x, 242, 286, 372, title, accent),
      note(x + 22, 316, 242, 147, quote, color, 22),
      label(x + 23, 485, 232, 27, t('Experiment'), 17, muted, true),
      label(x + 23, 519, 237, 72, action, 19),
    )
    previous = node
  }
  return items
}

export function retro() {
  const items = heading(
    t('Terugblik op de sprint'),
    t('Denk terug aan de afgelopen twee weken. Stem op de verandering die het meeste oplevert.'),
    t('Teamoverleg'),
    mint,
  )
  const columns = [
    [
      t('Starten'),
      t('Wat willen we proberen?'),
      green,
      mint,
      t('Test de eerste versie met twee klanten'),
      t('Spreek af wie de release begeleidt'),
      t('Reserveer tijd voor kleine verbeteringen'),
    ],
    [
      t('Stoppen'),
      t('Wat kost te veel energie?'),
      coral,
      pink,
      t('Vergaderen zonder besluit of eigenaar'),
      t('Alle controles tot vrijdag uitstellen'),
      t('Dezelfde update in drie kanalen zetten'),
    ],
    [
      t('Doorgaan'),
      t('Wat werkt al goed?'),
      ocean,
      blue,
      t('Samen lastige fouten uitzoeken'),
      t('Demo’s van vijf minuten op donderdag'),
      t('Ontwerp en techniek samen laten starten'),
    ],
  ]
  for (const [index, [title, description, accent, color, a, b, c]] of columns.entries()) {
    const x = index * 424
    items.push(
      frame(x, 140, 392, 454, title, accent),
      label(x + 24, 204, 350, 34, description, 19, muted),
      note(x + 22, 259, 164, 162, a, color, 20),
      note(x + 207, 259, 164, 162, b, index === 1 ? peach : yellow, 20),
      note(x + 22, 444, 349, 123, c, color, 21),
    )
  }
  return items
}

export function brainstorm() {
  const items = heading(
    t('Een warm welkom'),
    t('Hoe helpen we nieuwe collega’s zich al op de eerste dag thuis te voelen?'),
    t('Brainstorm'),
    yellow,
  )
  const center = shape('ellipse', 497, 287, 246, 168, t('Mijn eerste werkdag'), yellow, 28, true)
  const groups = [
    [
      0,
      140,
      t('Vooraf'),
      ocean,
      blue,
      t('Stuur een persoonlijk welkomstbericht'),
      t('Deel een korte rondleiding op video'),
    ],
    [824, 140, t('Kennismaken'), iris, lilac, t('Koppel een vast aanspreekpunt'), t('Plan een lunch met het team')],
    [0, 410, t('Aan de slag'), green, mint, t('Geef één kleine, haalbare opdracht'), t('Werk het eerste uur samen')],
    [824, 410, t('Terugblikken'), coral, pink, t('Vraag wat nog onduidelijk is'), t('Sluit af met een eerste succes')],
  ]
  items.push(center)
  for (const [x, y, title, accent, color, left, right] of groups) {
    const first = note(x + 22, y + 72, 176, 146, left, color, 20)
    const second = note(x + 219, y + 72, 176, 146, right, color, 20)
    items.push(frame(x, y, 416, 239, title, accent), first, second, connect(center, x === 0 ? second : first, accent))
  }
  return items
}

export function kanban() {
  const items = heading(
    t('Vernieuwing van de website'),
    t('Van concept tot publicatie. Verplaats een kaart zodra de volgende stap kan beginnen.'),
    t('Projectbord'),
    blue,
  )
  const columns = [
    [
      t('Te doen'),
      ocean,
      blue,
      t('Mobiele navigatie testen'),
      t('Nieuwe productfoto’s uitzoeken'),
      t('Prijzen vergelijken op kleine schermen'),
    ],
    [t('Bezig'), amber, yellow, t('Klantverhalen inkorten'), t('Een nieuwe aanmeldknop ontwerpen')],
    [t('Ter beoordeling'), iris, lilac, t('Contrast van de huisstijl controleren')],
    [t('Klaar'), green, mint, t('Oude pagina’s doorverwijzen'), t('Nieuwe structuur afstemmen')],
  ]
  for (const [index, [title, accent, color, ...tasks]] of columns.entries()) {
    const x = index * 318
    items.push(frame(x, 140, 286, 466, title, accent))
    for (const [i, task] of tasks.entries()) items.push(note(x + 20, 211 + i * 128, 246, 109, task, color, 21))
  }
  return items
}

export function swot() {
  const items = heading(
    t('Lancering van de mobiele app'),
    t('Wat helpt of belemmert ons bij de introductie bij zakelijke klanten?'),
    t('SWOT-analyse'),
    pink,
  )
  const groups = [
    [
      t('Sterktes'),
      green,
      mint,
      t('Vaste groep actieve testers'),
      t('Bestaande koppelingen'),
      t('Ervaren supportteam'),
    ],
    [t('Zwaktes'), coral, pink, t('Lange insteltijd'), t('Beperkte offline toegang'), t('Weinig trainingsmateriaal')],
    [
      t('Kansen'),
      ocean,
      blue,
      t('Nieuwe partnerkanalen'),
      t('Vraag vanuit buitendienst'),
      t('Pilot met drie organisaties'),
    ],
    [
      t('Bedreigingen'),
      amber,
      yellow,
      t('Nieuwe inkoopeisen'),
      t('Twee grote concurrenten'),
      t('Krappe planning voor de zomer'),
    ],
  ]
  for (const [index, [title, accent, color, ...notes]] of groups.entries()) {
    const x = (index % 2) * 634
    const y = 141 + Math.floor(index / 2) * 259
    items.push(frame(x, y, 606, 234, title, accent))
    for (const [i, text] of notes.entries()) items.push(note(x + 20 + i * 193, y + 71, 179, 141, text, color, 20))
  }
  return items
}
