<script setup>
import { computed } from 'vue'
import { font, textLines } from './labels.js'
import NodeCaption from './NodeCaption.vue'
import { isContainer } from './containers.js'
import { paths, textBox } from './symbols.js'

const props = defineProps({ item: { type: Object, required: true }, interactive: Boolean })
const path = computed(() => paths(props.item.type, props.item.w, props.item.h))
const rich = computed(
  () => ['system', 'zone', 'heading'].includes(props.item.type) || props.item.icon || props.item.detail,
)
const label = computed(() => textLines(props.item.label, textBox(props.item), props.item.fontSize, props.item.bold))
</script>
<template>
  <g :transform="'translate(' + item.x + ' ' + item.y + ')'" :data-item="interactive ? item.id : null">
    <title>{{ item.detail ? item.label + ' · ' + item.detail : item.label }}</title>
    <path
      v-if="item.type === 'system' && item.fill !== 'none'"
      :d="path[0]"
      transform="translate(0 3)"
      fill="#233f69"
      fill-opacity=".07"
    />
    <rect
      v-if="interactive"
      :width="item.w"
      :height="isContainer(item) ? Math.min(48, item.h) : item.h"
      fill="transparent"
    />
    <path
      :d="path[0]"
      :stroke="item.stroke"
      :fill="item.fill"
      :pointer-events="isContainer(item) ? 'stroke' : null"
      :stroke-width="item.strokeWidth"
      :stroke-dasharray="item.dashed ? '7 5' : null"
    />
    <path v-if="path[1]" :d="path[1]" :stroke="item.stroke" fill="none" :stroke-width="item.strokeWidth" />
    <NodeCaption v-if="rich" :item="item" />
    <text
      v-else-if="item.label"
      :fill="item.color"
      :font-size="item.fontSize"
      :font-weight="item.bold ? 650 : 510"
      :font-family="font"
      text-anchor="middle"
      dominant-baseline="central"
    >
      <tspan v-for="(line, index) in label.lines" :key="index" :x="label.x" :y="label.y + index * label.step">{{
        line
      }}</tspan>
    </text>
  </g>
</template>
