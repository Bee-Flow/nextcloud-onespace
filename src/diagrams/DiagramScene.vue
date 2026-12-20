<script setup>
import { computed } from 'vue'
import { pageRoutes } from './routing.js'
import ShapeNode from './ShapeNode.vue'
import ConnectorNode from './ConnectorNode.vue'
const props = defineProps({
  page: { type: Object, required: true },
  interactive: Boolean,
  selection: { type: Array, default: () => [] },
})
const lines = computed(() => pageRoutes(props.page))
const selected = computed(() => new Set(props.selection))
const lanes = computed(() => props.page.shapes.filter((item) => item.type === 'lane' || item.type === 'zone'))
const shapes = computed(() => props.page.shapes.filter((item) => item.type !== 'lane' && item.type !== 'zone'))
</script>
<template>
  <g stroke-linejoin="round" stroke-linecap="round">
    <ShapeNode v-for="item in lanes" :key="item.id" :item="item" :interactive="interactive" />
    <ConnectorNode
      v-for="link in page.connectors"
      :key="link.id"
      :item="link"
      :line="lines.get(link.id)"
      :interactive="interactive"
      :selected="selected.has(link.id)"
    />
    <ShapeNode v-for="item in shapes" :key="item.id" :item="item" :interactive="interactive" />
  </g>
</template>
