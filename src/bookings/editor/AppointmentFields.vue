<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { Video } from '@lucide/vue'
import { t } from '../../shared/i18n.js'
import { navigation } from '../../shared/nextcloud.js'
import { lengthText } from '../dates.js'

const props = defineProps({ draft: { type: Object, required: true } })
const draft = props.draft
const presets = [15, 30, 45, 60]
</script>

<template>
  <label class="bk-field">
    {{ t('Naam van de afspraak') }}
    <input v-model="draft.name" type="text" maxlength="128" :placeholder="t('Bijvoorbeeld Kennismaking')" required />
  </label>
  <label class="bk-field">
    {{ t('Beschrijving voor de bezoeker') }}
    <textarea
      v-model="draft.description"
      rows="3"
      :placeholder="t('Waar gaat de afspraak over? Wat kan de bezoeker voorbereiden?')"
    />
  </label>
  <div class="bk-field">
    <span>{{ t('Duur van de afspraak') }}</span>
    <div class="bk-tags">
      <div class="bk-options" role="group" :aria-label="t('Standaardduur')">
        <button
          v-for="minutes in presets"
          :key="minutes"
          type="button"
          :aria-pressed="minutes === draft.length"
          @click="draft.length = minutes"
        >
          {{ lengthText(minutes) }}
        </button>
      </div>
      <label class="bk-inline">
        <input
          v-model.number="draft.length"
          type="number"
          min="1"
          max="1439"
          required
          :aria-label="t('Duur in minuten')"
        />
        {{ t('minuten') }}
      </label>
    </div>
  </div>
  <label class="bk-field">
    {{ t('Locatie') }}
    <input v-model="draft.location" type="text" :placeholder="t('Bijvoorbeeld op kantoor, telefonisch of online')" />
  </label>
  <label v-if="navigation.links.spreed || draft.talk" class="bk-setting">
    <input v-model="draft.talk" type="checkbox" />
    <span>
      <strong><Video />{{ t('Videogesprek via Talk') }}</strong>
      <small>{{ t('Maak voor elke bevestigde afspraak een eigen gespreksruimte.') }}</small>
      <small v-if="draft.talk && draft.location">{{
        t('Bij bevestiging gebruikt Agenda de Talk-link als locatie.')
      }}</small>
    </span>
  </label>
</template>
