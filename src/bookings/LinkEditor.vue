<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { t, n } from '../shared/i18n.js'
import { computed, nextTick, ref, watch } from 'vue'
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  Check,
  CircleAlert,
  Link2,
  LockKeyhole,
  Timer,
  Video,
  X,
} from '@lucide/vue'
import { home, navigation } from '../shared/nextcloud.js'
import { asDraft, freshDraft, lengthText, serialize, validate } from './model.js'
import { failure, save } from './api.js'
import RuleSummary from './RuleSummary.vue'
import Schedule from './BookingSchedule.vue'

const props = defineProps({
  source: Object,
  duplicate: Object,
  calendars: { type: Array, required: true },
  active: Boolean,
  newRequested: Boolean,
})
const emit = defineEmits(['cancel', 'saved', 'start-new', 'resume'])
const steps = [t('Afspraak'), t('Beschikbaarheid'), t('Agenda en delen')]
const step = ref(0)
const d = ref(props.source ? asDraft(props.source) : freshDraft(props.calendars))
if (props.duplicate) {
  d.value = asDraft(props.duplicate)
  d.value.name = t('{name} (kopie)', { name: d.value.name.slice(0, 119) })
    .trim()
    .slice(0, 128)
  d.value.listed = false
}
const original = JSON.stringify(d.value)
const saving = ref(false)
const warning = ref('')
const modal = ref(null)
const top = ref(null)
const error = ref(null)
const choices = (values, n) => [...new Set([...values, n])].filter((v) => v != null).sort((a, b) => a - b)
const writable = computed(() => props.calendars.filter((c) => c.writable))
const checks = computed(() => props.calendars.filter((c) => c.uri !== d.value.target))
const missing = computed(() => d.value.check.filter((uri) => !props.calendars.some((c) => c.uri === uri)))
watch(
  () => d.value.target,
  (target) => {
    d.value.check = d.value.check.filter((v) => v !== target)
  },
)
// An explicit New link command may arrive while an existing link is
// still open in this cached workspace. Never reuse that editor for creation.
watch(
  () => [props.active, props.newRequested, saving.value],
  ([active, requested, pending]) => {
    if (!active || !requested) modal.value?.close()
    else if (!pending) cancel()
  },
  { flush: 'post' },
)
function resume() {
  modal.value.close()
  if (props.newRequested) emit('resume')
}
function discard() {
  if (props.newRequested) emit('start-new')
  else emit('cancel')
}

