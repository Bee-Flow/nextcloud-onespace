<script setup>
defineProps({ label: { type: String, required: true }, shortcut: String, icon: [Object, Function] })
</script>
<template>
  <button
    type="button"
    class="wb-button"
    :class="{ 'wb-icon-only': icon && !$slots.default }"
    :title="shortcut ? label + ' (' + shortcut + ')' : label"
    :aria-label="label"
  >
    <component :is="icon" v-if="icon" aria-hidden="true" />
    <slot />
  </button>
</template>
