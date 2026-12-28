<script setup>
import { t, n } from '../../shared/i18n.js'
import { computed, ref } from 'vue'
import { Goal, Plus, Play, Flag, Pencil, Trash2, ChevronDown, ChevronRight, Columns3, CalendarDays } from '@lucide/vue'
import { usePlan, fmtPoints, sum, isDone, percent } from '../model.js'
import { day, daysBetween, time } from '../../shared/dates.js'
import { useBatches, vAutoLoad } from '../board/batches.js'
import CardRow from '../cards/CardRow.vue'
import Mark from '../components/CardMark.vue'
const p = usePlan()
const batch = useBatches(p)
const labels = { planned: t('Gepland'), active: t('Actief'), closed: t('Afgerond') }
const expanded = ref(new Set(p.activeSprint ? [p.activeSprint.id] : []))
const groups = computed(() => {
  const order = { active: 0, planned: 1, closed: 2 }
  const bySprint = new Map(p.board.sprints.map((s) => [s.id, []]))
  for (const c of p.cards) bySprint.get(c.sprint)?.push(c)
  return p.board.sprints
    .map((s) => {
      const assigned = bySprint.get(s.id)
      const done = assigned.filter(isDone)
      const totals = s.report || {
        total: assigned.length,
        done: done.length,
        points: sum(assigned),
        donePoints: sum(done),
        cards: assigned,
      }
      return {
        ...s,
        totals,
        cards: totals.cards,
        progress: percent(totals.done, totals.total),
        days: s.end ? daysBetween(p.today, s.end) : null,
      }
    })
    .sort(
      (a, b) =>
        order[a.status] - order[b.status] ||
        (a.status === 'closed' ? b.closed - a.closed : a.start.localeCompare(b.start)),
    )
})
function toggle(id) {
  if (expanded.value.has(id)) expanded.value.delete(id)
  else expanded.value.add(id)
}
function remove(s) {
  p.confirm(
    t('Sprint verwijderen?'),
    t('Alle kaarten uit ‘{name}’ gaan terug naar de backlog.', { name: s.title }),
    t('Verwijderen'),
    () => p.change('sprint.delete', { id: s.id }, t('Sprint verwijderd')),
  )
}
async function start(s) {
  if (await p.change('sprint.start', { id: s.id }, t('Sprint gestart'))) expanded.value.add(s.id)
}
function board(id) {
  p.clear()
  p.filters.sprint = id
  p.go('bord')
}
</script>
<template>
  <div class="pl-scroll">
    <div class="pl-sprints">
      <div class="pl-section-heading">
        <h2>{{ t('Sprints') }}</h2>
        <button type="button" class="pl-primary" v-if="p.edit" @click="p.open('sprint')">
          <Plus />{{ t('Sprint maken') }}
        </button>
      </div>
      <section v-if="!groups.length" class="pl-welcome">
        <Goal />
        <h3>{{ t('Plan je eerste sprint') }}</h3>
        <p>
          {{
            t('Leg het doel en de periode vast. Voeg daarna kaarten toe of sleep ze vanuit de backlog naar de sprint.')
          }}
        </p>
      </section>
      <section v-for="s in groups" :key="s.id" class="pl-group pl-sprint" :class="'pl-sprint-' + s.status">
        <div class="pl-sprint-head">
          <div class="pl-line">
            <h3>{{ s.title }}</h3>
            <span class="pl-chip">{{ labels[s.status] }}</span>
            <div class="pl-flex"></div>
            <button
              type="button"
              v-if="s.status !== 'closed'"
              class="pl-alt"
              :aria-label="t('Bord') + ' · ' + s.title"
              @click="board(s.id)"
            >
              <Columns3 />{{ t('Bord') }}
            </button>
            <template v-if="p.edit && s.status !== 'closed'">
              <button
                type="button"
                v-if="s.status === 'active'"
                class="pl-primary"
                :aria-label="t('Sprint afronden') + ' · ' + s.title"
                @click="p.open('close-sprint', { sprint: s })"
              >
                <Flag />{{ t('Sprint afronden') }}
              </button>
              <button
                type="button"
                v-else
                class="pl-primary"
                :aria-label="t('Sprint starten') + ' · ' + s.title"
                :disabled="!!p.activeSprint || p.busy"
                :title="p.activeSprint ? t('Rond de actieve sprint eerst af') : ''"
                @click="start(s)"
              >
                <Play />{{ t('Sprint starten') }}
              </button>
              <button
                type="button"
                class="pl-icon"
                :aria-label="t('{name} bewerken', { name: s.title })"
                :title="t('Sprint bewerken')"
                @click="p.open('sprint', { sprint: s })"
              >
                <Pencil />
              </button>
              <button
                type="button"
                v-if="s.status === 'planned'"
                class="pl-icon"
                :aria-label="t('{name} verwijderen', { name: s.title })"
                :title="t('Sprint verwijderen')"
                @click="remove(s)"
              >
                <Trash2 />
              </button>
            </template>
          </div>
          <div class="pl-row pl-muted">
            <CalendarDays :size="16" />{{ day(s.start) }} – {{ day(s.end) }}
            <span v-if="s.status === 'active' && s.days !== null" :class="{ 'pl-late': s.days < 0 }"
              >·
              {{
                s.days < 0
                  ? t('Einddatum verstreken')
                  : s.days === 0
                    ? t('Laatste dag')
                    : n('Nog {count} dag', 'Nog {count} dagen', s.days)
              }}</span
            >
            <span v-if="s.closed">· {{ t('Afgerond op {date}', { date: time(s.closed) }) }}</span>
          </div>
          <p v-if="s.goal" class="pl-goal">{{ s.goal }}</p>
          <div class="pl-progress-head">
            <strong>{{ s.progress }}%</strong>
            <div class="pl-meter"><span :style="{ width: s.progress + '%' }"></span></div>
            <span>{{
              n('{done} van {count} kaart', '{done} van {count} kaarten', s.totals.total, { done: s.totals.done })
            }}</span>
            <span>{{
              n('{done} van {count} punt', '{done} van {count} punten', s.totals.points, {
                done: fmtPoints(s.totals.donePoints),
              })
            }}</span>
          </div>
          <div class="pl-line">
            <button
              type="button"
              class="pl-link"
              :aria-expanded="expanded.has(s.id)"
              :aria-label="(s.report ? t('Sprintresultaat') : t('Kaarten')) + ' · ' + s.title"
              @click="toggle(s.id)"
            >
              <ChevronDown v-if="expanded.has(s.id)" /><ChevronRight v-else />{{
                s.report ? t('Sprintresultaat') : t('Kaarten')
              }}
            </button>
            <span class="pl-flex" />
            <button
              v-if="p.edit && !s.report"
              type="button"
              class="pl-link"
              :aria-label="t('Kaart toevoegen') + ' · ' + s.title"
              @click="p.addCard({ sprint: s.id, backlog: false })"
            >
              <Plus />{{ t('Kaart toevoegen') }}
            </button>
          </div>
        </div>
        <div class="pl-group-list" v-if="expanded.has(s.id)">
          <p v-if="!s.totals.cards.length" class="pl-group-empty">{{ t('Geen kaarten in deze sprint.') }}</p>
          <template v-if="s.report">
            <button
              v-for="c in batch.items(s)"
              :key="c.id"
              type="button"
              class="pl-snapshot"
              :disabled="!p.cardById(c.id)"
              @click="p.openCard(c.id)"
            >
              <Mark :state="c.done ? 'done' : 'todo'" /><span>{{ c.title }}</span
              ><span class="pl-flex"></span>
              <span class="pl-muted">{{ c.done ? t('Afgerond') : t('Doorgeschoven') }}</span>
              <span class="pl-points">{{ c.points === null ? '–' : fmtPoints(c.points) }}</span>
            </button>
          </template>
          <template v-else><CardRow v-for="c in batch.items(s)" :key="c.id" :card="c" /></template>
          <button
            v-if="batch.next(s)"
            type="button"
            class="pl-link pl-more-rows"
            v-auto-load="() => batch.more(s)"
            @click="batch.more(s)"
          >
            {{ t('Meer kaarten ({count})', { count: batch.remaining(s) }) }}
          </button>
        </div>
      </section>
    </div>
  </div>
</template>
