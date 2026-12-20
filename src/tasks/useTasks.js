// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { shallowRef, ref, computed, reactive } from 'vue'
import { listPlannerTasks, completePlannerTask } from '../planner/tasks.js'
import { readList, listCalendars, createCalendar, updateCalendar, writeTask, removeTask } from './dav.js'

export function failure(e) {
  switch (e.cause || e.status) {
    case 401:
      return t('Meld je opnieuw aan om taken te laden.')
    case 403:
      return t('Je hebt hier geen schrijfrechten meer.')
    case 404:
      return t('De taak of lijst bestaat niet meer. Vernieuw het overzicht.')
    case 409:
    case 412:
      return t(
        'Iemand heeft de taak intussen gewijzigd. Je wijzigingen zijn niet opgeslagen. Open de taak opnieuw om de laatste versie te zien.',
      )
    case 429:
      return t('Er zijn te veel verzoeken. Probeer het over een paar minuten opnieuw.')
    default:
      return t('De wijziging is niet gelukt. Controleer je verbinding en probeer het opnieuw.')
  }
}

const accessLost = (error) => [401, 403, 404].includes(error.cause || error.status)
const sameRows = (a, b) => Array.isArray(b) && a.length === b.length && a.every((row, index) => row === b[index])
const sameFields = (a, b) =>
  b && Object.keys(a).every((key) => (Array.isArray(a[key]) ? sameRows(a[key], b[key]) : a[key] === b[key]))

