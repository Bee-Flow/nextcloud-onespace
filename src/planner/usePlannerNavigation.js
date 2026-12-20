// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { navigate } from '../shared/navigate.js'
import { taskViewPath } from '../shared/planner-path.js'
import { remember, setting } from './store/preferences.js'

// The available width may change without a window resize, for example when
// the OneSpace panel is docked. Keep wide boards usable on smaller screens.
export function usePlannerNavigation({ host, board, visible, planner, tasks, data }) {
  const drawer = tasks.mobileMenu
  const collapsed = ref(setting('navigationCollapsed', false) === true)
  const narrow = ref(true)
  const expanded = computed(() => visible.value && (narrow.value ? drawer.value : !collapsed.value))
  const boards = computed(() => planner.summaryList.filter((item) => !item.deleted && !item.archived))
  const toggleButton = () =>
    host.value?.querySelector(board.value ? '.pl-project .pw-toggle' : '.wt-heading .pw-toggle')
  const sidebar = () => host.value?.querySelector('.wt-sidebar')
  function measure() {
    const width = host.value?.clientWidth
    if (!width) return
    narrow.value = width < (board.value ? 1100 : 930)
    if (!narrow.value) drawer.value = false
  }
  function focusMenu(destination, scrollTop) {
    const menu = sidebar()
    if (!menu || !expanded.value) return toggleButton()?.focus({ preventScroll: true })
    if (scrollTop != null) menu.scrollTop = scrollTop
    const target =
      destination &&
      [...menu.querySelectorAll('[data-destination]')].find(
        (el) => el.dataset.destination === destination && el.offsetWidth,
      )
    const active = target || menu.querySelector('button[aria-current="page"]') || menu.querySelector('nav button')
    active?.focus({ preventScroll: true })
    active?.scrollIntoView({ block: 'nearest' })
  }
  function toggle() {
    measure()
    if (narrow.value) drawer.value = !drawer.value
    else {
      collapsed.value = !collapsed.value
      remember('navigationCollapsed', collapsed.value)
    }
    if (expanded.value) nextTick(focusMenu)
    else nextTick(() => toggleButton()?.focus({ preventScroll: true }))
  }
  function go(app, path) {
    // The accessible sidebar moves between the two native editor roots.
    // Keep keyboard focus on the same shortcut, unless a dialog takes it.
    const menu = sidebar()
    const destination = menu?.contains(document.activeElement) && document.activeElement.dataset.destination
    const moving = board.value !== (app === 'planner')
    const closing = drawer.value
    const scrollTop = menu?.scrollTop
    drawer.value = false
    navigate(app, path)
    if (closing || (moving && destination))
      nextTick(() => {
        if (!visible.value || host.value?.querySelector('dialog[open]')) return
        focusMenu(destination, scrollTop)
      })
  }
  function select(key) {
    go('tasks', taskViewPath(key))
  }
  function newList() {
    data.intent.value = { list: true }
    go('tasks', '')
  }

  // A panel can open and close between two paints. Watch the dock class
  // as well as width so keyboard navigation never leaves the surface inert.
  watch(
    [host, visible, board],
    ([root, shown], _, cleanup) => {
      drawer.value = false
      if (!root || !shown) return
      measure()
      const observer = new ResizeObserver(measure)
      observer.observe(root)
      const dock = new MutationObserver(measure)
      dock.observe(document.body, { attributes: true, attributeFilter: ['class'] })
      cleanup(() => {
        observer.disconnect()
        dock.disconnect()
      })
    },
    { flush: 'post' },
  )
  watch(
    [board, expanded],
    () => {
      if (host.value && expanded.value) void planner.ensureBoards()
    },
    { flush: 'post' },
  )

  return reactive({
    visible: expanded,
    board,
    narrow,
    drawer,
    toggle,
    select,
    newList,
    open: (path) => go('planner', path),
    planner,
    boards,
    screen: tasks.screen,
    filters: tasks.filters,
    counts: computed(() => (board.value ? {} : tasks.counts.value)),
    sources: data.sources,
    projects: data.projects,
    canCreate: computed(() => !data.loading.value && !data.writable.value.length && !data.errors.dav),
    listsOpen: ref(true),
    boardsOpen: ref(true),
    showAll: ref(false),
  })
}
