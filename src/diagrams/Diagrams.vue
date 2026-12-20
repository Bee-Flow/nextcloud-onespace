<script setup>
import { computed, ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { Plus, Minus, Maximize, Scan, X } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import DiagramToolbar from './DiagramToolbar.vue'
import ToolButton from './ToolButton.vue'
import StencilShelf from './StencilShelf.vue'
import InspectorPanel from './InspectorPanel.vue'
import DiagramCanvas from './DiagramCanvas.vue'
import TemplatePicker from './TemplatePicker.vue'
import { GraphStructureError } from './graphml.js'
import { readDiagram } from './import.js'
import { VisioSizeError } from './visioExport.js'
import { download, xmlBlob } from './export.js'
import { diagramContext, executeDiagram } from './commands.js'
import { visibleDiagramContext, pendingInput } from './visible.js'
import { useEditor } from './editor.js'
import { shortcut } from './shortcuts.js'
import './base.css'
import './panels.css'
import './canvas.css'
import './library.css'
import { glyphs } from './icons.js'

defineOptions({ name: 'DiagramEditor' })

const props = defineProps({
  active: Boolean,
  source: { type: Blob, default: null },
  filename: { type: String, default: 'Diagram.drawio' },
  readOnly: Boolean,
})
const emit = defineEmits(['ready', 'error', 'dirty', 'converted'])
const editor = useEditor(props, emit)
const root = ref(null)
const canvas = ref(null)
const shelf = ref(true)
const panel = ref(true)
const mobile = ref(false)
const dismissed = ref('')
const failed = ref('')
const showTemplates = computed(
  () => editor.editable && !editor.page.shapes.length && dismissed.value !== editor.page.id,
)
const summary = computed(() => {
  if (editor.tool === 'connect') return editor.single?.type ? t('Kies een doelvorm') : t('Kies een beginvorm')
  if (editor.selection.length) return t('{number} geselecteerd', { number: editor.selection.length })
  return t('{shapes} vormen · {links} verbindingen', {
    shapes: editor.page.shapes.length,
    links: editor.page.connectors.length,
  })
})
let observer
let stopped = false
let mode = ''
function resize(width) {
  if (width < 1) return
  const next = width < 760 ? 'narrow' : width < 1110 ? 'medium' : 'wide'
  if (next === mode) return
  mode = next
  mobile.value = mode === 'narrow'
  shelf.value = !mobile.value
  panel.value = mode === 'wide'
}
function toggleShelf() {
  shelf.value = !shelf.value
  if (shelf.value && mode !== 'wide') panel.value = false
}
function togglePanel() {
  panel.value = !panel.value
  if (panel.value && mode !== 'wide') shelf.value = false
}
function closePanels() {
  shelf.value = panel.value = false
}
function focus() {
  if (mobile.value) closePanels()
  canvas.value?.focus()
}
function insert(type, icon) {
  const fields = glyphs.has(icon) ? { icon, label: glyphs.get(icon).name } : {}
  editor.addShape(type, fields, canvas.value?.center())
  focus()
}
function begin(template) {
  if (template) editor.template(template)
  else dismissed.value = editor.page.id
  focus()
}
async function exportFile(format) {
  try {
    await download(editor, props.filename, format)
  } catch (error) {
    editor.notice = error instanceof VisioSizeError ? error.message : t('Het diagram kan niet worden geëxporteerd.')
  }
}
function key(event) {
  if (!props.active || !canvas.value) return
  if (mobile.value && event.key === 'Escape') closePanels()
  shortcut(editor, canvas.value, event)
}
watch(
  () => props.active,
  (active) => {
    if (!active) canvas.value?.cancel()
  },
)
watch(
  () => editor.page.id,
  async () => {
    await nextTick()
    root.value?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  },
)
onMounted(async () => {
  observer = new ResizeObserver(([entry]) => resize(entry.contentRect.width))
  observer.observe(root.value)
  resize(root.value.clientWidth)
  try {
    const document = await readDiagram(props.source, props.filename)
    if (!stopped) editor.initialize(document)
  } catch (error) {
    if (stopped) return
    failed.value =
      error instanceof GraphStructureError
        ? error.message
        : t('Kan dit diagram niet openen. Controleer het bestandsformaat, de grootte en de inhoud.')
    emit('error', failed.value)
  }
})
onBeforeUnmount(() => {
  stopped = true
  observer?.disconnect()
})
defineExpose({
  async serialize() {
    if (!editor.ready) throw Error(t('Het diagram is nog niet klaar.'))
    return xmlBlob(editor.pages)
  },
  saved: editor.saved,
  context: () => (props.active ? diagramContext(editor) : { ready: false }),
  visibleContext: () => (props.active ? visibleDiagramContext(editor, root.value, canvas.value) : { ready: false }),
  async execute(command, args) {
    if (!props.active) return { ok: false, error: t('Dit diagram is niet actief.') }
    if (pendingInput(root.value, canvas.value)) return { ok: false, error: t('Rond de huidige bewerking eerst af.') }
    return executeDiagram(editor, command, args)
  },
})
</script>
<template>
  <section ref="root" class="os-diagrams" :aria-label="t('Diagrameditor')" @keydown="key">
    <template v-if="editor.ready">
      <DiagramToolbar
        :editor="editor"
        :shelf="shelf"
        :panel="panel"
        @shelf="toggleShelf"
        @panel="togglePanel"
        @focus="focus"
        @download="exportFile"
        @fit="canvas?.fit()"
      />
      <div class="od-body">
        <button
          v-if="mobile && ((shelf && editor.editable) || panel)"
          class="od-curtain"
          :aria-label="t('Zijpanelen sluiten')"
          @click="closePanels"
        />
        <StencilShelf :editor="editor" v-if="shelf && editor.editable" @insert="insert" @close="shelf = false" />
        <div class="od-stage">
          <DiagramCanvas ref="canvas" :editor="editor" />
          <TemplatePicker v-if="showTemplates" @choose="begin" @dismiss="begin()" />
          <div v-if="editor.notice" class="od-notice" role="alert">
            {{ editor.notice }}<ToolButton :icon="X" :name="t('Sluiten')" @click="editor.notice = ''" />
          </div>
        </div>
        <InspectorPanel v-if="panel" :editor="editor" @close="panel = false" />
      </div>
      <div class="od-foot">
        <div class="od-tabs" role="group" :aria-label="t('Pagina’s')">
          <button
            v-for="page in editor.pages"
            :key="page.id"
            :data-page="page.id"
            :aria-current="page.id === editor.page.id ? 'page' : null"
            :title="page.name"
            @click="editor.openPage(page.id)"
          >
            <span>{{ page.name }}</span>
          </button>
        </div>
        <ToolButton v-if="editor.editable" :icon="Plus" :name="t('Pagina toevoegen')" @click="editor.addPage()" />
        <div class="od-summary" role="status">{{ summary }}</div>
        <div class="od-zoom">
          <ToolButton
            v-if="editor.selected.some((item) => item.type)"
            :icon="Scan"
            :name="t('Inzoomen op selectie')"
            @click="canvas.zoomSelection()"
          />
          <ToolButton
            :icon="Minus"
            :name="t('Uitzoomen')"
            :disabled="canvas?.zoom <= 0.02"
            @click="canvas.zoomBy(1 / 1.2)"
          />
          <output>{{ Math.round((canvas?.zoom || 1) * 100) }}%</output>
          <ToolButton :icon="Plus" :name="t('Inzoomen')" :disabled="canvas?.zoom >= 4" @click="canvas.zoomBy(1.2)" />
          <ToolButton
            :icon="Maximize"
            :name="t('Pagina passend maken')"
            :aria-pressed="canvas?.fitted"
            @click="canvas.fit()"
          />
        </div>
      </div>
    </template>
    <p v-else role="status" class="od-loading">{{ failed || t('Diagram laden…') }}</p>
  </section>
</template>
