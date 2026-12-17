<script setup>
import { Check, Plus } from '@lucide/vue'
import { t } from '../shared/i18n.js'

defineProps({ children: { type: Array, required: true }, readOnly: Boolean, busy: Boolean, changed: Boolean })
const emit = defineEmits(['toggle', 'open', 'addChild'])
</script>
<template>
  <div class="wt-subtasks" v-if="children.length || !readOnly">
    <strong>{{ t('Subtaken') }}</strong>
    <div v-for="child in children" class="wt-child" :key="child.key">
      <button
        type="button"
        :aria-pressed="child.done"
        :disabled="child.readOnly || busy"
        class="wt-check"
        :aria-label="child.done ? t('Heropen subtaak') : t('Voltooi subtaak')"
        @click="emit('toggle', child)"
      >
        <Check />
      </button>
      <button type="button" class="wt-child-open" :disabled="changed || busy" @click="emit('open', child)">
        {{ child.title }}
      </button>
    </div>
    <button v-if="!readOnly" data-wt-field="child" type="button" :disabled="changed || busy" @click="emit('addChild')">
      <Plus />{{ t('Subtaak toevoegen') }}
    </button>
    <small v-if="changed">{{ t('Sla je wijzigingen op voordat je een subtaak opent.') }}</small>
  </div>
</template>
