<script setup>
import { UserRound } from '@lucide/vue'

defineProps({ user: { type: Object, required: true } })
</script>
<template>
  <span class="oe-person">
    <UserRound aria-hidden="true" />
    <span>
      <bdi>{{ user.label }}</bdi>
      <small v-if="user.uid !== user.label"
        ><bdi>{{ user.uid }}</bdi></small
      >
    </span>
  </span>
</template>
