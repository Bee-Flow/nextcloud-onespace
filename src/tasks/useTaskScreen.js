// SPDX-License-Identifier: AGPL-3.0-or-later
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { t } from '../shared/i18n.js'
import { navigate } from '../shared/navigate.js'
import { dateISO } from '../shared/dates.js'
import { taskViewKey, taskViewPath } from '../shared/planner-path.js'

// Keep DOM focus, deep links and refresh subscriptions scoped to the screen.
export function useTaskScreen(props, data, view, actions) {
  const { loading, refreshing, busy, refresh, pause, planner, activate, tasks, intent, errors } = data
  const { today, screen, mobileMenu, unavailable, current, select } = view
  const { editor, saving, edit } = actions
  const toolbar = ref(null)

  let clock,
    refreshAt = 0
  // Back and Forward select a view without replaying task-draft commands.
  watch(
    [() => props.active, () => props.path],
    ([active, path]) => {
      if (!active) return
      const next = taskViewKey(path)
      if (next !== screen.value) select(next)
    },
    { immediate: true },
  )
  // Creating a task outside the current filter can reveal its own list.
  // Keep the address in sync without adding an extra history entry.
  watch(screen, (key) => {
    if (props.active && key !== taskViewKey(props.path)) navigate('tasks', taskViewPath(key), true)
  })
  watch([refreshing, current, screen, saving, editor], () => {
    if (
      !props.active ||
      refreshing.value ||
      loading.value ||
      saving.value ||
      editor.value ||
      screen.value === current.value.id
    )
      return
    const failed = screen.value.startsWith('dav:') ? errors.dav : errors.planner
    select('all')
    if (!failed) actions.tell(t('Deze lijst is niet meer beschikbaar.'), true)
  })
  function runAction() {
    if (!props.active || loading.value || refreshing.value || saving.value) return
    const action = intent.value
    if (!action && props.path !== 'nieuw') return
    if (!action?.key && unavailable.value) return
    intent.value = null
    if (!editor.value || window.confirm(t('Wil je sluiten zonder je wijzigingen op te slaan?'))) {
      if (action?.key) {
        const row = tasks.value.find((task) => task.key === action.key)
        if (!row || !data.available(row))
          actions.tell(errors.dav || t('De taak of lijst bestaat niet meer. Vernieuw het overzicht.'), true)
        else edit(row)
      } else if (action?.list) edit(null, true)
      else edit(null, false, null, action || props.draft)
    }
    if (props.path === 'nieuw') navigate('tasks', '', true)
  }
  function reload(resume = false) {
    refreshAt = Date.now()
    today.value = dateISO()
    return resume ? activate('tasks') : refresh()
  }
  function visible() {
    if (!props.active || document.hidden || editor.value || busy.size || refreshing.value) return
    today.value = dateISO()
    if (Date.now() - refreshAt > 60000) reload()
  }
  function boardUpdate(event) {
    if (props.active && event.detail === 'planner') planner()
  }
  function shortcut(event) {
    if (
      event.key !== '/' ||
      event.defaultPrevented ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.isComposing ||
      !props.active ||
      editor.value ||
      mobileMenu.value ||
      event.target.closest?.('input,textarea,select,[contenteditable],dialog,[popover],#header,#wp-launcher') ||
      document.querySelector('dialog[open],[aria-modal="true"]:not([hidden]),:popover-open')
    )
      return
    event.preventDefault()
    toolbar.value?.focusSearch()
  }
  onMounted(() => {
    reload(true)
    clock = setInterval(visible, 30000)
    window.addEventListener('focus', visible)
    window.addEventListener('wp:tasks-changed', boardUpdate)
    document.addEventListener('visibilitychange', visible)
    window.addEventListener('keydown', shortcut)
  })
  watch(
    () => props.active,
    (active) => {
      if (active) {
        reload(true)
      } else {
        pause('tasks')
        mobileMenu.value = false
      }
    },
  )
  // A task intent and a screen change can arrive together. Let the activation
  // watcher start permission checks before consuming this one-time draft.
  watch([() => props.path, () => props.active, loading, refreshing, saving, intent], runAction, { flush: 'post' })
  onBeforeUnmount(() => {
    pause('tasks')
    clearInterval(clock)
    window.removeEventListener('focus', visible)
    window.removeEventListener('wp:tasks-changed', boardUpdate)
    document.removeEventListener('visibilitychange', visible)
    window.removeEventListener('keydown', shortcut)
  })

  return { reload, toolbar }
}
