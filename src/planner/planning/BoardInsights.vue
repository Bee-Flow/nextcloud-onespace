<script setup>
import { t, n } from '../../shared/i18n.js'
import { computed, ref } from 'vue'
import { ChevronRight, Goal, UsersRound, Layers, Gauge, CalendarClock, Network, ArrowRight } from '@lucide/vue'
import { usePlan, fmtPoints, isDone, sum, percent, priorities } from '../model.js'
import Deadline from '../components/CardDeadline.vue'
import { addDays } from '../../shared/dates.js'
import Avatar from '../components/UserAvatar.vue'
import Mark from '../components/CardMark.vue'
const p = usePlan()
const sprint = ref('')
const cards = computed(() => p.cards.filter((c) => !sprint.value || c.sprint === sprint.value))
const open = computed(() => cards.value.filter((c) => !isDone(c)))
const done = computed(() => cards.value.filter(isDone))
const ratio = computed(() => percent(done.value.length, cards.value.length))
const counts = computed(() => [
  { title: t('Openstaand'), n: open.value.length, filter: { status: 'open' } },
  { title: t('Te laat'), n: open.value.filter((c) => c.due && c.due < p.today).length, filter: { due: 'late' } },
  { title: t('Geblokkeerd'), n: cards.value.filter(p.blocked).length, filter: { status: 'blocked' } },
  { title: t('Afgerond'), n: done.value.length, filter: { status: 'done' } },
])
const deadlines = computed(() => {
  const end = addDays(p.today, 7)
  return open.value.filter((c) => c.due && c.due <= end).sort((a, b) => a.due.localeCompare(b.due))
})
const blockers = computed(() => {
  const impact = new Map()
  for (const card of open.value) {
    for (const dependency of p.blockers(card)) {
      if (!impact.has(dependency.id)) impact.set(dependency.id, { card: dependency, count: 0 })
      impact.get(dependency.id).count++
    }
  }
  return [...impact.values()].sort((a, b) => b.count - a.count)
})
const load = computed(() =>
  [...p.board.people, { name: t('Niet toegewezen'), id: '-' }]
    .map((person) => {
      const assigned = open.value.filter((c) =>
        person.id === '-' ? !c.assignees.length : c.assignees.includes(person.id),
      )
      return { ...person, n: assigned.length, points: sum(assigned) }
    })
    .sort((a, b) => b.points - a.points || b.n - a.n),
)
const maxLoad = computed(() => Math.max(...load.value.map((o) => o.n), 1))
const epics = computed(() => {
  const byParent = new Map()
  p.cards.forEach((c) => {
    if (!byParent.has(c.parent)) byParent.set(c.parent, [])
    byParent.get(c.parent).push(c)
  })
  const descend = (c) => (byParent.get(c.id) || []).flatMap((child) => [child, ...descend(child)])
  return p.cards
    .filter((c) => c.type === 'epic')
    .map((c) => {
      const tasks = descend(c).filter((task) => !sprint.value || task.sprint === sprint.value)
      return { id: c.id, title: c.title, n: tasks.length, done: tasks.filter(isDone).length }
    })
    .filter((c) => !sprint.value || c.n)
})
const closed = computed(() =>
  p.board.sprints
    .filter((s) => s.report)
    .sort((a, b) => b.closed - a.closed)
    .slice(0, 8),
)
const velocity = computed(() =>
  closed.value.length ? sum(closed.value.map((s) => ({ points: s.report.donePoints }))) / closed.value.length : 0,
)
function drill(filter) {
  p.clear()
  p.deadlineList = filter.sort === 'due'
  Object.assign(p.filters, { sprint: sprint.value, ...filter })
  p.go('lijst')
}
</script>
<template>
  <div class="pl-scroll">
    <div class="pl-sprints">
      <div class="pl-section-heading">
        <h2>{{ t('Inzichten') }}</h2>
        <select v-model="sprint" :aria-label="t('Voortgang bekijken')">
          <option value="">{{ t('Hele bord') }}</option>
          <option v-for="s in p.openSprints" :key="s.id" :value="s.id">{{ s.title }}</option>
        </select>
      </div>
      <div class="pl-insights">
        <div class="pl-overview">
          <div class="pl-ring" :style="{ '--pl-done': ratio + '%' }">
            <strong>{{ ratio }}%</strong><span>{{ t('klaar') }}</span>
          </div>
          <div class="pl-metric">
            <h3>{{ n('{count} kaart', '{count} kaarten', cards.length) }}</h3>
            <p class="pl-muted">
              {{
                n('{done} van {count} punt af', '{done} van {count} punten af', sum(cards), {
                  done: fmtPoints(sum(done)),
                })
              }}
            </p>
          </div>
          <button type="button" class="pl-metric" v-for="item in counts" :key="item.title" @click="drill(item.filter)">
            <strong>{{ item.n }}</strong><span>{{ item.title }} <ChevronRight /></span>
          </button>
        </div>
        <section class="pl-attention">
          <h3><CalendarClock />{{ t('Deadlines') }}</h3>
          <p class="pl-muted">{{ t('Te laat of binnen zeven dagen af te ronden') }}</p>
          <button
            type="button"
            class="pl-attention-row"
            v-for="card in deadlines.slice(0, 5)"
            :key="card.id"
            @click="p.openCard(card.id)"
          >
            <Mark :type="card.type" /><span class="pl-truncate">{{ card.title }}</span
            ><Deadline :card="card" />
          </button>
          <p class="pl-muted" v-if="!deadlines.length">
            {{ t('Geen open kaarten met een naderende of verstreken deadline.') }}
          </p>
          <button v-else class="pl-link" @click="drill({ status: 'open', sort: 'due' })">
            {{ t('Alle open kaarten op deadline') }}<ArrowRight />
          </button>
        </section>
        <section class="pl-attention">
          <h3><Network />{{ t('Blokkades oplossen') }}</h3>
          <p class="pl-muted">{{ t('Deze kaarten houden ander werk tegen.') }}</p>
          <button
            type="button"
            class="pl-attention-row"
            v-for="{ card, count } in blockers.slice(0, 5)"
            :key="card.id"
            @click="p.openCard(card.id)"
          >
            <Mark :type="card.type" /><span class="pl-truncate">{{ card.title }}</span>
            <span class="pl-chip pl-blocked">{{
              n('Blokkeert {count} kaart', 'Blokkeert {count} kaarten', count)
            }}</span>
          </button>
          <p class="pl-muted" v-if="!blockers.length">{{ t('Geen open kaarten wachten op ander werk.') }}</p>
          <button v-else class="pl-link" @click="drill({ status: 'blocked' })">
            {{ t('Geblokkeerde kaarten bekijken') }}<ArrowRight />
          </button>
        </section>
        <section>
          <h3><UsersRound />{{ t('Werkverdeling') }}</h3>
          <p class="pl-muted">{{ t('Open kaarten en punten per teamlid') }}</p>
          <button
            type="button"
            v-for="item in load"
            :key="item.id"
            class="pl-chart-row"
            @click="drill({ assignee: item.id, status: 'open' })"
          >
            <span><Avatar v-if="item.id !== '-'" :uid="item.id" />{{ item.name }}</span>
            <span class="pl-meter"><span :style="{ width: percent(item.n, maxLoad) + '%' }"></span></span>
            <span>{{ item.n }} · {{ t('{points} pt', { points: fmtPoints(item.points) }) }}</span>
          </button>
        </section>
        <section>
          <h3><Gauge />{{ t('Prioriteit') }}</h3>
          <p class="pl-muted">{{ t('Openstaande kaarten') }}</p>
          <button
            type="button"
            v-for="(cfg, key) in priorities"
            :key="key"
            class="pl-chart-row"
            @click="drill({ priority: key, status: 'open' })"
          >
            <Mark :priority="key" text />
            <span class="pl-meter"
              ><span
                :style="{
                  width: percent(open.filter((c) => c.priority === key).length, open.length) + '%',
                  background: cfg.color,
                }"
              ></span
            ></span>
            <span>{{ open.filter((c) => c.priority === key).length }}</span>
          </button>
        </section>
        <section>
          <h3><Layers />{{ t('Epics') }}</h3>
          <p class="pl-muted">{{ t('Afgeronde onderliggende kaarten') }}</p>
          <button type="button" v-for="e in epics" :key="e.id" class="pl-chart-row" @click="drill({ parent: e.id })">
            <span>{{ e.title }}</span><span class="pl-meter"
              ><span :style="{ width: percent(e.done, e.n) + '%' }"></span></span
            ><span>{{ e.done }} / {{ e.n }}</span>
          </button>
          <p v-if="!epics.length" class="pl-muted">{{ t('Geen epics in deze selectie.') }}</p>
        </section>
        <section>
          <h3><Goal />{{ t('Snelheid per sprint') }}</h3>
          <p class="pl-muted" v-if="closed.length">
            {{
              n(
                'Gemiddeld {count} punt per afgesloten sprint',
                'Gemiddeld {count} punten per afgesloten sprint',
                Number(velocity.toFixed(2)),
              )
            }}
          </p>
          <p v-else class="pl-muted">{{ t('Rond een sprint af om de resultaten te vergelijken.') }}</p>
          <button type="button" v-for="s in closed" :key="s.id" class="pl-chart-row" @click="p.go('sprints')">
            <span>{{ s.title }}</span><span class="pl-meter"
              ><span :style="{ width: percent(s.report.donePoints, s.report.points) + '%' }"></span
            ></span>
            <span>{{
              t('{done} / {total} pt', { done: fmtPoints(s.report.donePoints), total: fmtPoints(s.report.points) })
            }}</span>
          </button>
        </section>
      </div>
    </div>
  </div>
</template>
