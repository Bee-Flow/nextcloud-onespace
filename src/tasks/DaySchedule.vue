<script setup>
import { computed, ref, watch } from 'vue'
import { ArrowUpRight, ChevronDown, ChevronUp, ListPlus } from '@lucide/vue'
import { generateUrl } from '@nextcloud/router'
import { t, locale } from '../shared/i18n.js'
import { dateISO, day } from '../shared/dates.js'
import { navigation } from '../shared/nextcloud.js'
import { timeline } from './agenda.js'

const props = defineProps({
  items: Array,
  limit: Number,
  date: String,
  now: Date,
  failed: Boolean,
  loading: Boolean,
  canCreate: Boolean,
})
defineEmits(['retry', 'follow'])
const time = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' })
const dayUrl = computed(() =>
  navigation.links.onespace_calendar
    ? navigation.links.onespace_calendar + '#/agenda/dag/' + props.date
    : generateUrl('/apps/calendar/timeGridDay/{date}', { date: props.date }),
)
const expanded = ref(false)
const earlier = ref(false)
const events = computed(() => timeline(props.items, props.now.getTime()))
const rows = computed(() => {
  const { elapsed, pending } = events.value
  return [...(earlier.value ? elapsed : []), ...(expanded.value ? pending : pending.slice(0, props.limit))]
})
const live = (item) => !item.allDay && item.start <= props.now && item.end > props.now
const starts = (item) => {
  if (item.allDay) return t('Hele dag')
  const date = dateISO(new Date(item.start))
  if (date !== props.date) return day(date)
  return time.format(item.start)
}
const ends = (item) => {
  if (item.allDay || item.start === item.end) return ''
  const date = dateISO(new Date(item.end))
  return date === props.date ? time.format(item.end) : day(date)
}
watch(
  () => props.date,
  () => {
    expanded.value = false
    earlier.value = false
  },
)
</script>
<template>
  <section class="wp-day-schedule" :aria-label="t('Agenda')" :aria-busy="loading">
    <div class="wp-day-label">
      <a :href="dayUrl" target="_blank" rel="noopener noreferrer" :title="t('Deze dag openen in Agenda')"
        >{{ t('Agenda') }}<ArrowUpRight :size="16"
      /></a>
      <button v-if="events.elapsed.length" class="wp-day-earlier" :aria-expanded="earlier" @click="earlier = !earlier">
        {{ t('Eerder ({count})', { count: events.elapsed.length }) }}
        <component :is="earlier ? ChevronUp : ChevronDown" :size="15" />
      </button>
    </div>
    <p v-if="loading" class="wp-day-info" role="status">{{ t('Agenda laden…') }}</p>
    <p v-else-if="failed" class="wp-day-info" role="status">
      {{ t('Niet alle afspraken konden worden geladen.') }}
      <button @click="$emit('retry')">{{ t('Opnieuw proberen') }}</button>
    </p>
    <p v-else-if="!rows.length" class="wp-day-info">
      {{ events.elapsed.length ? t('Geen afspraken meer vandaag.') : t('Geen afspraken op deze dag.') }}
    </p>
    <ul v-if="rows.length">
      <li
        v-for="event in rows"
        :key="event.link + event.start"
        class="wp-appointment"
        :class="{ 'wp-now': live(event) }"
      >
        <a
          class="wp-meeting"
          :href="event.link"
          target="_blank"
          rel="noopener noreferrer"
          :style="{ '--wp-event': event.color }"
          :title="[event.title, event.place, event.source].filter(Boolean).join(' · ')"
        >
          <span class="wp-hours"
            ><strong>{{ starts(event) }}</strong
            ><small v-if="ends(event)">{{ ends(event) }}</small></span
          >
          <span class="wp-day-copy">
            <strong dir="auto">{{ event.title || t('Zonder titel') }}</strong>
            <small
              ><b v-if="live(event)">{{ t('Nu') }} </b>{{ event.place || event.source }}</small
            >
          </span>
        </a>
        <button
          class="wp-day-follow"
          :disabled="!canCreate"
          :aria-label="t('Maak een taak voor {title}', { title: event.title || t('Zonder titel') })"
          :title="t('Opvolgtaak maken')"
          @click="
            $emit('follow', event.title ? t('Terugkomen op {title}', { title: event.title }) : t('Afspraak opvolgen'))
          "
        >
          <ListPlus :size="18" />
        </button>
      </li>
    </ul>
    <button
      v-if="events.pending.length > limit"
      class="wp-day-more"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
    >
      {{ expanded ? t('Minder tonen') : t('Alle afspraken ({count})', { count: events.pending.length }) }}
      <component :is="expanded ? ChevronUp : ChevronDown" :size="16" />
    </button>
  </section>
</template>
