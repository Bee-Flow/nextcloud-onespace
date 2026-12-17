<script setup>
import { t } from '../../shared/i18n.js'
import { Check, Ban } from '@lucide/vue'
import { palette } from '../model.js'
defineProps({ optional: Boolean })
const value = defineModel()
</script>
<template>
  <div class="pl-colors" role="group" :aria-label="t('Kleur')">
    <button
      v-if="optional"
      type="button"
      class="pl-icon"
      :title="t('Geen kleur')"
      :aria-label="t('Geen kleur')"
      :aria-pressed="!value"
      @click="value = ''"
    >
      <Ban />
    </button>
    <button
      v-for="(c, i) in palette"
      :key="c"
      :data-color="c"
      type="button"
      :style="{ backgroundColor: c }"
      :aria-label="
        [
          t('Blauw'),
          t('Lichtblauw'),
          t('Turkoois'),
          t('Groen'),
          t('Olijf'),
          t('Geel'),
          t('Oranje'),
          t('Rood'),
          t('Roze'),
          t('Paars'),
          t('Indigo'),
          t('Grijs'),
        ][i]
      "
      :aria-pressed="value?.toLowerCase() === c"
      @click="value = c"
    >
      <Check v-if="value?.toLowerCase() === c" :size="15" aria-hidden="true" />
    </button>
    <input
      type="color"
      :value="value || palette[0]"
      :aria-label="t('Aangepaste kleur')"
      :title="t('Aangepaste kleur')"
      @input="value = $event.target.value"
    />
  </div>
</template>
