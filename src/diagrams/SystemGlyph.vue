<script setup>
import { computed } from 'vue'
import { glyphStyle } from './icons.js'
const props = defineProps({
  name: { type: String, required: true },
  size: { type: Number, default: 40 },
  plain: Boolean,
})
const style = computed(() => glyphStyle(props.name, props.plain))
</script>
<template>
  <svg v-if="style" :width="size" :height="size" viewBox="0 0 48 48" aria-hidden="true">
    <rect v-if="!plain" width="48" height="48" rx="12" :fill="style.background" />
    <path
      :d="style.path"
      :transform="style.transform"
      :fill="style.fill"
      :stroke="style.stroke"
      stroke-width="1.8"
      stroke-linejoin="round"
      stroke-linecap="round"
    />
  </svg>
</template>
