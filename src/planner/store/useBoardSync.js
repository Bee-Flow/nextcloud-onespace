// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../../shared/i18n.js'
import { boards, getBoard } from '../api.js'
import { active, views } from '../model.js'
import { setting, remember } from './preferences.js'
import { useBoardRefresh } from './useBoardRefresh.js'

export function useBoardSync({ props, state, dialogs, list, index, clear }) {
  const { board, view, loading, busy, dragging, offline, fault } = state
  const { notice, error, modals, open, current, report } = dialogs
  const { summaryList, updateBoard, overview } = list
  const { cardById } = index
  let serial = 0
  let initialized = false,
    lastOverview = Date.now(),
    polling = '',
    refreshQueued = false
  async function readList() {
    const ticket = serial
    const data = await boards()
    if (ticket !== serial) return
    overview.value = data
    initialized = true
    lastOverview = Date.now()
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
  // An explicit board URL or the last board ID is sufficient for a fresh,
  // authenticated read. Fetch the complete index only when choosing a board.
  async function loadBoard(target, ticket) {
    if (target) return (await getBoard(target)).board
    const recent = setting('recent', '')
    let previous
    if (!initialized && typeof recent === 'string' && /^[a-f0-9]{24}$/.test(recent)) {
      try {
        previous = (await getBoard(recent)).board
        if (active(previous)) return previous
      } catch (e) {
        // A bookmark grants no access. Missing or revoked bookmarks should
        // fall back to the currently permitted boards, unlike a direct link.
        if (![403, 404].includes(e.status)) throw e
        if (ticket === serial) remember('recent', '')
      }
    }
    if (ticket !== serial) return null
    if (!initialized || Date.now() - lastOverview > 20000) await readList()
    if (ticket !== serial) return null
    const choices = summaryList.value.filter(active)
    const choice = choices.find((b) => b.id === recent) || choices[0] || summaryList.value[0]
    if (!choice) return null
    if (previous?.id === choice.id && previous.version === choice.version && previous.role === choice.role)
      return previous
    return (await getBoard(choice.id)).board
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
    void poll(true)
  }

  function showRouteError(e) {
    board.value = null
    modals.value = []
    if ([401, 403, 404].includes(e.status)) {
      initialized = false
      overview.value = []
    }
    fault.value =
      e.status === 404 || e.status === 403 ? t('Dit bord bestaat niet meer of je hebt geen toegang.') : e.message
  }

  async function route() {
    const ticket = ++serial
    if (!props.active) return
    const shortcut = ['nieuw', 'import', 'poker'].includes(props.path)
    const [requested, tab, detail] = shortcut ? ['', props.path] : (props.path || '').split('/')
    const target = requested && /^[\w-]{1,60}$/.test(requested) ? requested : ''
    loading.value = true
    error.value = ''
    fault.value = ''
    try {
      if (shortcut && tab !== 'poker') {
        const name = tab === 'nieuw' ? 'new' : 'import'
        if (current.value?.name !== name) {
          modals.value = []
          open(name)
        }
        return
      }
      const needsBoard = !board.value || (target && board.value.id !== target)
      if (needsBoard) {
        const next = await loadBoard(target, ticket)
        if (ticket !== serial) return
        offline.value = false
        if (!next) return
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

  async function refreshBoard(from, groupAccess) {
    if (!from) {
      if (overview.value.length && !fault.value) await route()
      return
    }
    if (board.value?.id !== from.id) return
    const role = overview.value.find((item) => item.id === from.id)?.role
    const result = await getBoard(from.id, !groupAccess && role === from.role ? from.version : undefined)
    if (result.board && from.id === board.value?.id && !busy.value && !dragging.value) updateBoard(result.board)
    offline.value = false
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
      if ((force || groupAccess) && polling !== 'all') refreshQueued = true
      return
    }
    polling = force || Date.now() - lastOverview > 50000 ? 'all' : 'board'
    try {
      if (polling === 'all') await readList()

      await refreshBoard(from, groupAccess)
    } catch (e) {
      if ([401, 403, 404].includes(e.status) && board.value?.id === from?.id) {
        board.value = null
        modals.value = []
        overview.value = []
        initialized = false
        fault.value = e.message
      } else offline.value = true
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
    invalidate() {
      serial++
    },
  })
  return { poll, route, selectBoard }
}
