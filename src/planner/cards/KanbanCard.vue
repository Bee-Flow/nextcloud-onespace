<script setup>
import { t, n } from '../../shared/i18n.js'
import { TriangleAlert, ListChecks, MessageSquare, Paperclip, Network, ChevronRight } from '@lucide/vue'
import { usePlan, doneChecks, isDone, fmtPoints } from '../model.js'
import CardMenu from '../cards/CardMenu.vue'
import Quick from './CardQuickField.vue'
import Mark from '../components/CardMark.vue'
import Pop from '../components/PlannerPopover.vue'
const p = usePlan()

defineProps({ card: Object })
function reveal(card, e) {
  if (e.target.closest('button,a,input,select,[popover]')) return
  if (!p.dragging) p.openCard(card.id)
}
const children = (c) => p.childCards(c)
const parent = (c) => p.cardById(c.parent)
</script>
<template>
  <article
    class="pl-card"
    :class="{ 'pl-complete': isDone(card), 'pl-grab': p.edit && !p.filters.sort }"
    :data-card="card.id"
    :aria-label="card.title"
    @click="reveal(card, $event)"
  >
    <span v-if="card.color" class="pl-strip" :style="{ background: card.color }"></span>
    <div class="pl-card-id">
      <Mark :type="card.type" /><span>{{ p.key(card) }}</span>
      <button
        v-if="parent(card)"
        type="button"
        class="pl-simple pl-parent"
        :title="parent(card).title"
        @click="p.openCard(card.parent)"
      >
        <ChevronRight :size="12" /><span class="pl-truncate">{{ parent(card).title }}</span>
      </button>
      <span class="pl-flex"></span>
      <Quick field="priority" :card="card" compact />
      <CardMenu :card="card" />
    </div>
    <div class="pl-card-title">
      <button type="button" class="pl-simple" @click="p.openCard(card.id)">{{ card.title }}</button>
    </div>
    <div
      v-if="
        card.labels.length ||
        p.blocked(card) ||
        card.checks.length ||
        card.comments.length ||
        card.attachments.length ||
        children(card).length
      "
      class="pl-tags"
    >
      <Pop
        v-if="p.blocked(card)"
        class="pl-chip pl-blocked"
        align="left"
        :label="t('Geblokkeerd') + ' · ' + p.key(card)"
      >
        <template #trigger><TriangleAlert :size="13" />{{ t('Geblokkeerd') }}</template>
        <div class="pl-pop-heading">
          <strong>{{ t('Wacht op') }}</strong>
        </div>
        <button v-for="item in p.blockers(card)" :key="item.id" @click="p.openCard(item.id)">
          <Mark :type="item.type" />{{ p.key(item) }} · {{ item.title }}
        </button>
      </Pop>
      <span v-for="l in p.labelList(card)" :key="l.id" class="pl-chip" :style="{ '--pl-color': l.color }">{{
        l.title
      }}</span>
      <span
        v-if="card.checks.length || card.comments.length || card.attachments.length || children(card).length"
        class="pl-card-stats"
      >
        <span
          v-if="card.checks.length"
          :title="
            n('{done} van {count} stap klaar', '{done} van {count} stappen klaar', card.checks.length, {
              done: doneChecks(card),
            })
          "
          :class="{ 'pl-green': doneChecks(card) === card.checks.length }"
          ><ListChecks />{{ doneChecks(card) }}/{{ card.checks.length }}</span
        >
        <span v-if="children(card).length" :title="t('Onderliggende kaarten')"
          ><Network />{{ children(card).filter(isDone).length }}/{{ children(card).length }}</span
        >
        <span v-if="card.comments.length" :title="t('Reacties')"><MessageSquare />{{ card.comments.length }}</span>
        <span v-if="card.attachments.length" :title="t('Bijlagen')"><Paperclip />{{ card.attachments.length }}</span>
      </span>
    </div>
    <div class="pl-card-foot">
      <button
        class="pl-icon pl-toggle"
        type="button"
        :disabled="!p.edit || p.busy"
        :aria-label="
          isDone(card) ? t('Heropenen {name}', { name: card.title }) : t('Afronden {name}', { name: card.title })
        "
        :title="isDone(card) ? t('Heropenen') : t('Afronden')"
        @click="p.toggleDone(card)"
      >
        <Mark :state="card.status" />
      </button>
      <Quick field="due" :card="card" compact />
      <span class="pl-flex" />
      <span
        v-if="card.points != null"
        class="pl-points"
        :title="n('{count} story point', '{count} story points', card.points)"
        >{{ fmtPoints(card.points) }}</span
      >
      <Quick field="assignees" :card="card" compact />
    </div>
  </article>
</template>
