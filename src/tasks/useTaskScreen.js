// SPDX-License-Identifier: AGPL-3.0-or-later
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { t } from '../shared/i18n.js'
import { navigate } from '../shared/navigate.js'
import { dateISO } from '../shared/dates.js'

// Keep DOM focus, deep links and refresh subscriptions scoped to the screen.
export function useTaskScreen(props, data, view, actions) {
  const { loading, refreshing, busy, refresh, pause, planner, activate, tasks, intent, errors } = data
  const { today, mobileMenu, unavailable } = view
  const { editor, saving, edit } = actions
  const menuButton = ref(null)
  const sidebar = ref(null)
  const search = ref(null)

  let clock,
    refreshAt = 0
  watch(
    mobileMenu,
    (open, previous, onCleanup) => {
      if (!props.active || !menuButton.value?.offsetWidth) {
        if (open) mobileMenu.value = false
        return
      }
      if (!open) {
        menuButton.value.focus()
        return
      }

      // Dock changes can reveal and hide the toggle between paints. A ResizeObserver
      // would see zero width twice and leave the desktop task list inert.
      const closeIfWide = () => {
        if (!menuButton.value?.offsetWidth) mobileMenu.value = false
      }
      const dock = new MutationObserver(closeIfWide)
      dock.observe(document.body, { attributes: true, attributeFilter: ['class'] })
      window.addEventListener('resize', closeIfWide)
      onCleanup(() => {
        dock.disconnect()
        window.removeEventListener('resize', closeIfWide)
      })
      const target = sidebar.value?.querySelector('button[aria-current]') || sidebar.value?.querySelector('button')
      target?.focus()
    },
    { flush: 'post' },
  )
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
      } else edit(null, false, null, action || props.draft)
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
  function shortcut(e) {
    if (!props.active || editor.value || e.defaultPrevented) return
    if (mobileMenu.value) {
      if (e.key === 'Escape') mobileMenu.value = false
      return
    }
    if (e.key === '/' && !e.target.closest('input,textarea,select,[contenteditable=true]')) {
      e.preventDefault()
      search.value?.focus()
    }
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

  return { reload, menuButton, sidebar, search }
}
