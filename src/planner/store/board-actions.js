// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../../shared/i18n.js'
import { navigate } from '../../shared/navigate.js'
import { changeBoard, createBoard, tasksChanged, upload, download, getBoard } from '../api.js'
import { isDone } from '../model.js'
import { setting, remember } from './preferences.js'

export function boardActions({ props, state, dialogs, list, index, sync }) {
  const { board, offline, busy } = state
  const { error, report, notify, modals, go, gotoBoard } = dialogs
  const { updateBoard, overview } = list
  const { lists, listById } = index
  const { selectBoard, route } = sync
  async function run(fn, forBoard = true) {
    if (busy.value) return null
    error.value = ''
    busy.value = true
    const id = board.value?.id
    try {
      const result = await fn()
      if (result.board) updateBoard(result.board)
      if (forBoard && id !== board.value?.id) return null
      offline.value = false
      return result
    } catch (e) {
      report(e)
      if (e.status === 409 && id) {
        try {
          updateBoard((await getBoard(id)).board)
        } catch {
          offline.value = true
        }
      }
      return null
    } finally {
      busy.value = false
    }
  }
  async function change(action, data = {}, message) {
    const result = await run(() => changeBoard(board.value, action, data))
    if (!result) return null
    if (message) notify(message)
    if (!/^(poker|comment|file)\./.test(action) || action === 'poker.finish') tasksChanged('planner')
    if (action === 'board.purge') {
      modals.value = []
      overview.value = overview.value.filter((b) => b.id !== board.value.id)
      if (setting('recent', '') === board.value.id) remember('recent', '')
      board.value = null
      if (!props.path) void route()
      else navigate('planner', '', true)
    }
    return result
  }
  async function file(cardId, file) {
    if (file.size > 20 * 1024 * 1024) {
      report(new Error(t('Een bijlage mag maximaal 20 MB groot zijn.')))
      return null
    }
    return run(() => upload(board.value, cardId, file))
  }
  async function fetchFile(item) {
    try {
      await download(board.value, item)
    } catch (e) {
      report(e)
    }
  }
  async function create(data) {
    return run(() => createBoard(data), false)
  }
  function showCreated(item, message = t('Bord aangemaakt')) {
    // The creation response already contains the complete permitted board.
    selectBoard(item)
    gotoBoard(item.id)
    notify(message)
    tasksChanged('planner')
  }
  function toggleDone(c) {
    const done = !isDone(c)
    const target = lists.value.find((l) => Boolean(l.done) === done)
    const patch = { id: c.id, status: done ? 'done' : 'todo' }
    if (target && Boolean(listById(c.list)?.done) !== done) patch.list = target.id
    return change('card.update', patch, done ? t('Kaart afgerond') : t('Kaart heropend'))
  }
  function poker(c) {
    const live = board.value.poker
    if (live && live.status !== 'finished') {
      if (live.card !== c.id) {
        report(new Error(t('Er loopt al een ronde. Rond die eerst af in Planning Poker.')))
        return
      }
      go('poker')
      return
    }
    go('poker', c.id)
  }

  return { showCreated, run, change, file, fetchFile, create, toggleDone, poker }
}
