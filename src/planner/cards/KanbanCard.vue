<script setup>
import { t, n } from '../../shared/i18n.js'
import { TriangleAlert, ListChecks, MessageSquare, Paperclip, Network, ChevronRight } from '@lucide/vue'
import { usePlan, doneChecks, isDone, fmtPoints } from '../model.js'
import CardMenu from '../cards/CardMenu.vue'
import Avatar from '../components/UserAvatar.vue'
import Mark from '../components/CardMark.vue'
import Deadline from '../components/CardDeadline.vue'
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
      <span v-if="parent(card)" class="pl-parent" :title="parent(card).title"
        ><ChevronRight :size="12" />{{ parent(card).title }}</span
      >
      <span class="pl-flex"></span>
      <Mark v-if="card.priority !== 'normal'" :priority="card.priority" />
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
      <span v-if="p.blocked(card)" class="pl-chip pl-blocked"><TriangleAlert :size="13" />{{ t('Geblokkeerd') }}</span>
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
      <Deadline v-if="card.due" :card="card" />
      <span class="pl-flex" />
      <span
        v-if="card.points != null"
        class="pl-points"
        :title="n('{count} story point', '{count} story points', card.points)"
        >{{ fmtPoints(card.points) }}</span
      >
      <span v-if="card.assignees.length" class="pl-overlap">
        <Avatar v-for="person in card.assignees.slice(0, 2)" :key="person" :uid="person" />
        <span v-if="card.assignees.length > 2" class="pl-face" :title="card.assignees.slice(2).map(p.nameOf).join(', ')"
          >+{{ card.assignees.length - 2 }}</span
        >
      </span>
    </div>
  </article>
</template>
