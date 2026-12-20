<script setup>
import { ref } from 'vue'
import { Network, ArrowRight, ArrowDown, LayoutGrid } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { layoutPage } from './layout.js'
import ToolButton from './ToolButton.vue'

const props = defineProps({ editor: { type: Object, required: true } })
const emit = defineEmits(['fit'])
const menu = ref(false)
const trigger = ref(null)
const modes = [
  ['horizontal', t('Van links naar rechts'), ArrowRight],
  ['vertical', t('Van boven naar beneden'), ArrowDown],
  ['grid', t('In een raster'), LayoutGrid],
]
function dismiss(event) {
  if (!event.currentTarget.contains(event.relatedTarget)) menu.value = false
}
function hide() {
  menu.value = false
  trigger.value?.$el.focus()
}
function run(value) {
  const editor = props.editor
  hide()
  try {
    if (editor.replace(layoutPage(editor.page, value), [])) emit('fit')
  } catch (error) {
    editor.notice = error.message
  }
}
</script>
<template>
  <div class="od-export" @focusout="dismiss" @keydown.esc.stop="hide">
    <ToolButton
      ref="trigger"
      :icon="Network"
      :name="t('Automatisch indelen')"
      :aria-expanded="menu"
      :disabled="editor.page.shapes.length < 2"
      caption
      @click="menu = !menu"
    />
    <div v-if="menu" class="od-export-list od-layout-menu">
      <h4>{{ t('Hele pagina indelen') }}</h4>
      <button v-for="[type, name, icon] in modes" :key="type" @click="run(type)">
        <component :is="icon" :size="17" />{{ name }}
      </button>
      <p class="od-hint">{{ t('Groepen blijven bij elkaar. De pagina groeit mee als dat nodig is.') }}</p>
    </div>
  </div>
</template>
