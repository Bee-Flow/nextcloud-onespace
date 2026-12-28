<script setup>
import { Check, Plus } from '@lucide/vue'
import { useId } from 'vue'
import { t } from '../../shared/i18n.js'

defineProps({ children: { type: Array, required: true }, readOnly: Boolean, busy: Boolean, changed: Boolean })
const emit = defineEmits(['toggle', 'open', 'addChild'])
const heading = useId()
</script>

<template>
  <section v-if="children.length || !readOnly" class="wt-editor-section wt-subtasks" :aria-labelledby="heading">
    <h3 :id="heading">{{ t('Subtaken') }}</h3>
    <ul v-if="children.length" role="list">
      <li v-for="child in children" :key="child.key" class="wt-child">
        <button
          type="button"
          :aria-pressed="child.done"
          :disabled="child.readOnly || busy"
          class="wt-check"
          :aria-label="
            child.done ? t('Heropen {title}', { title: child.title }) : t('Voltooi {title}', { title: child.title })
          "
          @click="emit('toggle', child)"
        >
          <Check />
        </button>
        <button type="button" class="wt-child-open" :disabled="changed || busy" @click="emit('open', child)">
          {{ child.title }}
        </button>
      </li>
    </ul>
    <button v-if="!readOnly" data-wt-field="child" type="button" :disabled="changed || busy" @click="emit('addChild')">
      <Plus />{{ t('Subtaak toevoegen') }}
    </button>
    <small v-if="changed">{{ t('Sla je wijzigingen op voordat je een subtaak opent.') }}</small>
  </section>
</template>