function jump(index) {
  if (saving.value) return
  warning.value = ''
  if (index > step.value) {
    for (let i = 0; i < index; i++) {
      const problem = validate(d.value, i, props.calendars, props.source)
      if (problem) {
        step.value = i
        warn(problem)
        return
      }
    }
  }
  step.value = index
  nextTick(() => top.value?.focus())
}
function warn(msg) {
  warning.value = msg
  nextTick(() => error.value?.focus())
}
function cancel() {
  if (saving.value) return
  if (original === JSON.stringify(d.value)) discard()
  else modal.value.showModal()
}
async function submit() {
  if (saving.value) return
  if (step.value < steps.length - 1) return jump(step.value + 1)
  for (let i = 0; i < steps.length; i++) {
    const problem = validate(d.value, i, props.calendars, props.source)
    if (problem) {
      step.value = i
      warn(problem)
      return
    }
  }
  if (home.hasEmail === false) return warn(t('Voeg eerst een e-mailadres aan je account toe voor de bevestigingsmail.'))
  saving.value = true
  warning.value = ''
  try {
    const result = await save(props.source, serialize(d.value, props.source))
    emit('saved', result)
  } catch (e) {
    warn(failure(e, t('Opslaan is mislukt. Controleer je verbinding en probeer het opnieuw.')))
  } finally {
    saving.value = false
  }
}
</script>
<template>
  <div class="bk-edit">
    <div class="bk-heading">
      <div class="bk-inline">
        <button class="bk-icon bk-flat" :aria-label="t('Terug naar afspraaklinks')" :disabled="saving" @click="cancel">
          <ArrowLeft />
        </button>
        <h1 ref="top" tabindex="-1">{{ source ? t('Afspraaklink bewerken') : t('Nieuwe afspraaklink') }}</h1>
      </div>
      <button class="bk-flat" :disabled="saving" @click="cancel"><X />{{ t('Sluiten') }}</button>
    </div>
    <div class="bk-edit-layout">
      <form class="bk-card bk-editor" novalidate @submit.prevent="submit" @input="warning = ''">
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
            <span
              ><Check v-if="index < step" /><template v-else>{{ index + 1 }}</template></span
            >{{ label }}
          </button>
        </nav>
        <fieldset :disabled="saving" class="bk-fields">
          <template v-if="step === 0">
            <label class="bk-field"
              >{{ t('Naam van de afspraak') }}
              <input
                v-model="d.name"
                type="text"
                maxlength="128"
                :placeholder="t('Bijvoorbeeld Kennismaking')"
                required
              />
            </label>
            <label class="bk-field"
              >{{ t('Beschrijving voor de bezoeker') }}
              <textarea
                v-model="d.description"
                rows="3"
                :placeholder="t('Waar gaat de afspraak over? Wat kan de bezoeker voorbereiden?')"
              />
            </label>
            <div class="bk-field">
              <span>{{ t('Duur van de afspraak') }}</span>
              <div class="bk-tags">
                <div class="bk-options" role="group" :aria-label="t('Standaardduur')">
                  <button
                    v-for="n in [15, 30, 45, 60]"
                    :key="n"
                    type="button"
                    :aria-pressed="n === d.length"
                    @click="d.length = n"
                  >
                    {{ lengthText(n) }}
                  </button>
                </div>
                <label class="bk-inline"
                  ><input
                    v-model.number="d.length"
                    type="number"
                    min="1"
                    max="1439"
                    required
                    :aria-label="t('Duur in minuten')"
                  />{{ t('minuten') }}</label
                >
              </div>
            </div>
            <label class="bk-field"
              >{{ t('Locatie') }}
              <input
                v-model="d.location"
                type="text"
                :placeholder="t('Bijvoorbeeld op kantoor, telefonisch of online')"
              />
            </label>
            <label v-if="navigation.links.spreed || d.talk" class="bk-setting">
              <input v-model="d.talk" type="checkbox" />
              <span
                ><strong><Video />{{ t('Videogesprek via Talk') }}</strong
                ><small>{{ t('Maak voor elke bevestigde afspraak een eigen gespreksruimte.') }}</small>
                <small v-if="d.talk && d.location">{{
                  t('Bij bevestiging gebruikt Agenda de Talk-link als locatie.')
                }}</small>
              </span>
            </label>
          </template>
          <Schedule v-else-if="step === 1" :draft="d" />
          <template v-else>
            <h3><CalendarCheck />{{ t('Agenda') }}</h3>
            <label class="bk-field"
              >{{ t('Afspraken opslaan in') }}
              <select v-model="d.target" required>
                <option v-if="!writable.some((c) => c.uri === d.target)" value="">{{ t('Kies een agenda') }}</option>
                <option v-for="cal of writable" :key="cal.uri" :value="cal.uri">{{ cal.name }}</option>
              </select>
              <small>{{ t('Bezette tijden in deze agenda worden automatisch uitgesloten.') }}</small>
            </label>
            <div v-if="checks.length || missing.length" class="bk-field">
              <span>{{ t('Ook controleren op dubbele afspraken') }}</span>
              <div class="bk-tags">
                <label v-for="cal of checks" :key="cal.uri" class="bk-check">
                  <input v-model="d.check" type="checkbox" :value="cal.uri" />{{ cal.name }}
                </label>
                <label v-for="uri of missing" :key="uri" class="bk-check">
                  <input v-model="d.check" type="checkbox" :value="uri" />{{
                    t('{name} (niet beschikbaar)', { name: uri })
                  }}
                </label>
              </div>
            </div>
            <h3><Timer />{{ t('Boekingsregels') }}</h3>
            <div class="bk-form-row">
              <label class="bk-field"
                >{{ t('Tijd vóór een afspraak') }}
                <select v-model="d.before">
                  <option v-for="n of choices([0, 5, 10, 15, 20, 30, 45, 60], d.before)" :key="n" :value="n">
                    {{ n ? lengthText(n) : t('Geen buffer') }}
                  </option>
                </select>
              </label>
              <label class="bk-field"
                >{{ t('Tijd na een afspraak') }}
                <select v-model="d.after">
                  <option v-for="n of choices([0, 5, 10, 15, 20, 30, 45, 60], d.after)" :key="n" :value="n">
                    {{ n ? lengthText(n) : t('Geen buffer') }}
                  </option>
                </select>
              </label>
              <label class="bk-field"
                >{{ t('Minimaal van tevoren') }}
                <select v-model="d.lead">
                  <option
                    v-for="n of choices([0, 15, 30, 60, 120, 240, 480, 720, 1440, 2880], d.lead)"
                    :key="n"
                    :value="n"
                  >
                    {{ n ? lengthText(n) : t('Direct boeken') }}
                  </option>
                </select>
              </label>
              <label class="bk-field"
                >{{ t('Hoe ver vooruit?') }}
                <select v-model="d.horizon">
                  <option :value="null">{{ t('Tot einde beschikbaarheid') }}</option>
                  <option
                    v-for="count of choices([1, 3, 7, 14, 30, 60, 90, 180, 365], d.horizon)"
                    :key="count"
                    :value="count"
                  >
                    {{ n('{count} dag', '{count} dagen', count) }}
                  </option>
                </select>
              </label>
            </div>
            <small v-if="d.from && d.period !== 'weekly' && d.lead">{{
              t('Agenda telt de minimale aanmeldtermijn ook vanaf het begin van de eerste dag.')
            }}</small>
            <div class="bk-tags">
              <label class="bk-check"
                ><input
                  type="checkbox"
                  :checked="d.max !== null"
                  @change="d.max = $event.target.checked ? 4 : null"
                />{{ t('Maximum per dag') }}</label
              >
              <input
                v-if="d.max !== null"
                v-model.number="d.max"
                :aria-label="t('Maximaal aantal afspraken per dag')"
                type="number"
                min="1"
              />
            </div>
            <h3><LockKeyhole />{{ t('Toegang') }}</h3>
            <p>
              {{
                t(
                  'Iedereen met de link kan zonder account een tijd kiezen en bevestigt de boeking per e-mail. Bezoekers zien geen details van bezette afspraken.',
                )
              }}
            </p>
            <label class="bk-check"
              ><input v-model="d.listed" type="checkbox" />{{ t('Ook tonen op mijn openbare afsprakenpagina') }}</label
            >
          </template>
          <p v-if="warning" ref="error" class="bk-alert" role="alert" tabindex="-1"><CircleAlert />{{ warning }}</p>
        </fieldset>
        <div class="bk-footer">
          <button v-if="step > 0" type="button" :disabled="saving" @click="jump(step - 1)">
            <ArrowLeft />{{ t('Vorige') }}
          </button>
          <button v-else type="button" class="bk-flat" @click="cancel">{{ t('Annuleren') }}</button>
          <button v-if="step < 2" type="submit" class="bk-primary">{{ t('Volgende') }}<ArrowRight /></button>
          <button v-else class="bk-primary" type="submit" :disabled="saving">
            <Link2 />{{ saving ? t('Opslaan…') : source ? t('Wijzigingen opslaan') : t('Link maken') }}
          </button>
        </div>
      </form>
      <aside class="bk-card bk-aside" :aria-label="t('Samenvatting')">
        <RuleSummary :draft="d" :calendars="calendars" editing />
      </aside>
    </div>
    <dialog ref="modal" aria-labelledby="bk-discard-title" @cancel.prevent="resume">
      <h2 id="bk-discard-title">{{ newRequested ? t('Nieuwe afspraaklink') : t('Wijzigingen weggooien?') }}</h2>
      <p>{{ t('Je wijzigingen zijn nog niet opgeslagen.') }}</p>
      <div class="bk-actions">
        <button @click="resume">{{ t('Verder bewerken') }}</button>
        <button class="bk-delete" @click="discard">{{ t('Weggooien') }}</button>
      </div>
    </dialog>
  </div>
</template>
