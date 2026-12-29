<script setup>
import { t, n } from '../../shared/i18n.js'
import { computed, nextTick, ref, watch } from 'vue'
import {
  Link2,
  Play,
  RotateCcw,
  Flag,
  Check,
  GalleryHorizontalEnd,
  UsersRound,
  X,
  Search,
  ArrowRight,
  ChevronRight,
} from '@lucide/vue'
import { usePlan, fmtPoints } from '../model.js'
import { pokerTotals } from './poker.js'
import { vAutoLoad } from '../board/batches.js'
import { usePokerQueue } from './usePokerQueue.js'
import Mark from '../components/CardMark.vue'
import Markdown from '../components/MarkdownText.vue'
import PokerTable from './PokerTable.vue'
import PokerVoteDeck from './PokerVoteDeck.vue'

const props = defineProps({ path: String })
const p = usePlan()
const state = computed(() => p.board.poker)
const voting = computed(() => state.value?.status === 'voting')
const playing = computed(() => voting.value || state.value?.status === 'revealed')
const moderator = computed(() => p.edit && (p.manage || state.value?.host === p.uid))
const deck = ref('fibonacci')
const poker = ref()
const hand = ref()
const agreedPoints = ref()
const savedEstimate = ref()
const totals = computed(() => pokerTotals(state.value?.votes))
const points = ref('')
const requested = computed(() => props.path.split('/')[2])
const { search, selected, all, batch, queue, candidates } = usePokerQueue(p, requested, playing, state)
const card = computed(() => p.cardById(playing.value ? state.value.card : selected.value))
watch(
  () => [state.value?.id, state.value?.status].join('/'),
  () => {
    if (state.value?.status !== 'revealed') {
      points.value = ''
      return
    }
    points.value = totals.value?.same ? totals.value.low : ''
  },
  { immediate: true },
)
function act(action, patch = {}, message) {
  return p.change('poker.' + action, { roundId: state.value.id, ...patch }, message)
}
async function withFocus(action, destination) {
  const active = document.activeElement
  const startedHere = poker.value?.contains(active)
  const result = await action()
  if (startedHere) {
    await nextTick()
    if (p.active && document.hasFocus() && document.activeElement === document.body) {
      const target = result && destination?.()
      const fallback = active.isConnected ? active : null
      const focus = target || fallback
      focus?.focus()
    }
  }
  return result
}

