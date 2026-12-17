<script setup>
import { computed } from 'vue'
import { types, priorities, states } from '../model.js'
const props = defineProps({ type: String, priority: String, state: String, text: Boolean })
const info = computed(() => types[props.type] || priorities[props.priority] || states[props.state] || types.task)
</script>
<template>
  <span
    class="pl-mark"
    :style="{ '--pl-color': info.color }"
    :title="info.label"
    :role="text ? undefined : 'img'"
    :aria-label="text ? undefined : info.label"
    ><component :is="info.icon" :size="16" aria-hidden="true" /><template v-if="text">{{ info.label }}</template></span
  >
</template>
