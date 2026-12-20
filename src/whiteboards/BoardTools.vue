<script setup>
import { computed, ref } from 'vue'
import { X } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { tools, shapes, chooseTool } from './tools.js'
import { defaultColor, ink, colors } from './model.js'
import BoardButton from './BoardButton.vue'

const props = defineProps({
  board: { type: Object, required: true },
  view: { type: Object, required: true },
  readOnly: Boolean,
  canComment: Boolean,
})
const { tool, palette, panel } = props.board
const options = ref(false)
const shape = computed(() => shapes.includes(tool.value))
const rail = computed(() => {
  const names = ['select', 'hand']
  if (props.readOnly) return names
  names.push('note', 'text', shape.value ? tool.value : 'rectangle', 'arrow', 'pen', 'frame')
  if (props.canComment) names.push('comment')
  return names
})
const available = computed(() => (['arrow', 'pen', 'text'].includes(tool.value) ? ink : colors))
function choose(name) {
  options.value = name !== tool.value || !options.value
  chooseTool(props.board, props.view, name)
}
function color(value) {
  palette.value[tool.value] = value
  options.value = false
  props.view.stage.value.focus({ preventScroll: true })
}
</script>
<template>
  <div class="wb-tools wb-box" role="group" :aria-label="t('Gereedschap')">
    <template v-for="name in rail" :key="name">
      <i v-if="name === 'note' || name === 'frame'" class="wb-divider"></i>
      <BoardButton
        :label="tools[name].label"
        :shortcut="tools[name].key"
        :aria-pressed="tool === name"
        :data-tool="name"
        @click="choose(name)"
      >
        <svg v-if="name === 'note'" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke-linejoin="round">
          <path
            d="M4.75 3.5H19c1 0 1.5.65 1.5 1.5v10l-6 6H5c-1 0-1.6-.6-1.6-1.6V5c0-.9.4-1.5 1.35-1.5Z"
            fill="#ffdf72"
            stroke="#996421"
            stroke-width="1.45"
          />
          <path d="M14.4 20.7v-4.1c0-1 .6-1.7 1.7-1.7h4" stroke="#996421" stroke-width="1.5" />
          <path d="M7.8 8h8.4m-8.4 3.4h5.7" stroke="#80561b" stroke-linecap="round" stroke-width="1.45" />
        </svg>
        <svg
          v-else-if="shapes.includes(name)"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          stroke-linejoin="round"
          stroke-width="1.5"
        >
          <rect x="2.5" y="3" width="13.5" height="13" rx="3" stroke="#2661bf" fill="#a6ccff" />
          <circle cx="15.8" cy="15.8" r="6" stroke="#7852b1" fill="#ddcaff" />
        </svg>
        <svg
          v-else-if="name === 'pen'"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="1.7"
        >
          <path d="M3 20.6c3-1.3 6.7.7 10.1-.1 2.2-.5 4.1-.8 7.3-.1" stroke="#ec7193" stroke-width="2.65" />
          <path
            d="m4.7 16.8 1.5-4 9.5-9.5a2.1 2.1 0 0 1 3 0l1 1a2.1 2.1 0 0 1 0 3l-9.5 9.5-4 1.5Z"
            stroke="currentColor"
          />
          <path d="m14 5 4 4" stroke="currentColor" />
        </svg>
        <component :is="tools[name].icon" v-else aria-hidden="true" />
        <span class="wb-hover-key" aria-hidden="true"
          >{{ tools[name].label }}<kbd>{{ tools[name].key }}</kbd></span
        >
      </BoardButton>
    </template>
  </div>
  <div
    v-if="!readOnly && options && !panel && !['select', 'hand', 'frame', 'comment'].includes(tool)"
    class="wb-tool-options wb-box"
  >
    <div class="wb-heading">
      <h3>{{ shape ? t('Vormen') : tools[tool].label }}</h3>
      <BoardButton :label="t('Sluiten')" :icon="X" @click="options = false" />
    </div>
    <div v-if="shape" class="wb-shape-picker">
      <BoardButton
        v-for="name in shapes"
        :key="name"
        :icon="tools[name].icon"
        :label="tools[name].label"
        :aria-pressed="tool === name"
        @click="chooseTool(board, view, name)"
      />
    </div>
    <div class="wb-swatches">
      <BoardButton
        v-for="value in available"
        :key="value"
        :label="t('Kleur {color}', { color: value })"
        :aria-pressed="(palette[tool] || defaultColor(tool)) === value"
        @click="color(value)"
      >
        <span :style="{ backgroundColor: value }"></span>
      </BoardButton>
    </div>
    <p v-if="tool === 'note'" class="wb-paste-hint">
      {{ t('Plak een lijst op het bord om meerdere notities te maken.') }}
    </p>
  </div>
</template>
