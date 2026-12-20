<script setup>
import { Plus } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { styles } from './catalog.js'
import { createPage } from './model.js'
import { fromTemplate } from './templates.js'
import DiagramScene from './DiagramScene.vue'
const choices = styles.map((item) => ({ ...item, page: fromTemplate(createPage(), item.id) }))
defineEmits(['choose', 'dismiss'])
</script>
<template>
  <div class="od-picker-wrap">
    <section class="od-picker" :aria-label="t('Sjablonen')">
      <div class="od-row">
        <h3>{{ t('Begin met een sjabloon') }}</h3>
        <button class="od-alt" @click="$emit('dismiss')"><Plus :size="16" />{{ t('Leeg canvas') }}</button>
      </div>
      <div class="od-template-grid">
        <button v-for="choice in choices" :key="choice.id" @click="$emit('choose', choice.id)">
          <svg viewBox="0 0 1200 740" aria-hidden="true"><DiagramScene :page="choice.page" /></svg>
          <span>{{ choice.name }}</span>
        </button>
      </div>
    </section>
  </div>
</template>
