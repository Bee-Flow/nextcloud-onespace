<script setup>
import { computed, ref } from 'vue'
import { Coffee, Check } from '@lucide/vue'
import { t } from '../../shared/i18n.js'
import { fmtPoints } from '../model.js'

defineProps({ mine: { type: String, default: null }, busy: Boolean })
const emit = defineEmits(['vote'])
const heading = ref()
defineExpose({ focus: () => heading.value?.focus() })
const choices = ['0', '0.5', '1', '2', '3', '5', '8', '13', '21', '34', '55', '89', '?', 'coffee']
const deck = defineModel({ type: String, required: true })
const numbers = computed(() =>
  deck.value === 'fibonacci' ? choices : ['0', '0.5', '1', '2', '3', '5', '8', '13', '20', '40', '100', '?', 'coffee'],
)
const valueText = (v) => (v === 'coffee' ? t('Pauze') : v === '?' ? t('Onzeker') : fmtPoints(Number(v)))
</script>

<template>
  <section class="pl-hand">
    <div class="pl-line">
      <h3 ref="heading" tabindex="-1">{{ mine !== null ? t('Je stem is vastgelegd') : t('Kies je schatting') }}</h3>
      <select v-model="deck" :aria-label="t('Kaartenset')">
        <option value="fibonacci">{{ t('Fibonacci') }}</option>
        <option value="modified">{{ t('Aangepaste reeks') }}</option>
      </select>
    </div>
    <p class="pl-muted">
      {{
        mine !== null
          ? t('Je kunt je keuze nog wijzigen.')
          : t('Je keuze blijft verborgen tot de stemmen worden onthuld.')
      }}
    </p>
    <div class="pl-vote-deck">
      <button
        v-for="option in numbers"
        type="button"
        :key="option"
        class="pl-playing-card"
        :disabled="busy"
        :aria-pressed="mine === option"
        :aria-label="t('Stem {value}', { value: valueText(option) })"
        :title="valueText(option)"
        @click="emit('vote', option)"
      >
        <Coffee v-if="option === 'coffee'" /><template v-else>{{ option === '?' ? '?' : valueText(option) }}</template>
        <Check v-if="mine === option" class="pl-vote-check" />
      </button>
    </div>
    <p class="pl-muted" role="status" v-if="mine !== null">
      {{ t('Jouw stem · {value}', { value: valueText(mine) }) }}
    </p>
  </section>
</template>
