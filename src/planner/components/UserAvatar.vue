<script setup>
import { computed } from 'vue'
import { avatarColor, letter, usePlan } from '../model.js'
const props = defineProps({ uid: String, name: String, decorative: Boolean })
const p = usePlan()
const name = computed(() => props.name || p.nameOf(props.uid))
</script>
<template>
  <span
    class="pl-face"
    :style="{ '--pl-color': avatarColor(uid || name) }"
    :title="name"
    :role="decorative ? undefined : 'img'"
    :aria-label="decorative ? undefined : name"
    :aria-hidden="decorative || undefined"
    :data-initials="decorative ? letter(name) : undefined"
    >{{ decorative ? '' : letter(name) }}</span
  >
</template>
