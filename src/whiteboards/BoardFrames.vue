<script setup>
import { computed, ref } from 'vue'
import { ChevronLeft, ChevronRight, MonitorPlay, X, Play, Frame } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { bounds, intersects } from './geometry.js'
import BoardButton from './BoardButton.vue'
import BoardPreview from './BoardPreview.vue'

const props = defineProps({
  board: { type: Object, required: true },
  view: { type: Object, required: true },
  show: { type: Object, required: true },
})
const { root, frame, frames, current, active, spotlight, start, step, stop } = props.show
const { panel, sorted, focus } = props.board
const { camera, size, place, middle } = props.view
const limit = ref(8)
const map = ref(null)
const viewBox = computed(() => {
  const box = bounds(sorted.value, 36)
  return box ? [box.x, box.y, box.w, box.h].join(' ') : '0 0 1 1'
})
const region = computed(() => {
  const width = size.width / camera.zoom
  const height = size.height / camera.zoom
  return { x: camera.x - width / 2, y: camera.y - height / 2, width, height }
})
const preview = (item) => sorted.value.filter((entry) => intersects(entry, item)).slice(0, 60)
function jump(event) {
  const point = new DOMPoint(event.clientX, event.clientY)
  const target = point.matrixTransform(map.value.getScreenCTM().inverse())
  place(target, middle())
}
</script>
<template>
  <div v-if="active" ref="root" class="wb-show" tabindex="-1" role="region" :aria-label="t('Presentatie')">
    <div class="wb-spotlight" :style="spotlight"></div>
    <div class="wb-show-bar wb-box">
      <MonitorPlay aria-hidden="true" />
      <b>{{ frame?.text || t('Whiteboard') }}</b>
      <template v-if="frames.length">
        <BoardButton :icon="ChevronLeft" :label="t('Vorig kader')" :disabled="current <= 0" @click="step(-1)" />
        <span>{{ current + 1 }} / {{ frames.length }}</span>
        <BoardButton
          :icon="ChevronRight"
          :label="t('Volgend kader')"
          :disabled="current >= frames.length - 1"
          @click="step(1)"
        />
      </template>
      <i class="wb-divider"></i>
      <BoardButton :icon="X" :label="t('Presentatie beëindigen')" shortcut="Esc" @click="stop" />
    </div>
  </div>
  <aside v-else-if="panel === 'frames'" class="wb-box wb-pop wb-frames" :aria-label="t('Kaders')">
    <div class="wb-heading">
      <h3>{{ t('Kaders') }}</h3>
      <BoardButton :label="t('Sluiten')" :icon="X" @click="panel = ''" />
    </div>
    <div v-if="!frames.length" class="wb-empty-comments">
      <Frame />
      <p>{{ t('Voeg een kader toe om dit deel van het bord te presenteren.') }}</p>
    </div>
    <div v-else class="wb-frame-list">
      <div v-for="(entry, index) in frames.slice(0, limit)" :key="entry.id">
        <button type="button" class="wb-frame-row" @click="focus(entry)">
          <BoardPreview :items="preview(entry)" :frame="entry" :padding="5" />
          <span
            ><small>{{ t('Kader {number}', { number: index + 1 }) }}</small
            ><b>{{ entry.text || t('Naamloos') }}</b></span
          >
        </button>
        <BoardButton
          :icon="Play"
          :label="t('Presenteren vanaf kader {number}', { number: index + 1 })"
          @click="start(entry)"
        />
      </div>
      <BoardButton v-if="limit < frames.length" :label="t('Meer laden')" @click="limit += 8">{{
        t('Meer laden')
      }}</BoardButton>
    </div>
  </aside>
  <aside v-else-if="panel === 'map'" class="wb-box wb-pop wb-map" :aria-label="t('Minikaart')">
    <div class="wb-heading">
      <h3>{{ t('Minikaart') }}</h3>
      <BoardButton :label="t('Sluiten')" :icon="X" @click="panel = ''" />
    </div>
    <svg ref="map" :viewBox="viewBox" width="100%" height="150" aria-hidden="true" @pointerdown="jump">
      <rect
        v-for="item in sorted"
        :key="item.id"
        :x="item.x"
        :y="item.y"
        :width="item.w"
        :height="item.h"
        :fill="item.color"
        :opacity="item.type === 'frame' ? 0.2 : 0.95"
      />
      <rect v-bind="region" class="wb-marquee" vector-effect="non-scaling-stroke" />
    </svg>
  </aside>
</template>
