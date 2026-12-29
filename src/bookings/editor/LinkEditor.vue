<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { ArrowLeft, ArrowRight, Check, CircleAlert, Link2 } from '@lucide/vue'
import { t } from '../../shared/i18n.js'
import RuleSummary from '../RuleSummary.vue'
import AppointmentFields from './AppointmentFields.vue'
import BookingSchedule from './BookingSchedule.vue'
import CalendarFields from './CalendarFields.vue'
import { steps, useLinkEditor } from './useLinkEditor.js'

const props = defineProps({
  source: Object,
  duplicate: Object,
  calendars: { type: Array, required: true },
  active: Boolean,
  newRequested: Boolean,
})
const emit = defineEmits(['cancel', 'saved', 'start-new', 'resume'])
const { draft, step, saving, warning, heading, error, dialog, jump, submit, cancel, discard, resume } = useLinkEditor(
  props,
  emit,
)
</script>

<template>
  <div class="bk-edit">
    <div class="bk-heading">
      <div class="bk-inline">
        <button
          class="bk-icon bk-flat"
          type="button"
          :aria-label="t('Terug naar afspraaklinks')"
          :title="t('Terug naar afspraaklinks')"
          :disabled="saving"
          @click="cancel"
        >
          <ArrowLeft />
        </button>
        <h1 tabindex="-1">{{ source ? t('Afspraaklink bewerken') : t('Nieuwe afspraaklink') }}</h1>
      </div>
    </div>
    <div class="bk-edit-layout">
      <form class="bk-card bk-editor" novalidate :aria-busy="saving" @submit.prevent="submit">
        <nav class="bk-steps" :aria-label="t('Afspraaklink instellen')">
          <button
            v-for="(label, index) in steps"
            :key="label"
            type="button"
            :aria-current="index === step ? 'step' : undefined"
            :class="{ 'bk-complete': index < step }"
            :disabled="saving"
            @click="jump(index)"
          >
            <span class="bk-step-number" aria-hidden="true">
              <Check v-if="index < step" /><template v-else>{{ index + 1 }}</template>
            </span>
            <span>{{ label }}</span>
          </button>
        </nav>
        <div class="bk-editor-body">
          <h2 id="bk-step-heading" ref="heading" class="bk-step-heading" tabindex="-1">{{ steps[step] }}</h2>
          <p v-if="warning" ref="error" class="bk-alert" role="alert" tabindex="-1"><CircleAlert />{{ warning }}</p>
          <fieldset :disabled="saving" class="bk-fields" aria-labelledby="bk-step-heading">
            <div v-show="step === 0" class="bk-step-fields">
              <AppointmentFields :draft="draft" />
            </div>
            <div v-show="step === 1" class="bk-step-fields">
              <BookingSchedule :draft="draft" />
            </div>
            <div v-show="step === 2" class="bk-step-fields">
              <CalendarFields :draft="draft" :calendars="calendars" />
            </div>
          </fieldset>
        </div>
        <div class="bk-footer">
          <button v-if="step > 0" type="button" :disabled="saving" @click="jump(step - 1)">
            <ArrowLeft />{{ t('Vorige') }}
          </button>
          <button v-else type="button" class="bk-flat" @click="cancel">{{ t('Annuleren') }}</button>
          <button v-if="step < steps.length - 1" type="submit" class="bk-primary">
            {{ t('Volgende') }}<ArrowRight />
          </button>
          <button v-else class="bk-primary" type="submit" :disabled="saving">
            <Link2 />{{ saving ? t('Opslaan…') : source ? t('Wijzigingen opslaan') : t('Link maken') }}
          </button>
        </div>
      </form>
      <aside class="bk-card bk-aside" aria-labelledby="bk-editor-summary">
        <h2 id="bk-editor-summary" class="bk-summary-heading">{{ t('Samenvatting') }}</h2>
        <RuleSummary :draft="draft" :calendars="calendars" editing />
      </aside>
    </div>
    <dialog ref="dialog" aria-labelledby="bk-discard-title" @cancel.prevent="resume">
      <h2 id="bk-discard-title">{{ newRequested ? t('Nieuwe afspraaklink') : t('Wijzigingen weggooien?') }}</h2>
      <p>{{ t('Je wijzigingen zijn nog niet opgeslagen.') }}</p>
      <div class="bk-actions">
        <button type="button" @click="resume">{{ t('Verder bewerken') }}</button>
        <button type="button" class="bk-delete" @click="discard">{{ t('Weggooien') }}</button>
      </div>
    </dialog>
  </div>
</template>
