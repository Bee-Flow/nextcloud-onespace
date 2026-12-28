// SPDX-License-Identifier: AGPL-3.0-or-later
export const today = (offset) => new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10)
const team = ['Lotte de Boer', 'Sanne de Vries', 'Noor Bakker'].map((name, i) => ({
  name,
  id: ['lotte', 'sanne', 'noor'][i],
  kind: 'user',
  role: i ? 'editor' : 'owner',
}))
const labels = ['Platform', 'Testen', 'Ontwerp', 'Klant', 'Inhoud'].map((title, i) => ({
  title,
  id: 'tag' + i,
  color: ['#125fc2', '#b4600a', '#8243c7', '#008477', '#ba3971'][i],
}))
const lists = ['Te doen', 'Bezig', 'In review', 'Afgerond'].map((title, i) => ({
  title,
  id: 'column' + i,
  done: i === 3,
  limit: i === 1 ? 4 : 0,
  color: ['#69809f', '#125fc2', '#8243c7', '#068066'][i],
}))
const created = Math.round(Date.now() / 1000) - 3600
export function card(title, column, fields = {}) {
  return {
    title,
    list: lists[column].id,
    type: 'task',
    status: ['todo', 'busy', 'busy', 'done'][column],
    priority: 'normal',
    parent: 'portal',
    points: 3,
    description: '',
    assignees: ['lotte'],
    labels: ['tag0'],
    checks: [],
    comments: [],
    attachments: [],
    depends: [],
    start: '',
    due: '',
    sprint: 'sprint6',
    creator: 'lotte',
    created,
    updated: created,
    ...fields,
  }
}

export function createBoards() {
  const checks = ['Gesprekken uitwerken', 'Patronen herkennen', 'Advies delen'].map((text, i) => ({
    text,
    done: i === 0,
  }))
  const comments = [
    { text: 'Ik heb de resultaten van het onderzoek toegevoegd.', user: 'sanne', created, id: 'comment' },
  ]
  const cards = [
    card('Toegang via gedeelde links controleren', 0, {
      priority: 'high',
      due: today(-1),
      start: today(-5),
      labels: ['tag0', 'tag1'],
      checks,
      comments,
      description: 'Controleer de rechten van **gedeelde links** voor de volgende release.',
      assignees: ['sanne', 'lotte'],
    }),
    card('Hulp bij de eerste aanmelding', 0, { type: 'story', labels: ['tag4'], due: today(5), points: 5 }),
    card('Nieuwe aanmeldflow ontwerpen', 1, {
      type: 'story',
      priority: 'high',
      labels: ['tag2'],
      due: today(1),
      assignees: ['lotte', 'sanne'],
      points: 8,
      checks,
      comments,
    }),
    card('Zoekfilters op mobiel herstellen', 1, {
      type: 'bug',
      priority: 'urgent',
      due: today(0),
      assignees: ['noor'],
    }),
    card('Uitnodigingstekst schrijven', 1, {
      type: 'subtask',
      labels: ['tag4'],
      parent: 'card3',
      depends: ['card3'],
      due: today(2),
    }),
    card('Onderzoek klantportaal', 2, {
      labels: ['tag3'],
      due: today(1),
      points: 5,
      checks: checks.map((c) => ({ ...c, done: true })),
      comments,
      attachments: [{ id: 'sample', name: 'Onderzoek.txt', size: 256 }],
    }),
    card('Documenten in één keer downloaden', 2, { points: 8, assignees: ['sanne'] }),
    card('Contrast van de navigatie', 2, { labels: ['tag2', 'tag1'], due: today(3), points: 2 }),
    card('Uitleg bij zoekresultaten', 2, {
      type: 'subtask',
      priority: 'low',
      parent: 'card4',
      labels: ['tag4'],
      points: 1,
    }),
    card('Profielpagina vernieuwen', 3, { type: 'story', labels: ['tag2'], points: 5, assignees: ['sanne'] }),
    card('Proefomgeving klaarzetten', 3, {
      labels: ['tag1'],
      checks: checks.slice(0, 1),
      assignees: ['lotte', 'sanne'],
    }),
    card('Klantportaal', 0, { id: 'portal', type: 'epic', parent: '', sprint: '', backlog: true }),
  ].map((c, i) => ({ number: i + 1, id: 'card' + (i + 1), ...c }))
  const atlas = {
    id: 'atlas',
    title: 'Project Atlas',
    description: '',
    role: 'owner',
    color: '#125fc2',
    owner: 'lotte',
    version: 1,
    count: cards.length,
    done: 2,
    lists,
    labels,
    cards,
    people: team,
    members: team,
    events: [],
    sprints: [
      {
        id: 'sprint6',
        title: 'Sprint 6 · Klantportaal',
        status: 'active',
        start: today(-5),
        end: today(8),
        goal: 'De nieuwe aanmeldflow samen testen.',
      },
    ],
  }
  const boardB = {
    ...atlas,
    id: 'team',
    title: 'Team communicatie',
    role: 'viewer',
    color: '#008477',
    cards: [card('Concept voor de teamdag', 0, { id: 'idea', number: 1, parent: '', sprint: '' })],
    count: 1,
    done: 0,
    sprints: [],
  }
  const boards = [atlas, boardB]

  return { atlas, boards, cards, team }
}
