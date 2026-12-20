<script setup>
defineProps({
  name: { type: String, required: true },
  icon: { type: [Object, Function], required: true },
  caption: Boolean,
})
</script>
<template>
  <button type="button" class="od-button" :title="name" :aria-label="name">
    <component :is="icon" aria-hidden="true" :size="17" />
    <span v-if="caption" class="od-caption">{{ name }}</span>
  </button>
</template>
