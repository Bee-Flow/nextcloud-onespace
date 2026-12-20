<script setup>
import { computed } from 'vue'
import { font, exportFont, arrowPath, freehand, textColor, textLayout } from './paint.js'
import { t } from '../shared/i18n.js'
import { ink } from './model.js'

const props = defineProps({
  item: { type: Object, required: true },
  editing: Boolean,
  exporting: Boolean,
  voted: Boolean,
})
const item = computed(() => props.item)
const line = computed(() => ['arrow', 'pen'].includes(item.value.type))
const path = computed(() => (item.value.type === 'arrow' ? arrowPath(item.value) : freehand(item.value)))
const fold = computed(() => Math.min(17, item.value.h / 7, item.value.w / 7))
const note = computed(() => {
  const { w, h } = item.value
  const r = Math.min(6, w / 4, h / 4)
  return `M${r} 0H${w - r}Q${w} 0 ${w} ${r}V${h - fold.value}L${w - fold.value} ${h}H${r}Q0 ${h} 0 ${h - r}V${r}Q0 0 ${r} 0Z`
})
const typeface = computed(() => (props.exporting ? exportFont : font))
const layout = computed(() => (props.editing ? null : textLayout(item.value, typeface.value)))
const color = computed(() => {
  const value = item.value.color
  if (props.exporting) return value
  if (value === '#566987') return 'var(--wb-sub)'
  return value === ink[0] ? 'var(--wb-ink)' : value
})
const labelColor = computed(() => {
  if (item.value.type === 'frame') return props.exporting ? ink[0] : 'var(--wb-ink)'
  return item.value.type === 'text' ? color.value : textColor(item.value.color)
})
const votes = computed(() => Object.keys(item.value.votes).length)
const voteDescription = computed(() => {
  if (props.exporting || !votes.value) return undefined
  const args = { count: votes.value }
  return props.voted ? t('Stemmen: {count}, inclusief jouw stem', args) : t('Stemmen: {count}', args)
})
</script>
<template>
  <g :transform="'translate(' + item.x + ' ' + item.y + ')'" :aria-description="voteDescription">
    <g v-if="line" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path v-if="!exporting" :d="path" stroke="transparent" stroke-width="16" pointer-events="stroke" />
      <path :d="path" :stroke="color" :stroke-width="item.type === 'pen' ? 3 : 3.5" />
    </g>
    <g v-else-if="item.type === 'frame'">
      <rect y="3" :width="item.w" :height="item.h" rx="19" fill="#263d65" opacity=".055" pointer-events="none" />
      <rect
        :width="item.w"
        :height="item.h"
        rx="19"
        :fill="exporting ? '#ffffff' : 'var(--wb-paper)'"
        pointer-events="none"
      />
      <rect
        :width="item.w"
        :height="item.h"
        rx="19"
        fill="none"
        :stroke="exporting ? '#d9e0ed' : 'var(--wb-line)'"
        stroke-width="1.5"
      />
      <rect :width="item.w" :height="Math.min(59, item.h)" rx="17" :fill="item.color" fill-opacity=".065" />
      <rect v-if="item.w > 30 && item.h > 42" x="19" y="18" width="7" height="24" rx="3.5" :fill="item.color" />
    </g>
    <g v-else-if="item.type === 'note'">
      <path :d="note" transform="translate(0 4)" fill="#193561" opacity=".055" />
      <path :d="note" transform="translate(0 2)" fill="#193561" opacity=".08" />
      <path :d="note" :fill="item.color" stroke="#1b2840" stroke-opacity=".04" />
      <path :d="'M' + [item.w - fold, item.h] + 'v-' + fold + 'h' + fold + 'Z'" fill="#172339" opacity=".14" />
    </g>
    <rect v-else-if="item.type === 'text'" :width="item.w" :height="item.h" fill="transparent" />
    <g
      v-else
      :fill="item.color"
      :stroke="textColor(item.color)"
      stroke-opacity=".12"
      stroke-width="2"
      stroke-linejoin="round"
    >
      <ellipse v-if="item.type === 'ellipse'" :cx="item.w / 2" :cy="item.h / 2" :rx="item.w / 2" :ry="item.h / 2" />
      <polygon
        v-else-if="item.type === 'diamond'"
        :points="[item.w / 2, 0, item.w, item.h / 2, item.w / 2, item.h, 0, item.h / 2].join(' ')"
      />
      <rect v-else :width="item.w" :height="item.h" :rx="item.h <= 50 ? item.h / 2 : 16" />
    </g>
    <text
      v-if="layout"
      :font-family="typeface"
      :font-size="layout.size"
      :font-weight="item.bold ? 700 : 400"
      :text-anchor="layout.anchor"
      :fill="labelColor"
      pointer-events="none"
      ><tspan v-for="(row, index) in layout.lines" :key="index" :x="layout.x" :y="layout.y + index * layout.step">{{
        row
      }}</tspan></text
    >
    <g
      v-if="votes"
      :transform="'translate(8 ' + Math.max(3, item.h - 32) + ')'"
      pointer-events="none"
      :color="voted ? '#fff' : '#24416a'"
    >
      <rect
        :width="votes > 99 ? 65 : 52"
        height="25"
        rx="12.5"
        :fill="voted ? '#155fc4' : '#fff'"
        :stroke="voted ? '#155fc4' : '#afc2d7'"
      />
      <path
        d="M11 11H7v9h4zm0 0 4-6q3 0 2 4l-.3 1H21q2 0 1.5 2l-1.6 6Q20.5 20 19 20h-8"
        stroke="currentColor"
        stroke-width="1.7"
        stroke-linejoin="round"
        :fill="voted ? 'currentColor' : 'none'"
      />
      <text
        :x="votes > 99 ? 42 : 35"
        y="17.5"
        :font-family="typeface"
        font-size="15"
        font-weight="700"
        fill="currentColor"
        text-anchor="middle"
        >{{ votes }}</text
      >
    </g>
    <g v-if="item.locked && !exporting" :transform="'translate(' + (item.w - 8) + ' 6)'" pointer-events="none">
      <circle r="11" fill="#263951" />
      <rect x="-5" y="-1.5" width="10" height="8" rx="2" fill="#fff" />
      <path d="M-3 -1.5v-2a3 3 0 0 1 6 0v2" stroke-width="1.5" fill="none" stroke="#fff" />
    </g>
  </g>
</template>
