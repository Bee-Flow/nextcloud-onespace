<script setup>
import { ArrowUpRight, LayoutTemplate, Plus } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { samples } from './templates.js'
import BoardButton from './BoardButton.vue'
import BoardPreview from './BoardPreview.vue'

defineEmits(['note', 'templates', 'workshop'])
</script>
<template>
  <div class="wb-intro">
    <svg viewBox="0 0 280 128" width="252" height="115" fill="none" aria-hidden="true">
      <g transform="translate(48 27) rotate(-13 39 38)">
        <path d="M4 0H72Q76 0 76 4V65L63 78H4Q0 78 0 74V4Q0 0 4 0Z" fill="#aedaff" />
        <path d="M63 78V67Q63 65 65 65H76" fill="#629bd9" />
        <path d="M15 22h39M15 34h27m-27 12h34" stroke="#487dc6" stroke-width="4" stroke-linecap="round" />
      </g>
      <g transform="translate(158 18) rotate(12 38 38)">
        <path d="M5 0H70Q75 0 75 5V64L62 77H5Q0 77 0 72V5Q0 0 5 0Z" fill="#ffb9cf" />
        <path d="M62 77V66Q62 64 64 64H75" fill="#d9789a" />
        <path d="m31 35 9 9 18-21" stroke="#bd517c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
      </g>
      <g transform="translate(98 29) rotate(4 42 43)">
        <path d="M5 0H79Q84 0 84 5V70L68 86H5Q0 86 0 81V5Q0 0 5 0Z" fill="#ffe17d" />
        <path d="M68 86V73Q68 70 71 70H84" fill="#e6ad3e" />
        <path
          d="M36 50c0-7-8-8-8-17a14 14 0 0 1 28 0c0 9-8 10-8 17Zm1 6h10m-8 6h6"
          stroke="#805519"
          stroke-linejoin="round"
          stroke-linecap="round"
          stroke-width="3.1"
        />
        <path d="M20 31h-5m13-13-4-4m36 4 4-4m0 17h5" stroke="#a16b20" stroke-linecap="round" stroke-width="3" />
      </g>
      <path
        d="M4 74c11-18 25-7 13 1C6 82 3 59 34 54l-9-5m9 5-6 10"
        stroke="#5870a7"
        stroke-width="2.3"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="m242 79 27 12-10 4 7 11-6 4-7-11-6 9Z"
        fill="#805ddd"
        stroke="#fff"
        stroke-width="2.5"
        stroke-linejoin="round"
      />
      <path d="m236 74-8-4m17-1 1-8m7 13 7-5" stroke="#957be1" stroke-width="2.7" stroke-linecap="round" />
    </svg>
    <h3>{{ t('Waar wil je beginnen?') }}</h3>
    <p>{{ t('Dubbelklik op een lege plek om daar een notitie te plaatsen.') }}</p>
    <div class="wb-intro-actions">
      <BoardButton :icon="Plus" class="wb-primary" :label="t('Notitie toevoegen')" @click="$emit('note')">{{
        t('Notitie toevoegen')
      }}</BoardButton>
      <BoardButton :icon="LayoutTemplate" :label="t('Sjabloon kiezen')" @click="$emit('templates')">{{
        t('Sjabloon kiezen')
      }}</BoardButton>
    </div>
    <div class="wb-starters">
      <button
        v-for="sample in samples.slice(0, 3)"
        :key="sample.name"
        type="button"
        class="wb-starter"
        @click="$emit('workshop', sample.name)"
      >
        <BoardPreview :items="sample.items" :padding="38" />
        <span>{{ sample.title }}<ArrowUpRight aria-hidden="true" /></span>
      </button>
    </div>
  </div>
</template>
