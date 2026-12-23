// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, reactive, ref, shallowRef } from 'vue'
import { home } from '../../shared/nextcloud.js'
import { dateISO } from '../../shared/dates.js'
import { useBoardList } from './useBoardList.js'
import { boardIndex } from './board-index.js'
import { useCardFilters } from './useCardFilters.js'
import { usePlannerDialogs } from './usePlannerDialogs.js'
import { useBoardSync } from './useBoardSync.js'
import { boardActions } from './board-actions.js'

// Keep refs intact inside the store. Only unwrap at the public boundary
// used by Planner components through usePlan().
export function createPlanner(props) {
  const state = {
    uid: home.user,
    active: computed(() => props.active),
    board: shallowRef(null),
    view: ref('bord'),
    deadlineList: ref(false),
    today: ref(dateISO()),
    busy: ref(false),
    dragging: ref(false),
    loading: ref(false),
    fault: ref(''),
    offline: ref(false),
  }
  const index = boardIndex(state.board, home)
  const list = useBoardList(state.board)
  const filters = useCardFilters(index, state.uid, state.today)
  const dialogs = usePlannerDialogs(props, { board: state.board, view: state.view, lists: index.lists })
  const sync = useBoardSync({ props, state, dialogs, list, index, clear: filters.clear })
  const actions = boardActions({ props, state, dialogs, list, index, sync })
  const { favorites, star, summaryList } = list
  const { route, poll, ensureBoards, boardsLoading, boardsFailed } = sync
  return reactive({
    ...state,
    ...index,
    ...filters,
    ...dialogs,
    ...actions,
    favorites,
    star,
    summaryList,
    route,
    poll,
    ensureBoards,
    boardsLoading,
    boardsFailed,
  })
}
