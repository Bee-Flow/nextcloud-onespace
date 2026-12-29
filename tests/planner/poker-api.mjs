// SPDX-License-Identifier: AGPL-3.0-or-later
export function updatePoker(board, action, data) {
  if (action === 'poker.start') {
    board.poker = { id: 'poker-1', card: data.card, status: 'voting', round: 1, host: 'lotte', votes: [], mine: null }
  } else if (action === 'poker.vote') {
    board.poker.mine = data.value
    board.poker.votes = [{ user: 'lotte', value: null }]
  } else if (action === 'poker.reveal') {
    board.poker.status = 'revealed'
    board.poker.votes[0].value = board.poker.mine
  } else if (action === 'poker.finish') {
    board.poker.status = 'finished'
    board.poker.points = data.points
    board.cards.find((card) => card.id === board.poker.card).points = data.points
  } else {
    return false
  }
  board.version++
  return true
}
