<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed } from 'vue'
import { CalendarCheck, LockKeyhole, Timer } from '@lucide/vue'
import { t, n } from '../../shared/i18n.js'
import { lengthText } from '../dates.js'

const props = defineProps({
  draft: { type: Object, required: true },
  calendars: { type: Array, required: true },
})
const draft = props.draft
const writable = computed(() => props.calendars.filter((calendar) => calendar.writable))
const checks = computed(() => props.calendars.filter((calendar) => calendar.uri !== draft.target))
const missing = computed(() => draft.check.filter((uri) => !props.calendars.some((calendar) => calendar.uri === uri)))
const unavailableTarget = computed(() => {
  if (!draft.target || writable.value.some((calendar) => calendar.uri === draft.target)) return ''
  return props.calendars.find((calendar) => calendar.uri === draft.target)?.name || draft.target
})

const buffers = [0, 5, 10, 15, 20, 30, 45, 60]
const notice = [0, 15, 30, 60, 120, 240, 480, 720, 1440, 2880]
const horizons = [1, 3, 7, 14, 30, 60, 90, 180, 365]
const choices = (values, current) =>
  current === null ? values : [...new Set([...values, current])].sort((a, b) => a - b)
</script>

<template>
  <section class="bk-editor-group">
    <h3><CalendarCheck />{{ t('Agenda') }}</h3>
    <label class="bk-field">
      {{ t('Afspraken opslaan in') }}
      <select v-model="draft.target" required>
        <option value="" disabled>{{ t('Kies een agenda') }}</option>
        <option v-if="unavailableTarget" :value="draft.target" disabled>
          {{ t('{name} (niet beschikbaar)', { name: unavailableTarget }) }}
        </option>
        <option v-for="calendar of writable" :key="calendar.uri" :value="calendar.uri">{{ calendar.name }}</option>
      </select>
      <small>{{ t('Bezette tijden in deze agenda worden automatisch uitgesloten.') }}</small>
    </label>
    <fieldset v-if="checks.length || missing.length" class="bk-extra-calendars">
      <legend>{{ t('Ook controleren op dubbele afspraken') }}</legend>
      <div class="bk-tags">
        <label v-for="calendar of checks" :key="calendar.uri" class="bk-check">
          <input v-model="draft.check" type="checkbox" :value="calendar.uri" />{{ calendar.name }}
        </label>
        <label v-for="uri of missing" :key="uri" class="bk-check">
          <input v-model="draft.check" type="checkbox" :value="uri" />{{
            t('{name} (niet beschikbaar)', { name: uri })
          }}
        </label>
      </div>
    </fieldset>
  </section>
  <section class="bk-editor-group">
    <h3><Timer />{{ t('Boekingsregels') }}</h3>
    <div class="bk-form-row">
      <label class="bk-field">
        {{ t('Tijd vóór een afspraak') }}
        <select v-model="draft.before">
          <option v-for="minutes of choices(buffers, draft.before)" :key="minutes" :value="minutes">
            {{ minutes ? lengthText(minutes) : t('Geen buffer') }}
          </option>
        </select>
      </label>
      <label class="bk-field">
        {{ t('Tijd na een afspraak') }}
        <select v-model="draft.after">
          <option v-for="minutes of choices(buffers, draft.after)" :key="minutes" :value="minutes">
            {{ minutes ? lengthText(minutes) : t('Geen buffer') }}
          </option>
        </select>
      </label>
      <label class="bk-field">
        {{ t('Minimaal van tevoren') }}
        <select v-model="draft.lead">
          <option v-for="minutes of choices(notice, draft.lead)" :key="minutes" :value="minutes">
            {{ minutes ? lengthText(minutes) : t('Direct boeken') }}
          </option>
        </select>
      </label>
      <label class="bk-field">
        {{ t('Hoe ver vooruit?') }}
        <select v-model="draft.horizon">
          <option :value="null">{{ t('Tot einde beschikbaarheid') }}</option>
          <option v-for="count of choices(horizons, draft.horizon)" :key="count" :value="count">
            {{ n('{count} dag', '{count} dagen', count) }}
          </option>
        </select>
      </label>
    </div>
    <small v-if="draft.from && draft.period !== 'weekly' && draft.lead">
      {{ t('Agenda telt de minimale aanmeldtermijn ook vanaf het begin van de eerste dag.') }}
    </small>
    <div class="bk-tags">
      <label class="bk-check">
        <input type="checkbox" :checked="draft.max !== null" @change="draft.max = $event.target.checked ? 4 : null" />
        {{ t('Maximum per dag') }}
      </label>
      <input
        v-if="draft.max !== null"
        v-model.number="draft.max"
        :aria-label="t('Maximaal aantal afspraken per dag')"
        type="number"
        min="1"
      />
    </div>
  </section>
  <section class="bk-editor-group">
    <h3><LockKeyhole />{{ t('Toegang') }}</h3>
    <p>
      {{
        t(
          'Iedereen met de link kan zonder account een tijd kiezen en bevestigt de boeking per e-mail. Bezoekers zien geen details van bezette afspraken.',
        )
      }}
    </p>
    <label class="bk-check">
      <input v-model="draft.listed" type="checkbox" />{{ t('Ook tonen op mijn openbare afsprakenpagina') }}
    </label>
  </section>
</template>
