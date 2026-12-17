// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, ref, onBeforeUnmount } from 'vue'
import { t } from '../../shared/i18n.js'
import { appUrl } from '../../shared/nextcloud.js'
import { navigate } from '../../shared/navigate.js'

export function usePlannerDialogs(props, { board, view, lists }) {
  const notice = ref('')
  const error = ref('')
  const modals = ref([])

  let flash,
    modalId = 0
  onBeforeUnmount(() => clearTimeout(flash))
  const current = computed(() => modals.value.at(-1))
  function notify(message) {
    clearTimeout(flash)
    error.value = ''
    notice.value = message
    flash = setTimeout(() => {
      notice.value = ''
    }, 3600)
  }
  function report(e) {
    notice.value = ''
    error.value =
      e instanceof TypeError
        ? t('Geen verbinding met Nextcloud. Controleer je netwerk en probeer het opnieuw.')
        : e.message || String(e)
  }
  function open(name, params = {}) {
    error.value = ''
    notice.value = ''
    modals.value.push({ name, params, key: ++modalId })
  }
  function close() {
    error.value = ''
    const modal = modals.value.pop()
    if (['nieuw', 'import'].includes(props.path) && !modals.value.length)
      navigate('planner', board.value ? board.value.id + '/' + view.value : '', true)
    if (modal?.name === 'card' && modal.params.id && props.path.includes('/kaart/')) go(view.value, '', true)
  }
  function confirm(title, description, ok, run, danger = true) {
    open('confirm', { title, description, ok, run, danger })
  }
  function gotoBoard(id, tab = 'bord', replace = false) {
    navigate('planner', id + '/' + tab, replace)
  }
  function go(tab, extra = '', replace = false) {
    if (board.value) gotoBoard(board.value.id, tab + (extra ? '/' + extra : ''), replace)
  }
  function link(tab = view.value, extra = '') {
    const url = new URL(appUrl(''), window.location.href)
    url.hash = '/planner/' + board.value.id + '/' + tab + (extra ? '/' + extra : '')
    return url.href
  }
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text)
      notify(t('Link gekopieerd. Alleen mensen met toegang kunnen de link openen.'))
    } catch {
      open('link', { text })
    }
  }
  function openCard(id) {
    if (current.value?.name === 'card' && current.value.params.id === id) return
    go('kaart', id, Boolean(current.value?.name === 'card'))
  }
  function addCard(data = {}) {
    if (!lists.value.length) {
      open('list')
      return
    }
    open('card', { data })
  }

  return {
    error,
    notice,
    modals,
    current,
    notify,
    report,
    open,
    close,
    confirm,
    navigate,
    go,
    gotoBoard,
    copy,
    link,
    openCard,
    addCard,
  }
}
