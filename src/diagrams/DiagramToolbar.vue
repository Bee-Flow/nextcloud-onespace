<script setup>
import { ref } from 'vue'
import {
  Undo2,
  Redo2,
  MousePointer2,
  Hand,
  Waypoints,
  Grid3X3,
  Shapes,
  PanelRight,
  Download,
  FileCode2,
  FileImage,
  FileBox,
  FileChartColumn,
  Copy,
  Trash2,
} from '@lucide/vue'
import { t } from '../shared/i18n.js'
import LayoutMenu from './LayoutMenu.vue'
import ToolButton from './ToolButton.vue'

const props = defineProps({ editor: { type: Object, required: true }, shelf: Boolean, panel: Boolean })
const editor = props.editor
const emit = defineEmits(['shelf', 'panel', 'download', 'focus', 'fit'])
const menu = ref(false)
const exportButton = ref(null)
const formats = [
  ['drawio', t('Draw.io · alle pagina’s'), FileBox],
  ['vsdx', t('Visio (.vsdx) · alle pagina’s'), FileChartColumn],
  ['graphml', t('GraphML · huidige pagina'), Waypoints],
  ['svg', t('SVG · huidige pagina'), FileCode2],
  ['png', t('PNG · huidige pagina'), FileImage],
]
function tool(value) {
  editor.tool = value
  emit('focus')
}
function exportPage(format) {
  hide()
  emit('download', format)
}
function dismiss(event) {
  if (!event.currentTarget.contains(event.relatedTarget)) menu.value = false
}
function hide() {
  menu.value = false
  exportButton.value?.$el.focus()
}
</script>
<template>
  <div class="od-toolbar" role="group" :aria-label="t('Diagramgereedschap')">
    <div class="od-tools">
      <ToolButton
        v-if="editor.editable"
        :icon="Shapes"
        :name="t('Bibliotheek')"
        :aria-pressed="shelf"
        caption
        @click="$emit('shelf')"
      />
      <span v-if="editor.editable" class="od-separator" />
      <ToolButton
        class="od-active"
        :icon="MousePointer2"
        :name="t('Selecteren')"
        :aria-pressed="editor.tool === 'select'"
        @click="tool('select')"
      />
      <ToolButton
        class="od-active"
        :icon="Hand"
        :name="t('Canvas verschuiven')"
        :aria-pressed="editor.tool === 'pan'"
        @click="tool('pan')"
      />
      <ToolButton
        v-if="editor.editable"
        class="od-active"
        :icon="Waypoints"
        :name="t('Verbinden')"
        aria-keyshortcuts="C"
        :aria-pressed="editor.tool === 'connect'"
        caption
        @click="tool(editor.tool === 'connect' ? 'select' : 'connect')"
      />
      <span class="od-separator" />
      <template v-if="editor.editable">
        <ToolButton :icon="Undo2" :name="t('Ongedaan maken')" :disabled="!editor.canUndo" @click="editor.history()" />
        <ToolButton
          :icon="Redo2"
          :name="t('Opnieuw uitvoeren')"
          :disabled="!editor.canRedo"
          @click="editor.history(true)"
        />
        <span class="od-separator" />
        <ToolButton
          class="od-selection-action"
          :icon="Copy"
          :name="t('Selectie dupliceren')"
          :disabled="!editor.selected.some((item) => item.type)"
          @click="editor.paste(true)"
        />
        <ToolButton
          class="od-selection-action"
          :icon="Trash2"
          :name="t('Selectie verwijderen')"
          :disabled="!editor.selection.length"
          @click="editor.remove()"
        />
        <span class="od-separator" />
      </template>
      <ToolButton
        :icon="Grid3X3"
        :name="t('Raster en uitlijnen')"
        :aria-pressed="editor.grid"
        @click="editor.grid = !editor.grid"
      />
    </div>
    <LayoutMenu v-if="editor.editable" :editor="editor" @fit="$emit('fit')" />
    <ToolButton :icon="PanelRight" :name="t('Eigenschappen')" :aria-pressed="panel" caption @click="$emit('panel')" />
    <div class="od-export" @focusout="dismiss" @keydown.esc.stop="hide">
      <ToolButton
        ref="exportButton"
        :icon="Download"
        :name="t('Exporteren')"
        :aria-expanded="menu"
        caption
        @click="menu = !menu"
      />
      <div v-if="menu" class="od-export-list">
        <button v-for="[type, name, icon] in formats" :key="type" @click="exportPage(type)">
          <component :is="icon" :size="17" />{{ name }}
        </button>
      </div>
    </div>
  </div>
</template>
