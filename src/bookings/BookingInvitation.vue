<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, nextTick, ref } from 'vue'
import { CircleAlert, ClipboardCopy, Link2, Mail } from '@lucide/vue'
import { t } from '../shared/i18n.js'

const props = defineProps({
  url: { type: String, required: true },
  standardText: { type: String, required: true },
  loading: Boolean,
  mailAvailable: Boolean,
})
const emit = defineEmits(['copy'])
const invitation = defineModel({ type: String, required: true })
const field = ref(null)
const missingLink = computed(() => !invitation.value.includes(props.url))
const canCopy = computed(() => !props.loading && Boolean(invitation.value.trim()))

async function updateDraft(text) {
  invitation.value = text
  await nextTick()
  field.value?.focus()
  field.value?.setSelectionRange(text.length, text.length)
}

function insertLink() {
  const draft = invitation.value
  let separator = ''
  if (draft && !draft.endsWith('\n\n')) separator = draft.endsWith('\n') ? '\n' : '\n\n'
  updateDraft(draft + separator + props.url)
}
</script>

<template>
  <section class="bk-invite" aria-labelledby="bk-invitation-heading">
    <h3 id="bk-invitation-heading">{{ t('Deel je afspraaklink') }}</h3>
    <p>
      {{
        t(
          'Iedereen met de link kan zonder account een vrij moment kiezen. Na de bevestiging per e-mail staat de afspraak in je agenda.',
        )
      }}
    </p>
    <label class="bk-field">
      {{ t('Afspraaklink') }}
      <input type="text" :value="url" readonly @focus="$event.target.select()" />
    </label>
    <label class="bk-field">
      {{ t('Uitnodiging') }}
      <textarea
        ref="field"
        v-model="invitation"
        rows="9"
        :aria-describedby="missingLink ? 'bk-invitation-hint bk-invitation-missing' : 'bk-invitation-hint'"
      />
    </label>
    <div v-if="missingLink" class="bk-alert bk-invite-repair">
      <p id="bk-invitation-missing" role="status">
        <CircleAlert aria-hidden="true" />{{ t('De afspraaklink ontbreekt in je tekst.') }}
      </p>
      <button type="button" :disabled="loading" @click="insertLink"><Link2 />{{ t('Afspraaklink toevoegen') }}</button>
    </div>
    <div class="bk-actions">
      <button type="button" :disabled="!canCopy" @click="emit('copy', invitation)">
        <ClipboardCopy />{{ t('Uitnodiging kopiëren') }}
      </button>
      <button
        v-if="mailAvailable"
        type="button"
        class="bk-primary"
        :disabled="!canCopy"
        @click="emit('copy', invitation, true)"
      >
        <Mail />{{ t('Kopiëren en Mail openen') }}
      </button>
      <button
        v-if="invitation !== standardText"
        class="bk-text"
        type="button"
        :disabled="loading"
        @click="updateDraft(standardText)"
      >
        {{ t('Standaardtekst herstellen') }}
      </button>
    </div>
    <small id="bk-invitation-hint">{{
      t('Pas de tekst aan en plak hem in je bericht. De aangepaste tekst wordt niet opgeslagen.')
    }}</small>
  </section>
</template>
