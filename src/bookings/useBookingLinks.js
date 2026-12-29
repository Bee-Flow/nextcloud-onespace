// SPDX-License-Identifier: AGPL-3.0-or-later
import { t, locale } from '../shared/i18n.js'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'

import { home } from '../shared/nextcloud.js'
import { navigate } from '../shared/navigate.js'
import { calendars, failure, links, revoke, shareUrl } from './api.js'
import { lengthText } from './dates.js'

// Keep the invitation draft alive when the editor replaces the detail pane.
export function useBookingLinks(props) {
  const root = ref(null)
  const list = ref([])
  const sources = ref([])
  const selection = ref(null)
  const mode = ref('')
  const tab = ref('hours')
  const filter = ref('')
  const ready = ref(false)
  const loading = ref(false)
  const loadError = ref('')
  const popup = ref(null)
  const modal = shallowRef(null)
  const removing = ref(false)
  const toast = ref('')
  let timer
  const selected = computed(() => list.value.find((c) => c.id === selection.value) || list.value[0])
  const filtered = computed(() => {
    const needle = filter.value.trim().toLocaleLowerCase(locale)
    return needle ? list.value.filter((c) => c.name.toLocaleLowerCase(locale).includes(needle)) : list.value
  })
  const invitation = ref('')
  const standardText = computed(() => {
    const c = selected.value
    if (!c) return ''
    const where = [c.location, c.createTalkRoom && 'Talk'].filter(Boolean).join(' · ')
    return [
      t('Hallo,'),
      t('Kies via deze link een moment voor {name} ({duration}){location}.', {
        name: c.name,
        duration: lengthText(c.length / 60),
        location: where ? ' · ' + where : '',
      }),
      shareUrl(c),
      t('Bevestig je keuze via de e-mail die je daarna ontvangt.'),
      t('Tot dan,\n{name}', { name: home.name }),
    ].join('\n\n')
  })
  watch(
    standardText,
    (text) => {
      invitation.value = text
    },
    { immediate: true },
  )
  const canCreate = computed(() => ready.value && sources.value.some((c) => c.writable) && home.hasEmail !== false)
  function message(text) {
    clearTimeout(timer)
    toast.value = text
    timer = setTimeout(() => {
      toast.value = ''
    }, 3600)
  }
  onBeforeUnmount(() => clearTimeout(timer))
  function goTop() {
    nextTick(() => {
      root.value?.scrollTo({ top: 0 })
      root.value?.querySelector('h1')?.focus({ preventScroll: true })
    })
  }
  function applyPath() {
    if (!ready.value || mode.value || !props.active) return
    if (props.path === 'nieuw' && canCreate.value) {
      mode.value = 'new'
      return goTop()
    }
    if (!/^\d+$/.test(props.path)) return
    const requested = list.value.find((link) => String(link.id) === props.path)
    if (requested) selection.value = requested.id
    else {
      message(t('Deze afspraaklink is niet beschikbaar.'))
      navigate('bookings', '', true)
    }
  }
  watch(
    () => props.path,
    () => {
      if (modal.value?.target) closeModal()
      applyPath()
    },
  )
  watch(
    () => props.active,
    (active) => {
      if (active && !mode.value) load()
      if (!active) closeModal()
    },
  )
  onMounted(load)
  async function load() {
    if (loading.value || mode.value || removing.value) return
    loading.value = true
    loadError.value = ''
    try {
      const [configs, agenda] = await Promise.all([links(), calendars()])
      list.value = configs
      sources.value = agenda
      ready.value = true
      if (!configs.some((c) => c.id === selection.value)) selection.value = configs[0]?.id
      applyPath()
    } catch (e) {
      // Hide stale details and sharing controls until both reads have succeeded.
      ready.value = false
      closeModal()
      if ([401, 403, 404, 412].includes(e.cause)) {
        selection.value = null
        list.value = []
        sources.value = []
      }
      loadError.value = failure(
        e,
        t('Je afspraaklinks en agenda’s konden niet worden opgehaald. Controleer je verbinding.'),
      )
    } finally {
      loading.value = false
    }
  }
  function select(c, replace = false) {
    selection.value = c?.id
    tab.value = 'hours'
    if (props.active) navigate('bookings', c ? String(c.id) : '', replace)
  }
  function edit(kind) {
    toast.value = ''
    mode.value = kind
    if (kind === 'new' && props.path !== 'nieuw') navigate('bookings', 'nieuw')
    goTop()
  }
  function cancel() {
    mode.value = ''
    if (props.path === 'nieuw') select(selected.value, true)
    goTop()
  }
  function saved(config) {
    const idx = list.value.findIndex((c) => c.id === config.id)
    if (idx >= 0) list.value.splice(idx, 1, config)
    else list.value.push(config)
    filter.value = ''
    const startNew = props.active && props.path === 'nieuw' && mode.value !== 'new' && canCreate.value
    mode.value = startNew ? 'new' : ''
    if (!startNew) select(config, true)
    goTop()
    message(
      idx >= 0
        ? t('Wijzigingen opgeslagen. Je link blijft hetzelfde.')
        : t('Afspraaklink gemaakt. Je kunt de link nu delen.'),
    )
  }
  function showModal(kind, text = '') {
    if (!props.active || !ready.value || modal.value || removing.value) return
    const target = kind === 'delete' ? selected.value : null
    if (kind === 'delete' && !target) return
    const request = { kind, target, text }
    modal.value = request
    nextTick(() => {
      if (modal.value !== request) return
      popup.value?.showModal()
      popup.value?.querySelector('textarea')?.select()
    })
  }
  function closeModal() {
    popup.value?.close()
    modal.value = null
  }
  async function remove() {
    const request = modal.value
    if (!request?.target || !popup.value?.open || removing.value) return
    const config = request.target
    const path = props.path
    removing.value = true
    modal.value = { ...request, text: '' }
    try {
      await revoke(config)
      const viewingTarget = props.active && props.path === path && selected.value?.id === config.id
      closeModal()
      list.value = list.value.filter((c) => c.id !== config.id)
      if (viewingTarget) {
        filter.value = ''
        select(list.value[0], true)
        goTop()
      }
      message(t('De afspraaklink is ingetrokken.'))
    } catch (e) {
      const text = failure(e, t('De link kon niet worden ingetrokken. Probeer het opnieuw.'))
      if (modal.value?.target !== config) message(text)
      else {
        modal.value = { ...request, text }
        nextTick(() => popup.value?.querySelector('[role=alert]')?.focus())
      }
    } finally {
      removing.value = false
    }
  }
  async function copy(text, isLink = true, openMail = false) {
    if (!ready.value || loading.value) return
    try {
      await navigator.clipboard.writeText(text)
      if (!props.active || !ready.value) return
      if (openMail) navigate('mail')
      else message(isLink ? t('Afspraaklink gekopieerd.') : t('Uitnodiging gekopieerd.'))
    } catch {
      if (props.active && ready.value) showModal(openMail ? 'mail' : 'copy', text)
    }
  }

  function openMail() {
    closeModal()
    navigate('mail')
  }
  return {
    root,
    list,
    sources,
    selected,
    mode,
    tab,
    filter,
    ready,
    loading,
    loadError,
    popup,
    modal,
    removing,
    toast,
    filtered,
    invitation,
    standardText,
    canCreate,
    load,
    select,
    edit,
    cancel,
    saved,
    showModal,
    closeModal,
    remove,
    copy,
    openMail,
  }
}
