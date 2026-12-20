// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { t } from '../shared/i18n.js'
import { parseBoard } from '../whiteboards/model.js'
import { boardTiming } from './board-timing.js'
import { boardWrite, changedItems } from './board-transfer.js'
import { applyCommit, conflictsForReview, mergeBoard } from './merge-board.js'
import { errorMessage } from './documents.js'
import { boardSource, metadata, writeBoard } from './files.js'
import { sameSession } from './session.js'

// One serial queue per open board. A write advances the base to the immutable
// snapshot sent, even if the user has made new edits while it was in flight.
export function useBoardSync({ active, file, surface, dirty, busy, revoked, suspended, signal }) {
  const timing = boardTiming()
  const peers = shallowRef([])
  const clock = shallowRef(null)
  const available = ref(false)
  const presenting = ref(false)
  const following = ref('')
  const broadcast = ref(true)
  const showCursors = ref(true)
  const cursors = computed(() => (showCursors.value ? peers.value : []))
  let view = null
  function viewport(value) {
    view = value
  }
  function follow(peer) {
    presenting.value = false
    following.value = peer?.id || ''
    surface.value?.follow(peer?.view || null)
  }
  function present(value) {
    follow(null)
    presenting.value = value
    view = surface.value?.viewport()
    schedule(0)
  }
  watch(broadcast, () => {
    point = {}
    schedule(0)
  })
  const conflict = shallowRef(null)
  const problem = ref('')
  const saving = ref(false)
  const visible = ref(!document.hidden)
  const here = computed(() => active.value && visible.value)
  let base = null,
    local = [],
    point = {},
    retry = 0,
    deadline = 0,
    due = 0,
    timer,
    task,
    joined = ''
  let unconfirmed = null
  const live = () => base !== null && !!file.value && !signal.aborted && !revoked.value && !suspended.value

  function initialize() {
    base = local = surface.value.snapshot()
    schedule(0)
  }
  function reset(saved, items) {
    leave()
    file.value = saved
    base = local = items
    conflict.value = null
    retry = 0
    unconfirmed = null
    problem.value = ''
    acknowledge()
    schedule(0)
  }
  function patch(changes) {
    local = applyCommit(local, changes)
    dirty.value = true
    timing.activity()
    deadline ||= Date.now() + 1800
    due = Math.min(deadline, Date.now() + (peers.value.length ? 300 : 450))
    if (!retry) schedule(due - Date.now())
  }
  function pointer(next) {
    point = next || {}
    if (broadcast.value && peers.value.length && timing.activity() && !retry && !dirty.value && !task) schedule(180)
  }
  function acknowledge() {
    dirty.value = false
    due = deadline = 0
    surface.value?.saved()
  }
  function schedule(delay) {
    clearTimeout(timer)
    if (!live() || (!here.value && (!dirty.value || conflict.value || !file.value.editable))) return
    timer = setTimeout(() => void flush(), Math.max(0, delay))
  }
  function leave() {
    const id = joined
    peers.value = []
    timing.received([], false)
    presenting.value = false
    clock.value = null
    if (following.value) follow(null)
    joined = ''
    point = {}
    if (id) void metadata(id, { leave: true }).catch(() => {})
  }
  function apply(latest, incoming, resolution) {
    const result = mergeBoard(base, local, incoming, resolution)
    if (result.conflicts.length) {
      conflict.value = { latest, incoming, entries: conflictsForReview(result.conflicts, local, incoming) }
      return
    }
    surface.value.applyRemote(result.items)
    base = incoming
    local = result.items
    conflict.value = null
    file.value = latest
    if (!result.pending) acknowledge()
    else {
      dirty.value = true
      due = Date.now()
    }
  }
  function resolve(choice, reviewed) {
    if (!conflict.value || (reviewed && reviewed !== conflict.value.entries)) return
    if (choice !== 'remote' && !file.value.editable) return
    if (choice !== 'both' && choice !== 'remote' && !(choice instanceof Map)) return
    const { latest, incoming } = conflict.value
    try {
      apply(latest, incoming, choice)
      problem.value = ''
      schedule(0)
    } catch (error) {
      problem.value = errorMessage(error)
    }
  }
  function updatePresence(others, sharedTimer, enabled, editable, changed) {
    available.value = !!enabled
    if (timing.received(others || [], changed)) {
      // Heartbeats arrive in arbitrary order. A moving cursor should never
      // swap two participants under a Follow button.
      peers.value = (others || []).toSorted(
        (a, b) => Number(!!b.view) - Number(!!a.view) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id),
      )
    }
    clock.value = sharedTimer ? { ...sharedTimer, received: Date.now() } : null
    if (!editable) presenting.value = false
    if (following.value) {
      const presenter = peers.value.find((user) => user.id === following.value)
      if (!presenter?.view) follow(null)
      else surface.value?.follow(presenter.view)
    }
  }
  async function refresh() {
    const id = file.value.id
    const join = here.value
    if (join) joined = id
    // A concurrent conflict resolution can replace the baseline while awaiting
    // the server. Keep the exact snapshot named by the request.
    const since = conflict.value?.latest.revision || file.value.revision
    const previous = conflict.value?.incoming || base
    const body = { snapshot: true, since, changes: true }
    if (join)
      Object.assign(body, { join, point: broadcast.value ? point : {}, present: presenting.value ? view || {} : {} })
    const {
      peers: others,
      timer: sharedTimer,
      live: enabled,
      content,
      changes,
      ...latest
    } = await metadata(id, body, signal)
    if (!live()) return
    if (join && here.value) updatePresence(others, sharedTimer, enabled, latest.editable, latest.revision !== since)
    // Keep the open revision stable while an access check is in flight.
    // Pointer, timer and participant updates alone never change the file.
    if (latest.revision === file.value.revision) {
      conflict.value = null
      if (Object.keys(latest).some((key) => latest[key] !== file.value[key])) file.value = latest
      return
    }
    // Downgrades are effective even if the last good revision is still open.
    file.value = {
      ...file.value,
      editable: latest.editable,
      shareable: latest.shareable,
      path: latest.path,
      name: latest.name,
    }
    if (latest.revision === conflict.value?.latest.revision) {
      conflict.value = { ...conflict.value, latest }
      return
    }
    const items =
      changes !== undefined ? changedItems(previous, changes) : (await parseBoard(boardSource(latest, content))).items
    if (!live()) return
    // A response can be lost even after a successful server write.
    if (unconfirmed && JSON.stringify(unconfirmed) === JSON.stringify(items)) base = unconfirmed
    unconfirmed = null
    apply(latest, items)
  }
  async function save() {
    saving.value = true
    const sent = local
    unconfirmed = sent
    const result = await writeBoard(file.value, boardWrite(base, sent), signal)
    if (!live()) return
    file.value = result
    base = sent
    unconfirmed = null
    if (local === sent) acknowledge()
  }
  async function handleFailure(error) {
    if (signal.aborted) return
    if (error.cause === 401) {
      suspended.value = true
      return
    }
    if (error.cause === 404 || (error.cause === 403 && !saving.value)) {
      if (await sameSession(signal)) revoked.value = true
      else suspended.value = true
      leave()
      return
    }
    if (error.cause === 403) file.value = { ...file.value, editable: false }
    retry = Math.min(retry + 1, 7)
    if (![409, 412, 423].includes(error.cause) || retry > 3) problem.value = errorMessage(error)
  }
  async function cycle(force) {
    try {
      // Keep reading others' edits during a sustained stream of local writes.
      const polling = here.value && timing.overdue(peers.value.length, presenting.value || following.value)
      if (force || retry || polling || !dirty.value || conflict.value || !file.value.editable || due > Date.now())
        await refresh()
      if (live() && dirty.value && file.value.editable && !conflict.value && (force || Date.now() >= due)) await save()
      if (live()) {
        problem.value =
          dirty.value && !file.value.editable
            ? t('Je kunt dit bord nu alleen bekijken. Sla je wijzigingen op als kopie.')
            : ''
        retry = 0
      }
    } catch (error) {
      await handleFailure(error)
    } finally {
      saving.value = false
    }
  }
  function flush(force = false) {
    if (task) return force ? task.then(() => flush(true)) : task
    if (!live()) return Promise.resolve()
    if (busy.value) {
      schedule(400)
      return Promise.resolve()
    }
    task = cycle(force).finally(() => {
      task = null
      const poll = timing.interval(peers.value.length, presenting.value || following.value)
      const next = dirty.value && file.value?.editable && !conflict.value ? due - Date.now() : poll
      schedule(retry ? Math.min(150 * 2 ** retry, 15000) + Math.random() * 180 : Math.min(poll, next))
    })
    return task
  }
  async function idle() {
    if (task) await task
  }
  function visibility() {
    visible.value = !document.hidden
  }
  function online() {
    schedule(0)
  }
  watch(here, (show) => {
    if (!show) leave()
    schedule(0)
  })
  onMounted(() => {
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('online', online)
  })
  onBeforeUnmount(() => {
    clearTimeout(timer)
    leave()
    document.removeEventListener('visibilitychange', visibility)
    window.removeEventListener('online', online)
  })
  return {
    clock,
    available,
    presenting,
    following,
    broadcast,
    showCursors,
    cursors,
    viewport,
    follow,
    present,
    peers,
    problem,
    saving,
    conflict,
    initialize,
    patch,
    pointer,
    resolve,
    flush,
    idle,
    reset,
  }
}
