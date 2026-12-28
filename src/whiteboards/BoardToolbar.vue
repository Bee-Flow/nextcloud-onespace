<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import {
  Download,
  ChartColumnIncreasing,
  GalleryHorizontalEnd,
  Map,
  Play,
  Keyboard,
  LayoutTemplate,
  MessagesSquare,
  Minus,
  Pause,
  Plus,
  Redo2,
  RotateCcw,
  Scan,
  Search,
  Timer,
  Undo2,
  X,
} from '@lucide/vue'
import { t } from '../shared/i18n.js'
import BoardButton from './BoardButton.vue'

const props = defineProps({
  board: { type: Object, required: true },
  view: { type: Object, required: true },
  readOnly: Boolean,
  facilitated: Boolean,
  count: Number,
  show: { type: Object, required: true },
})
const { panel, canUndo, canRedo, sorted, frames, reverse, safely, notice } = props.board
const { camera, zoom, fit } = props.view
const minutes = ref(5)
const seconds = ref(0)
const running = ref(false)
const countdown = computed(() => Math.floor(seconds.value / 60) + ':' + String(seconds.value % 60).padStart(2, '0'))
const percent = computed(() => (camera.zoom * 100).toFixed(camera.zoom < 0.1 ? 2 : 0) + '%')
let interval
let until
function toggle(name) {
  panel.value = panel.value === name ? '' : name
}
function resetTimer() {
  clearInterval(interval)
  running.value = false
  seconds.value = 0
}
function tick() {
  seconds.value = Math.max(0, Math.ceil((until - Date.now()) / 1000))
  if (!seconds.value) {
    resetTimer()
    notice(t('De tijd is om.'))
  }
}
function startTimer() {
  if (running.value) {
    clearInterval(interval)
    running.value = false
    return
  }
  seconds.value ||= minutes.value * 60
  until = Date.now() + seconds.value * 1000
  running.value = true
  interval = setInterval(tick, 250)
  panel.value = ''
}
watch(
  () => props.facilitated,
  (value) => {
    if (!value) return
    resetTimer()
    if (panel.value === 'timer') panel.value = ''
  },
)
onBeforeUnmount(resetTimer)
</script>
<template>
  <div class="wb-history wb-box">
    <template v-if="!readOnly">
      <BoardButton
        :icon="Undo2"
        :label="t('Ongedaan maken')"
        shortcut="Ctrl + Z"
        :disabled="!canUndo"
        @click="safely(() => reverse())"
      />
      <BoardButton
        :icon="Redo2"
        :label="t('Opnieuw uitvoeren')"
        shortcut="Ctrl + Shift + Z"
        :disabled="!canRedo"
        @click="safely(() => reverse(true))"
      />
      <i class="wb-divider"></i>
      <BoardButton
        :icon="LayoutTemplate"
        :label="t('Sjablonen')"
        :aria-expanded="panel === 'templates'"
        @click="toggle('templates')"
      >
        <span class="wb-label">{{ t('Sjablonen') }}</span>
      </BoardButton>
    </template>
    <BoardButton
      :icon="GalleryHorizontalEnd"
      :label="t('Kaders') + (frames.length ? ' ' + frames.length : '')"
      :aria-expanded="panel === 'frames'"
      @click="toggle('frames')"
    >
      <span class="wb-label">{{ t('Kaders') }}</span><small v-if="frames.length" class="wb-badge">{{
        ' ' + frames.length
      }}</small>
    </BoardButton>
    <BoardButton
      :icon="Search"
      :label="t('Zoeken op bord')"
      shortcut="Ctrl + F"
      :aria-expanded="panel === 'find'"
      @click="toggle('find')"
    />
    <BoardButton
      v-if="!facilitated"
      class="wb-countdown"
      :icon="Timer"
      :label="seconds ? t('Timer') + ' ' + countdown : t('Timer')"
      :aria-expanded="panel === 'timer'"
      @click="toggle('timer')"
    >
      <span v-if="seconds">{{ countdown }}</span>
    </BoardButton>
  </div>
  <div v-if="!facilitated && panel === 'timer'" class="wb-box wb-pop wb-timer">
    <div class="wb-heading">
      <h3>{{ t('Mijn timer') }}</h3>
      <BoardButton :icon="X" :label="t('Sluiten')" @click="panel = ''" />
    </div>
    <div class="wb-timer-row">
      <template v-if="seconds">
        <BoardButton :icon="RotateCcw" :label="t('Opnieuw instellen')" @click="resetTimer" />
        <strong>{{ countdown }}</strong>
      </template>
      <template v-else>
        <BoardButton :icon="Minus" :label="t('Minuut eraf')" :disabled="minutes <= 1" @click="minutes--" />
        <strong aria-live="polite" aria-atomic="true">{{ t('{minutes} min', { minutes }) }}</strong>
        <BoardButton :icon="Plus" :label="t('Minuut erbij')" :disabled="minutes >= 90" @click="minutes++" />
      </template>
      <BoardButton
        :icon="running ? Pause : Play"
        class="wb-primary"
        :label="running ? t('Pauzeren') : t('Starten')"
        @click="startTimer"
      />
    </div>
  </div>
  <div class="wb-secondary wb-box">
    <BoardButton
      class="wb-voting-wide"
      :icon="ChartColumnIncreasing"
      :label="t('Stemronde')"
      :aria-expanded="panel === 'voting'"
      @click="toggle('voting')"
    >
      <span class="wb-label">{{ t('Stemronde') }}</span>
    </BoardButton>
    <BoardButton
      :icon="MessagesSquare"
      :label="t('Opmerkingen') + (count ? ' ' + count : '')"
      :aria-expanded="panel === 'comments'"
      @click="toggle('comments')"
    >
      <small v-if="count" class="wb-badge">{{ count }}</small>
    </BoardButton>
    <BoardButton
      :icon="Download"
      :label="t('Exporteren')"
      :aria-expanded="panel === 'export'"
      @click="toggle('export')"
    />
    <i class="wb-divider"></i>
    <BoardButton
      :icon="Play"
      :label="t('Presenteren')"
      class="wb-present"
      :disabled="!sorted.length"
      @click="show.start()"
    >
      <span class="wb-label">{{ t('Presenteren') }}</span>
    </BoardButton>
  </div>
  <div class="wb-zoom wb-box">
    <BoardButton
      class="wb-voting-small"
      :icon="ChartColumnIncreasing"
      :label="t('Stemronde')"
      :aria-expanded="panel === 'voting'"
      @click="toggle('voting')"
    />
    <BoardButton
      :icon="Keyboard"
      :label="t('Sneltoetsen')"
      shortcut="?"
      :aria-expanded="panel === 'shortcuts'"
      @click="toggle('shortcuts')"
    />
    <BoardButton
      :icon="Map"
      :label="t('Minikaart')"
      :disabled="!sorted.length"
      :aria-expanded="panel === 'map'"
      @click="toggle('map')"
    />
    <i class="wb-divider"></i>
    <BoardButton
      :icon="Minus"
      :label="t('Uitzoomen')"
      shortcut="−"
      :disabled="camera.zoom <= 0.00005"
      @click="zoom(camera.zoom / 1.25)"
    />
    <BoardButton
      :label="t('Terug naar 100%') + (percent === '100%' ? '' : ' · ' + percent)"
      shortcut="0"
      @click="zoom(1)"
      >{{ percent }}</BoardButton
    >
    <BoardButton
      :icon="Plus"
      :label="t('Inzoomen')"
      shortcut="+"
      :disabled="camera.zoom >= 5"
      @click="zoom(camera.zoom * 1.25)"
    />
    <i class="wb-divider"></i>
    <BoardButton :icon="Scan" :label="t('Alles in beeld')" shortcut="Shift + 1" @click="fit(sorted)" />
  </div>
</template>
