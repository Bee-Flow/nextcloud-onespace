// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, ref } from 'vue'
import { checkRelease, changeExtension, failure, t } from './api.js'

const completed = {
  install: t('De extensie is geïnstalleerd.'),
  update: t('Bijgewerkt. De toegangsinstellingen zijn behouden.'),
  access: t('Toegang opgeslagen.'),
  enable: t('De extensie is ingeschakeld.'),
  disable: t('De extensie is uitgeschakeld. De bestanden blijven op de server.'),
  remove: t('De extensie is verwijderd.'),
}

export function useExtensionAction(props, emit) {
  const action = ref('')
  const error = ref('')
  const notice = ref('')
  const version = ref('')
  const limited = ref(false)
  const updating = ref(false)
  const checking = ref(false)
  const audience = ref('groups')
  const groups = ref([])
  const selectAccess = computed(() => ['install', 'enable', 'access'].includes(action.value))
  const release = computed(() => ['install', 'update'].includes(action.value))
  const invalid = computed(
    () =>
      props.busy ||
      (release.value && !version.value) ||
      (selectAccess.value && audience.value === 'groups' && !groups.value.length),
  )

  function reset() {
    action.value = ''
    error.value = ''
    notice.value = ''
    version.value = ''
    limited.value = false
  }

  async function open(mode) {
    if (props.busy) return
    reset()
    action.value = mode
    const item = props.item
    groups.value = [...(item.enabled ? item.groups : item.previousGroups.length ? item.previousGroups : item.suggested)]
    audience.value = item.enabled && item.everyone ? 'everyone' : 'groups'
    if (!release.value) return

    checking.value = true
    emit('busy', true)
    try {
      const { version: latest, limited: quotaReached } = await checkRelease(item)
      limited.value = Boolean(quotaReached)
      if (!latest || latest === item.version) {
        notice.value = latest ? t('Je gebruikt de nieuwste versie.') : t('Er is nog geen stabiele versie gepubliceerd.')
        action.value = ''
      } else {
        version.value = latest
      }
    } catch (e) {
      error.value = failure(e)
      action.value = ''
    } finally {
      checking.value = false
      emit('busy', false)
    }
  }

  async function submit() {
    if (!action.value || invalid.value) return false
    const fields = {}
    if (release.value) fields.version = version.value
    if (selectAccess.value) {
      fields.audience = audience.value
      fields.groups = audience.value === 'groups' ? [...groups.value] : []
    }
    error.value = ''
    updating.value = true
    emit('busy', true)
    try {
      const result = await changeExtension(props.item, action.value, fields)
      if (!Array.isArray(result)) throw new Error('Invalid response')
      emit('changed', result)
      notice.value = completed[action.value]
      if (
        action.value === 'install' &&
        result.some((item) => item.id === props.item.id && item.dependency === 'listed')
      ) {
        notice.value += ' ' + t('Vernieuw open OneSpace-tabbladen om de extensie te gebruiken.')
      }
      action.value = ''
      return true
    } catch (e) {
      error.value = failure(e)
      return false
    } finally {
      updating.value = false
      emit('busy', false)
    }
  }

  return {
    action,
    error,
    notice,
    version,
    limited,
    updating,
    checking,
    audience,
    groups,
    selectAccess,
    invalid,
    open,
    reset,
    submit,
  }
}
