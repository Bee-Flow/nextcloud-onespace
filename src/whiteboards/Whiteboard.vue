<script setup>
import { computed, watch } from 'vue'
import { MousePointer2 } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { validColor } from './model.js'
import { tools, makeKeyboard } from './tools.js'
import { useViewport } from './useViewport.js'
import { useBoard } from './useBoard.js'
import { useFacilitation } from './useFacilitation.js'
import { useDiscussion } from './useDiscussion.js'
import { canLink, connected } from './connections.js'
import BoardComments from './BoardComments.vue'
import { useFrames } from './useFrames.js'
import BoardFrames from './BoardFrames.vue'
import BoardTools from './BoardTools.vue'
import { useGestures } from './useGestures.js'
import { boardActions } from './actions.js'
import { boardCommands } from './commands.js'
import BoardItem from './BoardItem.vue'
import BoardIntro from './BoardIntro.vue'
import BoardDraft from './BoardDraft.vue'
import BoardVoting from './BoardVoting.vue'
import BoardToolbar from './BoardToolbar.vue'
import BoardPanels from './BoardPanels.vue'
import BoardPaste from './BoardPaste.vue'
import SelectionBar from './SelectionBar.vue'
import './styles/board.css'
import './styles/panels.css'
import './styles/studio.css'
import './styles/comments.css'
import './styles/frames.css'
import './styles/mobile.css'

