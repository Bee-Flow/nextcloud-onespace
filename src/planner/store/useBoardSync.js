// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../../shared/i18n.js'
import { boards, getBoard } from '../api.js'
import { active, views } from '../model.js'
import { setting, remember } from './preferences.js'
import { useBoardRefresh } from './useBoardRefresh.js'
import { boardDirectory } from './board-directory.js'
import { boardRoute, preferredBoard } from './board-routes.js'

export function useBoardSync({ props, state, dialogs, list, index, clear }) {
  const { board, view, loading, busy, dragging, offline, fault } = state
  const { notice, error, modals, open, current, report } = dialogs
  const { summaryList, updateBoard, overview } = list
  const { cardById } = index
  const directory = boardDirectory(overview, boards)
  let serial = 0,
    activation = 0,
    polling = '',
    refreshQueued = false
  // Loading the sidebar on a personal task view must never select or open a board.
  async function ensureBoards(force = false) {
    if (!(props.visible ?? props.active)) return false
    try {
      return await directory.read(force)
    } catch {
      return false
    }
  }
  function selectBoard(next) {
    notice.value = ''
    board.value = next
    updateBoard(next)
    clear()
    view.value = 'bord'
    modals.value = []
    if (active(next)) remember('recent', next.id)
  }
  async function loadBoard(target, ticket, shortcut) {
    if (target) return (await getBoard(target)).board
    return preferredBoard({
      recent: setting('recent', ''),
      shortcut,
      directory,
      summaryList,
      getBoard,
      current: () => ticket === serial,
      forget: () => remember('recent', ''),
    })
  }

  async function openCard(detail, needsBoard, ticket) {
    if (!needsBoard && !cardById(detail)) {
      const id = board.value.id
      const { board: next } = await getBoard(id)
      if (ticket !== serial) return
      offline.value = false
      updateBoard(next)
    }
    if (!cardById(detail)) {
      report(new Error(t('Deze kaart bestaat niet meer.')))
      return
    }
    if (current.value?.params.id !== detail || current.value.name !== 'card') {
      modals.value = []
      open('card', { id: detail })
    }
  }

  function flushRefresh() {
    if (!refreshQueued) return
    refreshQueued = false
    void poll(true, true)
  }

  function showRouteError(e) {
    board.value = null
    modals.value = []
    if ([401, 403, 404].includes(e.status)) directory.invalidate(true)
    fault.value =
      e.status === 404 || e.status === 403 ? t('Dit bord bestaat niet meer of je hebt geen toegang.') : e.message
  }

  function needsSelection(target, shortcut) {
    if (!board.value || (target && board.value.id !== target)) return true
    if (!shortcut) return false
    if (!active(board.value)) return true
    // The sidebar may have learnt of an archive or revocation while the
    // previous board was out of sight on a personal task view.
    return directory.fresh() && !overview.value.some((item) => item.id === board.value.id && active(item))
  }

  async function route() {
    const ticket = ++serial
    if (!props.active) return
    const { shortcut, tab, target, detail, dialog } = boardRoute(props.path)
    loading.value = true
    error.value = ''
    fault.value = ''
    try {
      if (dialog) {
        if (current.value?.name !== dialog) {
          modals.value = []
          open(dialog)
        }
        return
      }
      const needsBoard = needsSelection(target, shortcut)
      if (needsBoard) {
        const next = await loadBoard(target, ticket, shortcut)
        if (ticket !== serial) return
        offline.value = false
        if (!next) {
          board.value = null
          modals.value = []
          if (shortcut) view.value = tab
          return
        }
        selectBoard(next)
      }

      if (tab === 'kaart' && detail) await openCard(detail, needsBoard, ticket)
      else {
        if (Object.hasOwn(views, tab)) view.value = tab
        if (current.value?.name === 'card' && current.value.params.id) modals.value = []
      }
    } catch (e) {
      if (ticket !== serial) return

      showRouteError(e)
    } finally {
      if (ticket === serial) {
        loading.value = false

        flushRefresh()
      }
    }
  }

  async function refreshBoard(from, groupAccess, ticket) {
    if (!from) {
      if (!board.value && !loading.value && !current.value && !fault.value && overview.value.some(active)) await route()
      return
    }
    if (board.value?.id !== from.id) return
    const role = overview.value.find((item) => item.id === from.id)?.role
    const result = await getBoard(from.id, !groupAccess && role === from.role ? from.version : undefined)
    if (ticket !== activation) return
    if (result.board && from.id === board.value?.id && !busy.value && !dragging.value) updateBoard(result.board)
    offline.value = false
  }

  async function pollFailed(error, from) {
    if (![401, 403, 404].includes(error.status)) {
      offline.value = true
      return
    }
    if (board.value?.id !== from?.id) return
    // A standalone create/import form contains no data from the old board.
    // Losing that board must not discard an unrelated, in-progress draft.
    const standalone = modals.value.length === 1 && ['new', 'import', 'youtrack'].includes(current.value?.name)
    if (from && error.status !== 401 && standalone) {
      board.value = null
      directory.invalidate()
      void ensureBoards(true)
      return
    }
    showRouteError(error)
    if (from && error.status !== 401 && boardRoute(props.path).shortcut) {
      if (setting('recent', '') === from.id) remember('recent', '')
      await route()
    }
  }

  async function poll(force = false, resume = false) {
    if (!props.active || document.hidden || dragging.value || busy.value) return
    const from = board.value
    // A group change can downgrade a member without changing the board
    // version. Recheck their effective access in the same request on resume.
    const groupAccess = resume && from && from.role !== 'owner' && from.members.some((m) => m.kind === 'group')
    if (polling || loading.value) {
      // A board-only refresh cannot satisfy a newly opened board picker.
      // Coalesce focus and visibility events when the index is already loading.
      if (resume || (force && polling !== 'all')) refreshQueued = true
      return
    }
    // Restoring a draft replaces the URL with a direct card link. Retain the
    // permission check across that URL update, but never across a deactivation.
    const ticket = activation
    polling = force || !directory.fresh(50000) ? 'all' : 'board'
    try {
      if (polling === 'all') await directory.read(true)
      if (ticket === activation) await refreshBoard(from, groupAccess, ticket)
    } catch (e) {
      if (ticket === activation) await pollFailed(e, from)
    } finally {
      polling = ''

      flushRefresh()
    }
  }

  useBoardRefresh({
    props,
    state,
    dialogs,
    route,
    poll,
    ensureBoards,
    invalidateDirectory: directory.invalidate,
    invalidate() {
      serial++
      activation++
      refreshQueued = false
      loading.value = false
    },
  })
  const { boardsLoading, boardsFailed } = directory
  return { poll, route, selectBoard, ensureBoards, boardsLoading, boardsFailed }
}
