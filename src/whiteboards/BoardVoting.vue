<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import {
  ChartColumnIncreasing,
  CheckSquare,
  ChevronDown,
  Download,
  Frame,
  ListPlus,
  Search,
  Square,
  ThumbsUp,
  X,
} from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { safeId } from './model.js'
import { outside, rankedIdeas, resultsCsv, shownIdeas } from './results.js'
import { saveBlob } from './export.js'
import BoardButton from './BoardButton.vue'
import './styles/voting.css'

const props = defineProps({
  board: { type: Object, required: true },
  view: { type: Object, required: true },
  actor: String,
  active: Boolean,
  readOnly: Boolean,
  canCreateTask: Boolean,
})
const emit = defineEmits(['task'])
const { panel, tool, selected, sorted, frames, index, vote, focus, safely, ready, draft } = props.board
const scope = ref('')
const query = ref('')
const voted = ref(false)
const root = ref(null)
const list = ref(null)
const batch = 50
const limit = ref(batch)
const mayVote = computed(() => props.active && !props.readOnly && safeId(props.actor))
const ranked = computed(() => rankedIdeas(sorted.value, frames.value, scope.value, props.actor))
const results = computed(() => shownIdeas(ranked.value, query.value, voted.value))
const displayed = computed(() => results.value.rows.slice(0, limit.value))
const empty = computed(() => {
  if (!ranked.value) return t('Kies een ander kader om de resultaten te bekijken.')
  if (query.value.trim() || voted.value || scope.value) return t('Geen ideeën voor deze filters.')
  return t('Voeg plaknotities toe om ideeën te verzamelen.')
})
function frameLabel(entry, index) {
  return entry.text.trim()
    ? index + 1 + ' · ' + entry.text.trim().slice(0, 120)
    : t('Kader {number}', { number: index + 1 })
}
function rankLabel(row) {
  if (!row.rank) return t('Nog geen stemmen')
  const args = { number: row.rank }
  return row.tied ? t('Gedeelde plaats {number}', args) : t('Plaats {number}', args)
}
function voteLabel(row) {
  const args = { idea: row.title }
  const text = row.mine ? t('Trek stem op {idea} in', args) : t('Stem op {idea}', args)
  return text + ' · ' + row.score
}
function close() {
  panel.value = ''
  props.view.stage.value?.focus({ preventScroll: true })
}
function jump(id) {
  const item = index.value.get(id)
  if (item) focus(item)
}
function toggle(id) {
  const item = index.value.get(id)
  if (!mayVote.value || !item) return
  safely(() => vote(item))
}
// Keyed DOM moves can drop keyboard focus when a local or remote vote changes rank.
async function retainFocus() {
  const button = document.activeElement
  if (!list.value?.contains(button)) return
  const keyboard = button.matches(':focus-visible')
  await nextTick()
  if (document.activeElement !== document.body && document.activeElement !== button) return
  if (!button.isConnected) return root.value?.focus({ preventScroll: true })
  if (document.activeElement !== button) button.focus({ preventScroll: true })
  if (keyboard) button.scrollIntoView({ block: 'nearest' })
}
watch(() => panel.value === 'voting' && results.value.rows, retainFocus)

