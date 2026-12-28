<script setup>
import { t, n } from '../../shared/i18n.js'
import { computed, nextTick, ref, watch } from 'vue'
import { useBatches, vAutoLoad } from '../board/batches.js'
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { usePlan, isDone, types } from '../model.js'
import { day, addDays, daysBetween, firstDayOfWeek } from '../../shared/dates.js'
import TimelineDates from './TimelineDates.vue'
import Mark from '../components/CardMark.vue'
import CardRow from '../cards/CardRow.vue'
const p = usePlan()
const dateStrip = ref(null)
const start = ref(firstDayOfWeek(p.today)),
  weeks = ref(4)
const dates = computed(() => Array.from({ length: weeks.value * 7 }, (_, i) => addDays(start.value, i)))
const todayColumn = computed(() => dates.value.indexOf(p.today) + 1)
const end = computed(() => dates.value.at(-1))
const range = (c) => [c.start || c.due, c.due || c.start]
const batch = useBatches(p)
watch([start, weeks], batch.reset)
const rows = computed(() =>
  p.visible
    .filter((c) => c.start || c.due)
    .filter((c) => {
      const [a, b] = range(c)
      return a <= end.value && b >= start.value
    })
    .sort((a, b) => range(a)[0].localeCompare(range(b)[0])),
)
const missing = computed(() => p.visible.filter((c) => !c.start && !c.due))
const dated = computed(() => ({ id: 'dated', cards: rows.value }))
const undated = computed(() => ({ id: 'undated', cards: missing.value }))
function placement(c) {
  const [a, b] = range(c)
  const left = Math.max(0, daysBetween(start.value, a))
  const right = Math.min(dates.value.length, daysBetween(start.value, b) + 1)
  return { gridColumn: left + 1 + ' / ' + (right + 1), '--pl-color': isDone(c) ? '#147852' : types[c.type].color }
}
function select(date) {
  const target = date || p.today
  start.value = firstDayOfWeek(target)
  nextTick(() => dateStrip.value?.reveal(target))
}
function caption(c) {
  const [a, b] = range(c)
  return p.key(c) + ' · ' + c.title + ' · ' + day(a, true) + (b === a ? '' : ' – ' + day(b, true))
}
</script>
<template>
  <div class="pl-scroll">
    <div class="pl-backlog pl-time">
      <div class="pl-section-heading">
        <h2>{{ day(start) }} – {{ day(end) }}</h2>
        <div class="pl-row">
          <select v-model.number="weeks" :aria-label="t('Periode')">
            <option v-for="week in [1, 2, 4, 8]" :key="week" :value="week">
              {{ n('{count} week', '{count} weken', week) }}
            </option>
          </select>
          <input type="date" :value="start" :aria-label="t('Ga naar datum')" @change="select($event.target.value)" />
          <button type="button" class="pl-alt" @click="select(p.today)">{{ t('Vandaag') }}</button>
          <button
            type="button"
            class="pl-alt"
            :aria-label="t('Vorige periode')"
            @click="select(addDays(start, -7 * weeks))"
          >
            <ChevronLeft />
          </button>
          <button
            type="button"
            class="pl-alt"
            :aria-label="t('Volgende periode')"
            @click="select(addDays(start, 7 * weeks))"
          >
            <ChevronRight />
          </button>
        </div>
      </div>
      <div class="pl-timeline" :tabindex="p.edit ? -1 : undefined" :style="{ '--pl-days': dates.length }">
        <div class="pl-chart">
          <div class="pl-chart-col pl-time-caption">{{ t('Kaart') }}</div>
          <TimelineDates ref="dateStrip" :dates="dates" />
        </div>
        <div class="pl-chart" v-for="c in batch.items(dated)" :key="c.id">
          <button type="button" class="pl-chart-col" :title="caption(c)" @click="p.openCard(c.id)">
            <Mark :type="c.type" /><span class="pl-truncate">{{ c.title }}</span>
          </button>
          <div class="pl-chart-grid">
            <i v-if="todayColumn" aria-hidden="true" class="pl-today" :style="{ gridColumn: todayColumn }"></i>
            <button
              type="button"
              class="pl-time-bar"
              :aria-label="caption(c)"
              :title="caption(c)"
              :style="placement(c)"
              @click="p.openCard(c.id)"
            >
              <span class="pl-truncate">{{ p.key(c) }}</span>
            </button>
          </div>
        </div>
        <p class="pl-group-empty" v-if="!rows.length">{{ t('Geen kaarten in deze periode.') }}</p>
      </div>
      <button
        v-if="batch.next(dated)"
        type="button"
        class="pl-link pl-more-rows"
        v-auto-load="() => batch.more(dated)"
        @click="batch.more(dated)"
      >
        {{ t('Meer kaarten ({count})', { count: batch.remaining(dated) }) }}
      </button>
      <section v-if="missing.length" class="pl-group">
        <h3 class="pl-group-head">
          {{ t('Nog zonder datum') }} <span class="pl-count">{{ missing.length }}</span>
        </h3>
        <div class="pl-group-list">
          <CardRow v-for="c in batch.items(undated)" :key="c.id" :card="c" />
          <button
            v-if="batch.next(undated)"
            type="button"
            class="pl-link pl-more-rows"
            v-auto-load="() => batch.more(undated)"
            @click="batch.more(undated)"
          >
            {{ t('Meer kaarten ({count})', { count: batch.remaining(undated) }) }}
          </button>
        </div>
      </section>
    </div>
  </div>
</template>