defineOptions({ name: 'OneSpaceWhiteboard' })
const props = defineProps({
  active: Boolean,
  source: Blob,
  filename: String,
  readOnly: Boolean,
  actor: String,
  displayName: String,
  facilitated: Boolean,
  canCreateTask: Boolean,
  peers: { type: Array, default: () => [] },
})
const emit = defineEmits(['dirty', 'ready', 'error', 'patch', 'pointer', 'viewport', 'unfollow', 'draft', 'task'])
const view = useViewport()
const { stage, screen, camera, wheel, grid } = view
const board = useBoard(props, emit, view)
const { items, selected, draft, panel, tool, ready, message, safely } = board
view.trackPanels(board)
const { viewport, follow, unfollow } = useFacilitation(props, emit, board, view)
const discussion = useDiscussion(props, board, view)
const { openCount, canWrite, hasDrafts } = discussion
watch(
  () => hasDrafts.value || draft.value?.text !== draft.value?.base.text,
  (value) => emit('draft', value),
)
const show = useFrames(board, view)
const { active: presenting } = show
const gestures = useGestures(props, emit, board, view, discussion, unfollow)
const { transform, target, scene, box, cursor, space, moving, marquee } = gestures
const actions = boardActions(props, board, view)
watch(
  () => props.active,
  (value) => {
    if (!value && ['paste', 'templates'].includes(panel.value)) panel.value = ''
  },
)
const keydown = makeKeyboard(props, board, view, gestures, actions, discussion)
const { cutting } = actions
const external = boardCommands(props, board, view, cutting)
const handles = computed(() => {
  if (
    !box.value ||
    props.readOnly ||
    selected.value.length !== 1 ||
    selected.value[0].locked ||
    connected(selected.value[0])
  )
    return []
  const { x, y, w, h } = box.value
  return [
    ['nw', x, y],
    ['ne', x + w, y],
    ['sw', x, y + h],
    ['se', x + w, y + h],
  ]
})
const selectionLabel = computed(() => {
  if (selected.value.length !== 1)
    return selected.value.length ? t('Geselecteerd: {count}', { count: selected.value.length }) : ''
  const [item] = selected.value
  const label = item.text?.trim().slice(0, 100)
  const number = board.sorted.value.findIndex(({ id }) => id === item.id) + 1
  const name = [tools[item.type].label, label, number + ' / ' + board.sorted.value.length].filter(Boolean).join(' · ')
  return t('{name} geselecteerd', { name })
})
const region = ({ x, y, w, h }) => ({ x, y, width: w, height: h })
const online = computed(() =>
  props.peers.filter((peer) => Number.isFinite(peer.x) && Number.isFinite(peer.y)).slice(0, 100),
)
const cursorStyle = (peer) => {
  const { x, y } = screen(peer)
  return {
    transform: 'translate(' + x + 'px,' + y + 'px)',
    '--wb-peer': validColor(peer.color) ? peer.color : '#175ab8',
  }
}
function cancelMove() {
  actions.cancelCut()
  stage.value.focus({ preventScroll: true })
}
function task(event, id) {
  if (!event?.isTrusted || event.type !== 'click' || !(event.currentTarget instanceof HTMLButtonElement)) return
  if (!props.canCreateTask || props.readOnly || !props.active || !ready.value || presenting.value || draft.value) return
  const item = board.index.value.get(id)
  if (item?.type === 'note' && item.text.trim()) emit('task', item.text.trim())
}
defineExpose({
  viewport,
  follow,
  serialize: board.serialize,
  serializeCopy: board.serializeCopy,
  acceptCopy: board.acceptCopy,
  snapshot: () => items.value,
  saved: board.saved,
  context: external.context,
  visibleContext: external.visibleContext,
  execute: external.execute,
  applyRemote: board.applyRemote,
  applyPatch: board.applyPatch,
})
</script>
<template>
  <section
    class="os-whiteboard"
    :aria-label="t('Whiteboard')"
    @keydown="presenting ? show.keydown($event) : keydown($event)"
    @keyup.space="space = false"
  >
    <div
      ref="stage"
      :inert="presenting"
      class="wb-stage"
      tabindex="0"
      role="application"
      :aria-label="t('Tekenbord')"
      :aria-description="t('Gebruik [ en ] om objecten te kiezen.')"
      :style="{ ...grid, cursor }"
      @pointerdown="gestures.down"
      @pointerdown.capture="panel && view.keepPosition()"
      @pointermove="gestures.move"
      @pointerup="gestures.up"
      @pointercancel="gestures.cancel"
      @dblclick="gestures.doubleClick"
      @wheel.prevent="wheel"
      @blur="space = false"
      @copy="safely(() => actions.copy($event))"
      @cut="safely(() => actions.copy($event))"
      @paste="safely(() => actions.paste($event))"
    >
      <svg class="wb-scene" width="100%" height="100%">
        <g :transform="transform">
          <BoardItem
            v-for="item in scene"
            :key="item.id"
            :item="item"
            :editing="draft?.base.id === item.id"
            :voted="!!actor && Object.hasOwn(item.votes, actor)"
            :data-item="item.id"
            :class="{ 'wb-cut': cutting?.has(item.id) }"
            :aria-label="item.text || tools[item.type].label"
            role="img"
          />
          <rect v-if="target" v-bind="region(target)" class="wb-marquee" vector-effect="non-scaling-stroke" />
          <g
            v-if="handles.length && canLink(selected[0]) && !moving && !panel"
            :data-link="selected[0].id"
            class="wb-anchor"
            :transform="
              'translate(' + [box.x + box.w + 30 / camera.zoom, box.y + box.h / 2] + ') scale(' + 1 / camera.zoom + ')'
            "
          >
            <title>{{ t('Sleep om te verbinden of klik om een object toe te voegen.') }}</title>
            <circle r="16" class="wb-touch" />
            <circle r="10.5" />
            <path d="M-5 0H5M0 -5V5" stroke="white" stroke-width="1.8" stroke-linecap="round" />
          </g>
          <rect v-if="marquee" v-bind="region(marquee)" class="wb-marquee" vector-effect="non-scaling-stroke" />
          <rect v-if="box" v-bind="region(box)" class="wb-outline" vector-effect="non-scaling-stroke" />
          <g
            v-for="[corner, x, y] in handles"
            :key="corner"
            :data-corner="corner"
            :style="{ cursor: corner + '-resize' }"
          >
            <circle
              :cx="x + (corner.endsWith('w') ? -4 : 4) / camera.zoom"
              :cy="y + (corner.startsWith('n') ? -4 : 4) / camera.zoom"
              :r="15 / camera.zoom"
              fill="transparent"
            />
            <circle :cx="x" :cy="y" :r="4.3 / camera.zoom" class="wb-handle" vector-effect="non-scaling-stroke" />
          </g>
        </g>
      </svg>
      <div v-for="peer in online" :key="peer.id" class="wb-peer" :style="cursorStyle(peer)" aria-hidden="true">
        <MousePointer2 /><span>{{ peer.name }}</span>
      </div>
    </div>
    <template v-if="ready">
      <BoardFrames :board="board" :view="view" :show="show" />
      <div v-show="!presenting && !(readOnly && draft)">
        <BoardToolbar
          :show="show"
          :board="board"
          :count="openCount"
          :facilitated="facilitated"
          :view="view"
          :read-only="readOnly"
        />
      </div>
      <template v-if="!presenting">
        <BoardIntro
          v-if="!items.length && !draft && !readOnly && tool === 'select' && !panel && !space && !moving"
          @note="safely(() => board.create('note'))"
          @templates="panel = 'templates'"
          @workshop="safely(() => board.template($event))"
        />
        <p v-if="!items.length && readOnly && !draft" class="wb-empty">{{ t('Dit whiteboard is leeg.') }}</p>
        <p v-if="!['select', 'hand'].includes(tool) && !moving && !panel" class="wb-tip" role="status">
          <component :is="tools[tool].icon" aria-hidden="true" />
          {{
            tool === 'comment'
              ? t('Klik op het bord om een opmerking te plaatsen.')
              : tool === 'pen'
                ? t('Sleep om te tekenen.')
                : t('Klik of sleep op het bord om een object te plaatsen.')
          }}
        </p>
        <BoardComments :board="board" :view="view" :actor="actor" :discussion="discussion" />
        <BoardTools
          v-if="!readOnly || !draft"
          :board="board"
          :view="view"
          :read-only="readOnly"
          :can-comment="canWrite"
        />
        <BoardPaste
          v-if="panel === 'paste' && !readOnly && actions.clipboard.value"
          :board="board"
          :actions="actions"
          :view="view"
        />
        <BoardVoting
          :board="board"
          :view="view"
          :actor="actor"
          :active="active"
          :read-only="readOnly"
          :can-create-task="canCreateTask"
          @task="task"
        />
        <BoardPanels :board="board" :filename="filename" :read-only="readOnly" />
        <SelectionBar
          v-if="box && !moving && !panel && !readOnly && !space"
          :selected="selected"
          :box="box"
          :view="view"
          :actor="actor"
          :can-create-task="canCreateTask"
          @task="task"
          @run="actions.run"
        />
        <BoardDraft v-if="draft" :board="board" :view="view" :read-only="readOnly" />
        <p class="wb-sr" aria-live="polite" aria-atomic="true">{{ selectionLabel }}</p>
      </template>
      <p v-if="message" class="wb-toast" role="status">{{ message }}</p>
      <div v-else-if="cutting && !presenting && !draft && !panel" class="wb-toast wb-cut-actions">
        <span role="status">{{ t('Plak om te verplaatsen') }}</span>
        <button type="button" @click="safely(actions.moveHere)">{{ t('Hier plaatsen') }}</button>
        <button type="button" @click="cancelMove">{{ t('Annuleren') }}</button>
      </div>
    </template>
  </section>
</template>
