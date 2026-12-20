<script setup>
import { computed } from 'vue'
import { bounds, drawOrder, intersects } from './geometry.js'
import { resolveLink } from './connections.js'
import BoardItem from './BoardItem.vue'

const props = defineProps({
  items: { type: Array, required: true },
  frame: Object,
  padding: { type: Number, default: 24 },
})
const scene = computed(() => {
  const index = new Map(props.items.map((item) => [item.id, item]))
  return props.items
    .filter((item) => item.type !== 'comment')
    .map((item) => resolveLink(item, index))
    .filter((item) => !props.frame || intersects(props.frame, item))
    .sort(drawOrder)
})
const box = computed(() => {
  const area = bounds(props.frame ? [props.frame] : scene.value, props.padding)
  return area ? [area.x, area.y, area.w, area.h].join(' ') : '0 0 1 1'
})
</script>
<template>
  <svg :viewBox="box" class="wb-preview" aria-hidden="true" focusable="false">
    <BoardItem v-for="item in scene" :key="item.id" :item="item" exporting />
  </svg>
</template>
