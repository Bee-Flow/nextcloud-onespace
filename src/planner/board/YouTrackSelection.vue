<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../../shared/i18n.js'

defineProps({
  boards: { type: Array, required: true },
  sprints: { type: Array, default: null },
  pending: Boolean,
})
const boardId = defineModel('boardId', { type: String, required: true })
const sprintId = defineModel('sprintId', { type: String, required: true })
const emit = defineEmits(['retry'])
</script>

<template>
  <label v-if="boards.length">
    {{ t('YouTrack-bord') }}
    <select v-model="boardId" data-start>
      <option v-for="board in boards" :key="board.id" :value="board.id">{{ board.title }}</option>
    </select>
  </label>
  <p v-else data-start tabindex="-1">{{ t('Er zijn geen YouTrack-borden beschikbaar.') }}</p>
  <label v-if="sprints?.length">
    {{ t('Sprint') }}
    <select v-model="sprintId" :disabled="!!pending">
      <option value="" disabled>{{ t('Kies een sprint') }}</option>
      <option v-for="sprint in sprints" :key="sprint.id" :value="sprint.id">
        {{ sprint.title }}{{ sprint.archived ? ' · ' + t('gearchiveerd') : '' }}
      </option>
    </select>
  </label>
  <p v-else-if="sprints" class="pl-info">
    {{ t('Dit bord heeft geen sprints. Je importeert alleen de kolommen.') }}
  </p>
  <p v-if="pending" role="status">
    {{ sprints ? t('Voorbeeld maken…') : t('YouTrack-sprints ophalen…') }}
  </p>
  <div v-else-if="boardId && !sprints">
    <button type="button" class="pl-alt" @click="emit('retry')">{{ t('Opnieuw proberen') }}</button>
  </div>
</template>
