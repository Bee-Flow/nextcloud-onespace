// SPDX-License-Identifier: AGPL-3.0-or-later

import { card, createBoards } from './boards.mjs'
import { createYouTrack } from './youtrack-api.mjs'
import { updatePoker } from './poker-api.mjs'

export const url = 'https://onespace.invalid/apps/onespace/'

export function createPlannerApi() {
  const { atlas, boards, cards, team } = createBoards()
  const youTrack = createYouTrack(url)
  const { importCalls } = youTrack
  const state = { empty: false, boardError: 0 }
  let imported
  const errors = []
  const requests = []

  async function handleRequest(route) {
    const req = route.request()
    const path = req.url().split('?')[0]

    const { empty, boardError } = state
    if (!path.startsWith(url + 'planner/boards')) return youTrack.handleRequest(route, path, unexpectedRequest)
    if (path === url + 'planner/boards' && req.method() === 'GET')
      return route.fulfill({ json: { boards: empty ? (imported ? [imported] : []) : boards } })
    if (path === url + 'planner/boards' && req.method() === 'POST' && empty) {
      const { title, seed } = req.postDataJSON()
      importCalls.push(['create', req.postDataJSON()])
      const importedCards = seed.cards.map((item, i) =>
        card(item.title, 0, {
          id: 'imported' + i,
          number: i + 1,
          parent: '',
          sprint: '',
          assignees: [],
          labels: [],
          ...item,
        }),
      )
      imported = {
        ...atlas,
        ...seed,
        id: 'imported',
        title,
        cards: importedCards,
        count: importedCards.length,
        done: 0,
        sprints: [],
        people: team.slice(0, 1),
        members: team.slice(0, 1),
      }
      return route.fulfill({ json: { board: imported } })
    }
    const board = [...boards, ...(imported ? [imported] : [])].find((b) => path === url + 'planner/boards/' + b.id)
    if (board === atlas && req.method() === 'GET' && boardError)
      return route.fulfill({ status: boardError, json: { error: 'Board unavailable' } })
    if (board && req.method() === 'GET') return route.fulfill({ json: { board } })
    if (board === atlas && req.method() === 'POST') {
      const { action, data } = req.postDataJSON()
      requests.push({ action, data })
      if (action.startsWith('poker.') && updatePoker(board, action, data)) {
        return route.fulfill({ json: { board, id: board.poker.id } })
      }
      if (action === 'card.bulk') {
        const ids = new Set(data.ids)
        for (const card of cards) {
          if (ids.has(card.id)) Object.assign(card, data.patch)
        }
        atlas.version++
        return route.fulfill({ json: { board } })
      }
      if (['card.create', 'card.update', 'card.move'].includes(action)) {
        const id = data.id || 'created' + atlas.version
        if (action === 'card.create')
          cards.push({ ...card(data.title, 0), parent: '', number: cards.length + 1, id, ...data })
        else
          Object.assign(
            cards.find((c) => c.id === id),
            data,
          )
        atlas.version++
        return route.fulfill({ json: { board, id } })
      }
    }
    return unexpectedRequest(route)
  }

  function unexpectedRequest(route) {
    const req = route.request()
    errors.push(req.method() + ' ' + req.url())
    return route.abort()
  }

  return { atlas, cards, errors, requests, state, youTrack, handleRequest }
}
