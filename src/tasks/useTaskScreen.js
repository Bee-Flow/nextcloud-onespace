// SPDX-License-Identifier: AGPL-3.0-or-later
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { t } from '../shared/i18n.js'
import { navigate } from '../shared/navigate.js'
import { dateISO } from '../shared/dates.js'

// Keep DOM focus, deep links and refresh subscriptions scoped to the screen.
export function useTaskScreen(props, data, view, actions) {
  const { loading, refreshing, busy, refresh, pause, planner } = data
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
    if (!props.active || props.path !== 'nieuw' || loading.value || unavailable.value) return
    if (!saving.value && (!editor.value || window.confirm(t('Wil je sluiten zonder je wijzigingen op te slaan?'))))
      edit()
    navigate('tasks', '', true)
  }
  function reload(resume = false) {
    refreshAt = Date.now()
    today.value = dateISO()
    return refresh(resume)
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
    reload()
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
        if (!refreshing.value) reload(true)
      } else {
        if (!saving.value) pause()
        mobileMenu.value = false
      }
    },
  )
  watch([() => props.path, () => props.active, loading], runAction)
  onBeforeUnmount(() => {
    pause()
    clearInterval(clock)
    window.removeEventListener('focus', visible)
    window.removeEventListener('wp:tasks-changed', boardUpdate)
    document.removeEventListener('visibilitychange', visible)
    window.removeEventListener('keydown', shortcut)
  })

  return { reload, menuButton, sidebar, search }
}
