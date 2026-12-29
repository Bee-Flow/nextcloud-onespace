// SPDX-License-Identifier: AGPL-3.0-or-later
import { nextTick, reactive, ref, watch } from 'vue'
import { t } from '../../shared/i18n.js'
import { home } from '../../shared/nextcloud.js'
import { failure, save } from '../api.js'
import { asDraft, freshDraft, serialize } from '../draft.js'
import { validate } from '../validate-draft.js'

export const steps = [t('Afspraak'), t('Beschikbaarheid'), t('Agenda en delen')]

function initialDraft({ source, duplicate, calendars }) {
  if (!duplicate) return source ? asDraft(source) : freshDraft(calendars)
  const draft = asDraft(duplicate)
  draft.name = t('{name} (kopie)', { name: draft.name.slice(0, 119) })
    .trim()
    .slice(0, 128)
  draft.listed = false
  return draft
}

export function useLinkEditor(props, emit) {
  const draft = reactive(initialDraft(props))
  const original = JSON.stringify(draft)
  const step = ref(0)
  const saving = ref(false)
  const warning = ref('')
  const heading = ref(null)
  const error = ref(null)
  const dialog = ref(null)

  watch(draft, () => {
    warning.value = ''
  })
  watch(
    () => draft.target,
    (target) => {
      draft.check = draft.check.filter((uri) => uri !== target)
    },
  )
  // A new-link command can arrive while a different draft is open in the cached workspace.
  watch(
    () => [props.active, props.newRequested, saving.value],
    ([active, requested, pending]) => {
      if (!active || !requested) dialog.value?.close()
      else if (!pending) cancel()
    },
    { flush: 'post' },
  )

  function resume() {
    dialog.value.close()
    if (props.newRequested) emit('resume')
  }

  function cancel() {
    if (saving.value) return
    if (original === JSON.stringify(draft)) discard()
    else dialog.value?.showModal()
  }

  function discard() {
    emit(props.newRequested ? 'start-new' : 'cancel')
  }

  function warn(message) {
    warning.value = message
    nextTick(() => error.value?.focus())
  }

  function validateBefore(limit) {
    for (let index = 0; index < limit; index++) {
      const problem = validate(draft, index, props.calendars, props.source)
      if (!problem) continue
      step.value = index
      warn(problem)
      return false
    }
    return true
  }

  function jump(index) {
    if (saving.value) return
    warning.value = ''
    if (index > step.value && !validateBefore(index)) return
    step.value = index
    nextTick(() => heading.value?.focus())
  }

  async function submit() {
    if (saving.value) return
    if (step.value < steps.length - 1) return jump(step.value + 1)
    if (!validateBefore(steps.length)) return
    if (home.hasEmail === false)
      return warn(t('Voeg eerst een e-mailadres aan je account toe voor de bevestigingsmail.'))

    saving.value = true
    warning.value = ''
    try {
      const result = await save(props.source, serialize(draft, props.source))
      emit('saved', result)
    } catch (e) {
      warn(failure(e, t('Opslaan is mislukt. Controleer je verbinding en probeer het opnieuw.')))
    } finally {
      saving.value = false
    }
  }

  return { draft, step, saving, warning, heading, error, dialog, jump, submit, cancel, discard, resume }
}
