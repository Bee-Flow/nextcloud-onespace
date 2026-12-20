<script setup>
import { computed } from 'vue'
import { font } from './labels.js'
const props = defineProps({
  item: { type: Object, required: true },
  line: { type: Object, required: true },
  interactive: Boolean,
  selected: Boolean,
})
const label = computed(() => props.line.caption)
</script>
<template>
  <g :data-item="interactive ? item.id : null" fill="none">
    <title v-if="item.label">{{ item.label }}</title>
    <path
      v-if="interactive"
      :d="line.path"
      :stroke="selected ? '#9cc7ff' : 'transparent'"
      :stroke-width="selected ? item.strokeWidth + 6 : 16"
    />
    <path
      :d="line.path"
      :stroke="item.stroke"
      :stroke-width="item.strokeWidth"
      :stroke-dasharray="item.dashed ? '7 5' : null"
    />
    <path v-if="line.arrows" :d="line.arrows" :fill="item.stroke" />
    <g v-if="item.label">
      <rect
        :x="line.label.x - label.width / 2 - 5"
        :y="line.label.y - label.height / 2 - 2"
        :width="label.width + 10"
        :height="label.height + 4"
        fill="#ffffff"
        rx="4"
      />
      <text
        fill="#445c78"
        font-size="15"
        font-weight="540"
        :font-family="font"
        text-anchor="middle"
        dominant-baseline="central"
      >
        <tspan v-for="(text, index) in label.lines" :key="index" :x="label.x" :y="label.y + index * label.step">{{
          text
        }}</tspan>
      </text>
    </g>
  </g>
</template>