async function showMore() {
  const offset = limit.value
  limit.value += batch
  await nextTick()
  list.value?.querySelectorAll('.wb-jump')[offset]?.focus()
}
function exportRows(event) {
  if (!event.isTrusted || !props.active || !ready.value || draft.value || !results.value.rows.length) return
  safely(() => {
    const csv = resultsCsv(results.value.rows)
    saveBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'voting-results.csv')
  })
}
watch([scope, query, voted], () => {
  limit.value = batch
  if (list.value) list.value.scrollTop = 0
})
watch(panel, async (value) => {
  if (value !== 'voting') return
  limit.value = batch
  tool.value = 'select'
  if (selected.value.length === 1 && selected.value[0].type === 'frame') scope.value = selected.value[0].id
  await nextTick()
  root.value?.focus({ preventScroll: true })
})
</script>
<template>
  <aside
    v-if="panel === 'voting'"
    ref="root"
    class="wb-box wb-pop wb-voting"
    tabindex="-1"
    :aria-label="t('Stemresultaten')"
    @keydown.esc.prevent.stop="close"
  >
    <div class="wb-heading">
      <ChartColumnIncreasing aria-hidden="true" />
      <h3>{{ t('Stemresultaten') }}</h3>
      <BoardButton :icon="X" :label="t('Sluiten')" @click="close" />
    </div>
    <div class="wb-totals" role="status" aria-atomic="true">
      <span
        ><b>{{ results.rows.length }}</b
        >{{ t('Ideeën') }}</span
      >
      <span
        ><b>{{ results.total }}</b
        >{{ t('Aantal stemmen') }}</span
      >
      <span v-if="mayVote"
        ><b>{{ results.mine }}</b
        >{{ t('Mijn stemmen') }}</span
      >
    </div>
    <div class="wb-vote-controls">
      <div v-if="frames.length || scope" class="wb-scope">
        <Frame aria-hidden="true" />
        <select v-model="scope" :aria-label="t('Filter op kader')">
          <option value="">{{ t('Hele bord') }}</option>
          <option v-if="!ranked" disabled :value="scope">{{ t('Kader verwijderd') }}</option>
          <option v-for="(entry, number) in frames" :key="entry.id" :value="entry.id">
            {{ frameLabel(entry, number) }}
          </option>
          <option v-if="frames.length" :value="outside">{{ t('Buiten kaders') }}</option>
        </select>
        <ChevronDown aria-hidden="true" />
      </div>
      <div class="wb-vote-filter">
        <div class="wb-search">
          <Search aria-hidden="true" />
          <input v-model="query" type="search" :aria-label="t('Zoek een idee')" :placeholder="t('Zoek een idee')" />
        </div>
        <BoardButton
          :icon="voted ? CheckSquare : Square"
          :label="t('Alleen met stemmen')"
          :aria-pressed="voted"
          @click="voted = !voted"
        >
          {{ t('Alleen met stemmen') }}
        </BoardButton>
      </div>
    </div>
    <div v-if="results.rows.length" ref="list" class="wb-ballots">
      <ol :aria-label="t('Ideeën')">
        <li
          v-for="(row, position) in displayed"
          :aria-posinset="position + 1"
          :aria-setsize="results.rows.length"
          :key="row.id"
          :class="{ 'wb-first': row.rank === 1 }"
        >
          <div class="wb-rank">
            <span class="wb-sr">{{ rankLabel(row) }}</span>
            <b aria-hidden="true">{{ row.rank || '—' }}</b>
            <small v-if="row.tied" aria-hidden="true">{{ t('Gelijkspel') }}</small>
          </div>
          <button
            type="button"
            class="wb-jump"
            :aria-label="t('Ga naar {idea}', { idea: row.title })"
            :title="row.title"
            @click="jump(row.id)"
          >
            <span><i :style="{ backgroundColor: row.color }"></i>{{ row.title }}</span>
            <span v-if="results.maximum" class="wb-vote-track" aria-hidden="true"
              ><i :style="{ width: (row.score / results.maximum) * 100 + '%' }"></i
            ></span>
          </button>
          <BoardButton
            v-if="mayVote"
            class="wb-score"
            :icon="ThumbsUp"
            :label="voteLabel(row)"
            :aria-pressed="row.mine"
            @click="toggle(row.id)"
            >{{ row.score }}</BoardButton
          >
          <span v-else class="wb-score"
            ><ThumbsUp aria-hidden="true" /><span class="wb-sr">{{ t('Aantal stemmen') }}</span
            >{{ row.score }}</span
          >
          <BoardButton
            v-if="row.sticky && canCreateTask && !readOnly"
            class="wb-create-task"
            :icon="ListPlus"
            :label="t('Taak maken van {idea}', { idea: row.title })"
            @click="emit('task', $event, row.id)"
            ><span>{{ t('Taak maken') }}</span></BoardButton
          >
        </li>
      </ol>
      <BoardButton v-if="limit < results.rows.length" :label="t('Meer tonen')" @click="showMore">{{
        t('Meer tonen')
      }}</BoardButton>
    </div>
    <p v-else class="wb-no-results">{{ empty }}</p>
    <div class="wb-vote-foot">
      <p v-if="results.rows.length">
        {{
          mayVote
            ? t('Eén stem per idee. Kies een idee om ernaartoe te gaan.')
            : t('Kies een idee om het op het bord te bekijken.')
        }}
      </p>
      <BoardButton
        :label="t('Resultaten als CSV')"
        :icon="Download"
        :disabled="!results.rows.length"
        :aria-description="t('Alleen rang, idee en aantal stemmen worden geëxporteerd.')"
        @click="exportRows"
        >{{ t('Resultaten als CSV')
        }}<span v-if="results.rows.length > batch">({{ results.rows.length }})</span></BoardButton
      >
    </div>
  </aside>
</template>
