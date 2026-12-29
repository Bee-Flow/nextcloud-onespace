<script setup>
import { Check } from '@lucide/vue'
import { themeIds } from '../../shared/theme.js'

defineProps({ label: { type: String, required: true }, disabled: Boolean })
const theme = defineModel({ type: String, required: true })
</script>
<template>
  <fieldset class="wp-themes" :disabled="disabled">
    <legend>{{ label }}</legend>
    <div class="wp-theme-grid">
      <label v-for="id in themeIds" :key="id" class="wp-theme-choice" :data-palette="id">
        <input v-model="theme" type="radio" name="wp-theme" :value="id" />
        <svg class="wp-theme-preview" viewBox="0 0 144 54" preserveAspectRatio="none" aria-hidden="true">
          <g fill="white">
            <circle cx="9" cy="7" r="3.5" />
            <rect x="16" y="5.5" width="21" height="3" rx="1.5" opacity=".8" />
            <rect x="51" y="3.5" width="42" height="7" rx="2" opacity=".92" />
            <circle cx="135" cy="7" r="3.5" opacity=".8" />
          </g>
          <path fill="var(--wp-paper)" d="M0 14h144v40H0z" />
          <path fill="var(--wp-select)" d="M17 14h127v40H17z" />
          <path fill="var(--wp-paper)" opacity=".55" d="M17 14h109C104 35 65 21 46 54H17z" />
          <rect fill="var(--wp-base)" x="5" y="19" width="7" height="7" rx="2" />
          <path stroke="var(--wp-dim)" stroke-width="5" opacity=".45" d="M6 34h5M6 45h5" />
          <rect fill="var(--wp-ink)" x="26" y="22" width="38" height="4" rx="2" opacity=".75" />
          <rect fill="var(--wp-base)" x="111" y="20" width="24" height="8" rx="3" />
          <rect fill="var(--wp-paper)" x="26" y="34" width="109" height="28" rx="4" />
          <path stroke="var(--wp-base)" stroke-width="5" d="M32 41h6M32 50h6" />
          <path
            stroke="var(--wp-dim)"
            stroke-width="3"
            stroke-linecap="round"
            opacity=".42"
            d="M44 41h39M44 50h26M112 41h15M112 50h15"
          />
        </svg>
        <span class="wp-theme-name">
          {{ id[0].toUpperCase() + id.slice(1) }}
          <span class="wp-theme-mark" aria-hidden="true"><Check v-if="theme === id" :size="13" /></span>
        </span>
      </label>
    </div>
  </fieldset>
</template>