export function useTasks() {
  const errors = reactive({ dav: '', planner: '' })
  const intent = shallowRef(null)
  const sources = shallowRef([])
  const dav = shallowRef([])
  // My tasks may keep the last view during an outage. My day only offers
  // actions for sources confirmed by the most recent refresh.
  const unverified = shallowRef(new Set())
  function available(task) {
    if (task.boardId) return !errors.planner
    return !!unverified.value && !unverified.value.has(task.sourceKey)
  }
  const boards = shallowRef([])
  const loading = ref(true)
  const refreshing = ref(false)
  const busy = reactive(new Set())
  const tasks = computed(() => [...dav.value, ...boards.value])
  const writable = computed(() => sources.value.filter((list) => list.add))
  const projects = computed(() => {
    const map = new Map()
    for (const task of boards.value) {
      map.set(task.sourceKey, { name: task.source, key: task.sourceKey, id: task.boardId, board: true })
    }
    return [...map.values()]
  })
  let generation = 0,
    plannerVersion = 0,
    lastFullRead = 0
  async function planner() {
    const run = ++plannerVersion
    try {
      const results = await listPlannerTasks()
      if (run !== plannerVersion) return
      const rows = results.map((task, index) => {
        const previous = boards.value[index]
        return sameFields(task, previous) ? previous : { ...task, sourceKey: 'plan:' + task.boardId }
      })
      if (!sameRows(rows, boards.value)) boards.value = rows
      errors.planner = ''
    } catch (e) {
      if (run !== plannerVersion) return
      if (accessLost(e)) boards.value = []
      errors.planner = t('Toegewezen kaarten konden niet worden bijgewerkt.')
    }
  }
  function discardList(key) {
    sources.value = sources.value.filter((list) => list.key !== key)
    dav.value = dav.value.filter((task) => task.sourceKey !== key)
  }
  async function lists(run, resume) {
    const current = () => run === generation
    try {
      // Always recheck membership, permissions and change tags. Only reuse
      // successfully read, unchanged lists already mounted for this account.
      const found = await listCalendars(current)
      if (!current()) return
      const previous = new Map(sources.value.map((list) => [list.key, list]))
      const all = found.map((list) => (sameFields(list, previous.get(list.key)) ? previous.get(list.key) : list))
      const pending = all.filter((list) => !resume || !list.changeTag || list !== previous.get(list.key))
      const allowed = new Set(
        all
          .filter((list) => {
            const old = previous.get(list.key)
            return (
              old &&
              old.href === list.href &&
              old.readOnly === list.readOnly &&
              old.remove === list.remove &&
              old.add === list.add &&
              old.rename === list.rename
            )
          })
          .map((list) => list.key),
      )
      if (allowed.size < previous.size) {
        // Drop revoked data immediately, even when another list is slow.
        dav.value = dav.value.filter((item) => allowed.has(item.sourceKey))
        sources.value = sources.value.filter((list) => allowed.has(list.key))
      }
      if (!pending.length) {
        if (!sameRows(all, sources.value)) sources.value = all
        unverified.value = new Set()
        errors.dav = ''
        return
      }
      const changed = new Set(pending.map((list) => list.key))
      const failed = new Map(),
        denied = new Set(),
        rows = dav.value.filter((item) => !changed.has(item.sourceKey))
      let errorsInFiles = 0
      // Limit concurrent DAV reports, also for accounts with many shared lists.
      const next = async () => {
        while (pending.length && current()) {
          const list = pending.shift()
          try {
            const result = await readList(list, current)
            errorsInFiles += result.errors
            rows.push(...result.items)
          } catch (e) {
            failed.set(list.key, list.name)
            if (accessLost(e)) {
              denied.add(list.key)
              if (current()) discardList(list.key)
            } else rows.push(...dav.value.filter((x) => x.sourceKey === list.key))
          }
        }
      }
      await Promise.all([next(), next(), next()])
      if (!current()) return
      sources.value = all.filter((list) => !denied.has(list.key))
      dav.value = rows
      unverified.value = new Set(failed.keys())
      errors.dav = [
        failed.size ? t('Niet bijgewerkt: {lists}.', { lists: [...failed.values()].join(', ') }) : '',
        errorsInFiles ? t('Enkele taken konden niet worden gelezen.') : '',
      ]
        .filter(Boolean)
        .join(' ')
    } catch (e) {
      if (!current()) return
      if (accessLost(e)) {
        sources.value = []
        dav.value = []
      }
      unverified.value = null
      errors.dav = t('De takenlijsten konden niet worden bijgewerkt.')
    }
  }
  async function refresh(resume = false) {
    const run = ++generation
    // Keep an already loaded screen interactive while verifying it. Explicit
    // refresh, failed reads and the periodic check always read all lists.
    const reuse = resume && lastFullRead > 0 && !errors.dav && !errors.planner && Date.now() - lastFullRead < 60000
    loading.value = !reuse
    refreshing.value = true
    await Promise.all([lists(run, reuse), planner()])
    if (run !== generation) return
    if (!reuse && !errors.dav) lastFullRead = Date.now()
    loading.value = false
    refreshing.value = false
  }
  let owner
  function activate(surface) {
    owner = surface
    return refresh(true)
  }
  function pause(surface) {
    if (owner !== surface) return
    owner = null
    // Committed writes must still read back canonical data and ETags.
    if (busy.size) return
    if (loading.value) lastFullRead = 0
    ++generation
    ++plannerVersion
    loading.value = false
    refreshing.value = false
  }
  // Optimistic display while the task is in flight. Refresh the list after
  // writing to get the server's normalized iCalendar and ETags.
  const markers = reactive(new Map())
  async function save(item, patch, sourceKey = '') {
    const key = item?.key || 'new'
    if (busy.has(key)) throw new Error(t('Nog bezig'))
    busy.add(key)
    markers.set(key, patch)
    try {
      if (item?.boardId) {
        await completePlannerTask(item, patch.done)
        await planner()
        return item
      }
      let list = sources.value.find((x) => x.key === (item?.sourceKey || sourceKey))
      if (!item && !list && !writable.value.length && !errors.dav) {
        list = await createCalendar(t('Taken'), '#1f73cf')
        sources.value = [...sources.value, list]
      }
      const result = await writeTask(list, item, patch)
      await updateSource(list)
      return dav.value.find((t) => t.href === result.href)
    } catch (e) {
      if (accessLost(e) || [409, 412].includes(e.cause || e.status)) await refresh()
      throw e
    } finally {
      busy.delete(key)
      markers.delete(key)
    }
  }
  async function updateSource(list) {
    if (refreshing.value) return refresh()
    const run = ++generation
    loading.value = false
    const version = (listVersion.get(list.key) || 0) + 1
    listVersion.set(list.key, version)
    try {
      const result = await readList(list)
      if (listVersion.get(list.key) !== version) return
      if (run !== generation && loading.value) return
      dav.value = [...dav.value.filter((x) => x.sourceKey !== list.key), ...result.items]
      if (result.errors) errors.dav = t('Enkele taken konden niet worden gelezen.')
    } catch (e) {
      if (listVersion.get(list.key) !== version) return
      if (accessLost(e)) discardList(list.key)
      if (unverified.value) unverified.value = new Set(unverified.value).add(list.key)
      errors.dav = t('De wijziging is opgeslagen. Vernieuw de lijst voor de laatste versie.')
    }
  }
  const listVersion = new Map()
  async function erase(item) {
    if (busy.has(item.key)) return
    busy.add(item.key)
    try {
      await removeTask(item)
      await updateSource(sources.value.find((s) => s.key === item.sourceKey))
    } catch (e) {
      if (accessLost(e) || [409, 412].includes(e.cause || e.status)) await refresh()
      throw e
    } finally {
      busy.delete(item.key)
    }
  }
  async function saveList(list, name, color) {
    if (list) await updateCalendar(list, name, color)
    else list = await createCalendar(name, color)
    await refresh()
    return list.key
  }
  return {
    tasks,
    available,
    sources,
    writable,
    projects,
    loading,
    refreshing,
    busy,
    errors,
    refresh,
    activate,
    intent,
    pause,
    planner,
    save,
    saveList,
    erase,
    markers,
  }
}
