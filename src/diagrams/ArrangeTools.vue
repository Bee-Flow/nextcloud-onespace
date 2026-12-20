<script setup>
import {
  AlignHorizontalJustifyStart,
  AlignHorizontalJustifyCenter,
  AlignHorizontalJustifyEnd,
  AlignVerticalJustifyStart,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
  AlignHorizontalDistributeCenter,
  AlignVerticalDistributeCenter,
  BringToFront,
  SendToBack,
} from '@lucide/vue'
import { t } from '../shared/i18n.js'
import ToolButton from './ToolButton.vue'

defineProps({ total: { type: Number, required: true } })
defineEmits(['arrange'])
const tools = [
  ['back', t('Naar achtergrond'), SendToBack, 1],
  ['front', t('Naar voorgrond'), BringToFront, 1],
  ['horizontal', t('Horizontaal verdelen'), AlignHorizontalDistributeCenter, 3],
  ['vertical', t('Verticaal verdelen'), AlignVerticalDistributeCenter, 3],
  ['left', t('Links uitlijnen'), AlignHorizontalJustifyStart, 2],
  ['center', t('Horizontaal centreren'), AlignHorizontalJustifyCenter, 2],
  ['right', t('Rechts uitlijnen'), AlignHorizontalJustifyEnd, 2],
  ['top', t('Boven uitlijnen'), AlignVerticalJustifyStart, 2],
  ['middle', t('Verticaal centreren'), AlignVerticalJustifyCenter, 2],
  ['bottom', t('Onder uitlijnen'), AlignVerticalJustifyEnd, 2],
]
</script>
<template>
  <section class="od-settings">
    <h4>{{ t('Schikken') }}</h4>
    <div class="od-arrange">
      <ToolButton
        v-for="[action, name, icon, min] in tools"
        :key="action"
        :icon="icon"
        :name="name"
        :disabled="total < min"
        @click="$emit('arrange', action)"
      />
    </div>
  </section>
</template>
