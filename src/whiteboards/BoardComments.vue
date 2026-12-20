<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import {
  ArrowLeft,
  ArrowUp,
  Check,
  CheckCheck,
  MessageCircle,
  MessageCirclePlus,
  RotateCcw,
  Trash2,
  PencilLine,
  X,
} from '@lucide/vue'
import { t, locale } from '../shared/i18n.js'
import { maxText } from './model.js'
import { chooseTool } from './tools.js'
import BoardButton from './BoardButton.vue'

const props = defineProps({
  actor: String,
  board: { type: Object, required: true },
  view: { type: Object, required: true },
  discussion: { type: Object, required: true },
})
const { panel, safely } = props.board
const {
  current,
  thread,
  point,
  text,
  threads,
  canWrite,
  pending,
  resolved,
  detached,
  drafts,
  open,
  back,
  discard,
  post,
  toggle,
  remove,
} = props.discussion
const list = computed(() => threads.value.filter(({ root }) => root.resolved === resolved.value))
const editor = ref(null)
const scroller = ref(null)
const date = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
const initials = (author) =>
  author
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join('')
    .toUpperCase()
function position(item) {
  const { x, y } = props.view.screen(item)
  return { left: x + 'px', top: y + 'px' }
}
const blocked = computed(() => !canWrite.value || !!thread.value?.root.resolved)
const submitLabel = computed(() => {
  if (detached.value) return t('Als nieuwe opmerking plaatsen')
  return thread.value ? t('Antwoorden') : t('Plaatsen')
})
function pinLabel(root, replies) {
  const count = replies.length ? ' ' + replies.length : ''
  return t('Opmerking van {name}', { name: root.author }) + ' · ' + initials(root.author) + count
}
function send(asNew = false) {
  if (blocked.value || detached.value !== asNew || !pending.value) return
  safely(() => post(asNew))
  nextTick(() => {
    if (scroller.value) scroller.value.scrollTop = scroller.value.scrollHeight
  })
}
watch(point, async () => {
  await nextTick()
  if (point.value && !thread.value) editor.value?.focus({ preventScroll: true })
})
</script>
<template>
  <div class="wb-pins">
    <template v-for="{ root, replies } in threads" :key="root.id">
      <button
        v-if="!root.resolved || current === root.id"
        type="button"
        class="wb-pin"
        :style="position(root)"
        :title="root.author + ' · ' + root.text.slice(0, 160)"
        :aria-label="pinLabel(root, replies)"
        :aria-description="t('Antwoorden: {count}', { count: replies.length })"
        :aria-pressed="current === root.id"
        @click="open(root.id)"
      >
        {{ initials(root.author) }}<small v-if="replies.length">{{ ' ' + replies.length }}</small>
      </button>
    </template>
    <span v-if="point && !thread" class="wb-pin wb-new-pin" :style="position(point)"><MessageCircle /></span>
  </div>
  <aside v-if="panel === 'comments'" class="wb-box wb-pop wb-comments" :aria-label="t('Opmerkingen')">
    <div class="wb-heading">
      <BoardButton v-if="thread || point" :label="t('Terug')" :icon="ArrowLeft" @click="back" />
      <h3>{{ thread ? t('Gesprek') : point ? t('Nieuwe opmerking') : t('Opmerkingen') }}</h3>
      <BoardButton :icon="X" :label="t('Sluiten')" @click="panel = ''" />
    </div>
    <template v-if="!thread && !point">
      <div v-if="drafts.size" class="wb-draft-list">
        <button v-for="[id, pendingDraft] in drafts" :key="id" type="button" class="wb-thread" @click="open(id, true)">
          <PencilLine aria-hidden="true" />
          <span
            ><b>{{ t('Concept') }}</b
            ><span>{{ pendingDraft.text }}</span></span
          >
        </button>
      </div>
      <div class="wb-tabs">
        <BoardButton :label="t('Open')" :aria-pressed="!resolved" @click="resolved = false">{{
          t('Open')
        }}</BoardButton>
        <BoardButton :label="t('Afgehandeld')" :aria-pressed="resolved" @click="resolved = true">{{
          t('Afgehandeld')
        }}</BoardButton>
      </div>
      <div class="wb-thread-list">
        <button
          v-for="{ root, replies } in list"
          :key="root.id"
          type="button"
          class="wb-thread"
          @click="open(root.id, true)"
        >
          <span class="wb-initials">{{ initials(root.author) }}</span>
          <span
            ><b>{{ root.author }}</b
            ><span>{{ root.text }}</span
            ><small>{{ date.format(root.at) }} · {{ t('Antwoorden: {count}', { count: replies.length }) }}</small></span
          >
        </button>
        <div v-if="!list.length" class="wb-empty-comments">
          <MessageCircle />
          <p>{{ resolved ? t('Geen afgehandelde gesprekken') : t('Nog geen open gesprekken') }}</p>
        </div>
      </div>
      <BoardButton
        v-if="canWrite"
        :label="t('Opmerking plaatsen')"
        :icon="MessageCirclePlus"
        class="wb-primary"
        @click="chooseTool(board, view, 'comment')"
        >{{ t('Opmerking plaatsen') }}</BoardButton
      >
    </template>
    <template v-else>
      <div v-if="thread" ref="scroller" class="wb-thread-list">
        <article v-for="entry in [thread.root, ...thread.replies]" :key="entry.id" class="wb-thread">
          <span class="wb-initials">{{ initials(entry.author) }}</span>
          <span
            ><b>{{ entry.author }}</b
            ><small>{{ date.format(entry.at) }}</small
            ><span>{{ entry.text }}</span></span
          >
          <BoardButton
            v-if="canWrite && actor === entry.by && (entry.parent || !thread.replies.length)"
            :icon="Trash2"
            :label="t('Opmerking verwijderen')"
            @click="safely(() => remove(entry))"
          />
        </article>
      </div>
      <BoardButton
        v-if="thread && canWrite"
        :icon="thread.root.resolved ? RotateCcw : CheckCheck"
        :label="thread.root.resolved ? t('Heropenen') : t('Afhandelen')"
        @click="safely(toggle)"
      >
        {{ thread.root.resolved ? t('Heropenen') : t('Afhandelen') }}
      </BoardButton>
      <p v-if="detached" role="status">{{ t('Het oorspronkelijke gesprek is verwijderd.') }}</p>
      <form v-if="pending || (!blocked && !detached)" class="wb-reply" @submit.prevent="send()">
        <textarea
          ref="editor"
          v-model="text"
          rows="3"
          :maxlength="maxText"
          :readonly="blocked"
          :aria-label="thread ? t('Antwoord') : t('Opmerking')"
          :placeholder="thread ? t('Schrijf een antwoord…') : t('Laat een opmerking achter…')"
          @keydown.ctrl.enter.prevent="send()"
          @keydown.meta.enter.prevent="send()"
        ></textarea>
        <div class="wb-post-row">
          <BoardButton v-if="pending" :icon="Trash2" :label="t('Concept verwijderen')" @click="discard" />
          <span v-if="blocked">{{ t('Alleen-lezen') }}</span>
          <BoardButton
            v-else
            :icon="thread ? ArrowUp : Check"
            :label="submitLabel"
            class="wb-primary"
            :disabled="!pending"
            @click="send(detached)"
            >{{ submitLabel }}</BoardButton
          >
        </div>
      </form>
    </template>
  </aside>
</template>