function start() {
  if (!card.value || playing.value || !p.edit) return
  return withFocus(
    async () => {
      const result = await p.change('poker.start', { card: card.value.id })
      if (result) {
        if (requested.value) p.go('poker', '', true)
        search.value = ''
      }
      return result
    },
    () => hand.value,
  )
}
function vote(value) {
  return withFocus(() => act('vote', { value }))
}
function reveal() {
  return withFocus(
    () => act('reveal'),
    () => agreedPoints.value,
  )
}
function stop() {
  const roundId = state.value.id
  p.confirm(
    t('Ronde stoppen?'),
    t('De stemmen verdwijnen. Het aantal story points op de kaart blijft gelijk.'),
    t('Stoppen'),
    () => p.change('poker.cancel', { roundId }, t('Ronde gestopt')),
  )
}
function restart() {
  const roundId = state.value.id
  p.confirm(
    t('Opnieuw stemmen?'),
    t('Je start voor deze kaart een nieuwe stemronde. Alle eerdere stemmen vervallen.'),
    t('Opnieuw stemmen'),
    () => p.change('poker.restart', { roundId }),
    false,
  )
}
function finish() {
  if (points.value === '' || points.value < 0 || points.value > 10000) return
  return withFocus(
    () => act('finish', { points: points.value }, t('Story points opgeslagen')),
    () => savedEstimate.value,
  )
}
</script>
<template>
  <div class="pl-scroll">
    <div ref="poker" class="pl-poker">
      <div class="pl-section-heading">
        <h2><GalleryHorizontalEnd />{{ t('Planning Poker') }}</h2>
        <div class="pl-row">
          <button type="button" class="pl-alt" @click="p.copy(p.link('poker'))">
            <Link2 />{{ t('Link naar de tafel') }}
          </button>
          <button type="button" class="pl-alt" @click="p.open('settings', { tab: 'team' })">
            <UsersRound />{{ t('Team') }}
          </button>
        </div>
      </div>
      <template v-if="playing">
        <div class="pl-table">
          <div class="pl-topic">
            <div class="pl-line">
              <span class="pl-round">{{ t('Ronde {round}', { round: state.round }) }}</span>
              <span class="pl-muted">{{ t('{name} leidt de ronde', { name: p.nameOf(state.host) }) }}</span>
              <span class="pl-flex"></span>
              <button
                v-if="moderator"
                type="button"
                class="pl-icon"
                :title="t('Ronde stoppen')"
                :aria-label="t('Ronde stoppen')"
                @click="stop"
              >
                <X />
              </button>
            </div>
            <button type="button" class="pl-subject" v-if="card" @click="p.openCard(card.id)">
              <Mark :type="card.type" text /><span>{{ p.key(card) }}</span
              ><strong>{{ card.title }}</strong
              ><ChevronRight />
            </button>
            <details v-if="card?.description">
              <summary>{{ t('Beschrijving lezen') }}</summary>
              <Markdown :text="card.description" />
            </details>
          </div>

          <PokerTable :round="state" :voting="voting" :moderator="moderator" :totals="totals" @reveal="reveal" />
        </div>
        <PokerVoteDeck
          v-if="voting && p.edit"
          ref="hand"
          v-model="deck"
          :mine="state.mine"
          :busy="p.busy"
          @vote="vote"
        />
        <section v-else-if="!voting && moderator" class="pl-hand">
          <h3>{{ t('Hoeveel punten spreken jullie af?') }}</h3>
          <div class="pl-row" v-if="totals">
            <button
              type="button"
              class="pl-alt"
              v-for="item in totals.distribution"
              :key="item.n"
              :aria-pressed="points === item.n"
              @click="points = item.n"
            >
              {{ n('{count} punt', '{count} punten', item.n) }} <span class="pl-count">{{ item.count }}×</span>
            </button>
          </div>
          <form class="pl-row" @submit.prevent="finish">
            <input
              ref="agreedPoints"
              v-model.number="points"
              required
              type="number"
              step="any"
              min="0"
              max="10000"
              :placeholder="t('Punten')"
              :aria-label="t('Afgesproken story points')"
            />
            <button type="submit" class="pl-primary" :disabled="p.busy || points === ''">
              <Flag />{{ t('Op kaart zetten') }}
            </button>
            <button type="button" class="pl-alt" @click="restart" :disabled="p.busy">
              <RotateCcw />{{ t('Opnieuw stemmen') }}
            </button>
          </form>
        </section>
        <p v-else-if="!voting" class="pl-muted">
          {{ t('De rondeleider kan de schatting opslaan of opnieuw laten stemmen.') }}
        </p>
      </template>
      <template v-else>
        <div v-if="state?.status === 'finished'" class="pl-finished">
          <Check /><span ref="savedEstimate" tabindex="-1">{{
            n('Laatste schatting · {count} punt', 'Laatste schatting · {count} punten', state.points)
          }}</span
          ><button type="button" class="pl-link" @click="p.openCard(state.card)">
            {{ p.cardById(state.card)?.title }}<ArrowRight />
          </button>
        </div>
        <div v-if="p.edit" class="pl-poker-start">
          <section>
            <h3>{{ t('Kaart kiezen') }}</h3>
            <div class="pl-find">
              <Search /><input
                type="search"
                v-model="search"
                :aria-label="t('Kaart zoeken voor Poker')"
                :placeholder="t('Zoek op nummer of titel')"
              />
            </div>
            <label class="pl-check"><input type="checkbox" v-model="all" />{{ t('Ook afgeronde kaarten') }}</label>
            <div class="pl-choices">
              <button
                v-for="c in batch.items(candidates)"
                type="button"
                :key="c.id"
                :aria-pressed="selected === c.id"
                @click="selected = c.id"
              >
                <Mark :type="c.type" /><span>{{ c.title }}</span
                ><span class="pl-end pl-points" v-if="c.points !== null">{{ fmtPoints(c.points) }}</span>
              </button>
              <button
                v-if="batch.next(candidates)"
                type="button"
                class="pl-link"
                v-auto-load="() => batch.more(candidates)"
                @click="batch.more(candidates)"
              >
                {{ t('Meer kaarten ({count})', { count: batch.remaining(candidates) }) }}
              </button>
              <p v-if="!queue.length" class="pl-muted">{{ t('Geen kaarten gevonden.') }}</p>
            </div>
          </section>
          <section class="pl-setup">
            <div class="pl-sample" aria-hidden="true"><span>3</span><span>5</span><span>8</span></div>
            <h3>{{ card?.title || t('Schat samen de omvang van het werk') }}</h3>
            <p>
              {{
                t(
                  'Elke bewerker kiest een verborgen kaart. Onthul de stemmen tegelijk, bespreek de verschillen en leg het afgesproken aantal story points vast.',
                )
              }}
            </p>
            <button v-if="p.cards.length" type="button" class="pl-primary" :disabled="p.busy || !card" @click="start">
              <Play />{{ t('Ronde starten') }}
            </button>
            <button v-else type="button" class="pl-primary" @click="p.addCard()">{{ t('Eerste kaart maken') }}</button>
          </section>
        </div>
        <p v-else class="pl-muted">{{ t('Er loopt geen stemronde. Bewerkers kunnen een ronde starten.') }}</p>
      </template>
    </div>
  </div>
</template>
