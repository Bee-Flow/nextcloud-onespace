<script setup>
import { navigation } from './nextcloud.js'
import { panelEntry, requestDraft } from './workspace-panel.js'
const props = defineProps({ kind: { type: String, required: true }, name: String, href: String, compact: Boolean })
const panel = panelEntry(navigation)
const label = panel?.actions?.[props.kind]
</script>
<template>
  <button
    v-if="label"
    type="button"
    class="wp-assistant-action"
    :class="{ 'wp-assistant-compact': compact }"
    :title="label"
    :aria-label="compact ? label + ' · ' + name : label"
    @click="requestDraft(props.kind, props.name, props.href)"
  >
    <img class="wp-assistant-logo" :src="panel.icon" alt="" />
    <span v-if="!compact">{{ panel.name }}</span>
  </button>
</template>
