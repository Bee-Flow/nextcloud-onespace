<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { t, n } from '../shared/i18n.js'
import { computed } from 'vue'
import { CalendarCheck, CalendarRange, Clock3, Globe2, LockKeyhole, MapPin, Timer, Video } from '@lucide/vue'
import { scheduleLines } from './availability.js'
import { asDate, dateText, lengthText, zoneName } from './dates.js'

const props = defineProps({ draft: { type: Object, required: true }, calendars: Array, editing: Boolean })
const lines = computed(() => scheduleLines(props.draft))
const period = computed(() => {
  const d = props.draft
  if (d.period === 'weekly') return t('Elke week')
  const first = dateText(asDate(d.from, d.zone))
  const last = dateText(asDate(d.until, d.zone))
  if (d.period === 'single') return first
  if (!d.from) return t('T/m {date}', { date: last })
  return d.until ? t('{start} t/m {end}', { start: first, end: last }) : t('Vanaf {date}', { date: first })
})
</script>
<template>
  <div class="bk-summary">
    <h3 v-if="editing">{{ draft.name || t('Nieuwe afspraak') }}</h3>
    <div v-if="editing" class="bk-tags">
      <span class="bk-meta"><Clock3 />{{ lengthText(draft.length || 0) }}</span>
      <span v-if="draft.talk" class="bk-meta"><Video />Talk</span>
      <span v-if="draft.location" class="bk-meta"><MapPin />{{ draft.location }}</span>
    </div>
    <div class="bk-rule">
      <p><CalendarRange />{{ period }}</p>
      <dl>
        <template v-for="line of lines" :key="line.start">
          <dt>{{ line.label }}</dt>
          <dd>{{ line.times }}</dd>
        </template>
      </dl>
      <span v-if="!lines.length">{{ t('Geen tijden ingesteld') }}</span>
      <span v-if="editing">{{ zoneName(draft.zone) }}</span>
    </div>
    <div class="bk-rule">
      <p><Timer />{{ t('Boekingsregels') }}</p>
      <span>{{ t('Elke {interval} een starttijd', { interval: lengthText(draft.increment) }) }}</span>
      <span v-if="draft.lead">{{ t('Minimaal {duration} van tevoren', { duration: lengthText(draft.lead) }) }}</span>
      <span v-if="draft.before || draft.after">{{
        t('Buffer van {before} min. voor en {after} min. na', { before: draft.before || 0, after: draft.after || 0 })
      }}</span>
      <span v-if="draft.max">{{ t('Maximaal {count} per dag', { count: draft.max }) }}</span>
      <span v-if="draft.horizon">{{ n('{count} dag vooruit', '{count} dagen vooruit', draft.horizon) }}</span>
    </div>
    <div class="bk-rule">
      <p><CalendarCheck />{{ calendars?.find((c) => c.uri === draft.target)?.name || t('Kies een agenda') }}</p>
      <span v-if="draft.check.length">{{
        n('Controle van 1 extra agenda', 'Controle van {count} extra agenda’s', draft.check.length)
      }}</span>
      <p v-if="draft.listed"><Globe2 />{{ t('Ook op je openbare pagina') }}</p>
      <p v-else><LockKeyhole />{{ t('Alleen via de link') }}</p>
    </div>
  </div>
</template>
