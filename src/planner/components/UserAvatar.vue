<script setup>
import { computed } from 'vue'
import { avatarColor, letter, usePlan } from '../model.js'
const props = defineProps({ uid: String, name: String })
const p = usePlan()
const name = computed(() => props.name || p.nameOf(props.uid))
</script>
<template>
  <span
    class="pl-face"
    :style="{ '--pl-color': avatarColor(uid || name) }"
    :title="name"
    role="img"
    :aria-label="name"
    >{{ letter(name) }}</span
  >
</template>
