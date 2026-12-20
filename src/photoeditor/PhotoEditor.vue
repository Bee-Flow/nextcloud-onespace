<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, ref, watch } from 'vue'
import {
  Check,
  Columns2,
  Crop,
  Download,
  Palette,
  Redo2,
  Sparkles,
  RotateCcw,
  Shield,
  SlidersHorizontal,
  Type,
  Undo2,
  X,
} from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { clamp } from './geometry.js'
import { hasColorEdits } from './model.js'
import { usePhoto } from './usePhoto.js'
import PhotoStage from './PhotoStage.vue'
import PhotoFrame from './PhotoFrame.vue'
import RetouchPanel from './retouch/RetouchPanel.vue'
import PhotoAdjust from './PhotoAdjust.vue'
import PhotoFilters from './PhotoFilters.vue'
import PhotoText from './PhotoText.vue'
import PhotoExport from './PhotoExport.vue'
import './editor.css'
import './stage.css'
import './controls.css'

const props = defineProps({ active: Boolean, source: Blob, filename: String, readOnly: Boolean })
const emit = defineEmits(['dirty', 'ready', 'error'])
const {
  image,
  model,
  preview,
  message,
  status,
  history,
  tool,
  compare,
  busy,
  locked,
  pending,
  ratio,
  retouch,
  selection,
  caption,
  apply,
  cancel,
  select,
  switchTool,
  saved,
  context,
  execute,
  edit,
  serialize,
} = usePhoto(props, emit)
defineExpose({ saved, context, execute, serialize: () => serialize() })

const tools = [
  ['adjust', SlidersHorizontal, t('Aanpassen')],
  ['filters', Palette, t('Filters')],
  ['crop', Crop, t('Bijsnijden')],
  ['retouch', Sparkles, t('Retouche')],
  ['text', Type, t('Tekst')],
  ['redact', Shield, t('Afschermen')],
]
const retouchActions = {
  heal: t('Slim vullen toepassen'),
  erase: t('Selectie wissen uit foto'),
  blur: t('Selectie vervagen'),
  mosaic: t('Selectie pixeleren'),
  color: t('Vullen met kleur'),
}
const applyLabels = {
  get retouch() {
    return retouchActions[retouch.options.effect]
  },
  crop: t('Bijsnijden'),
  text: t('Tekst toevoegen'),
  redact: t('Afschermen'),
}
const showApply = computed(() => Object.hasOwn(applyLabels, tool.value))
const panel = ref(null)
const unready = computed(() => tool.value === 'retouch' && (!retouch.result || retouch.before || retouch.drawing))
function undo() {
  if (!pending.value) edit('photo.undo')
  else if (tool.value === 'retouch' && !retouch.redaction) retouch.undo()
  else cancel()
}
function fill() {
  compare.value = false
  retouch.fromRedact(selection.value)
}
watch(tool, () => panel.value?.scrollTo(0, 0), { flush: 'post' })
watch(
  message,
  (value) => {
    if (value) panel.value?.scrollTo(0, 0)
  },
  { flush: 'post' },
)

function place({ x, y }) {
  caption.value = {
    ...caption.value,
    x: clamp(x, 0, model.value.width - 1),
    y: clamp(y, 0, model.value.height - caption.value.size),
  }
}
function commitNumber(event, key) {
  if (key !== 'enter' && !(key === 's' && (event.ctrlKey || event.metaKey))) return
  // Number fields commit on change. Flush before the enclosing document
  // handles Save, including a pending crop or privacy mask.
  event.target.blur()
  if (key === 'enter') {
    event.preventDefault()
    event.target.focus({ preventScroll: true })
  }
}
function previewShortcut(event, key) {
  if (
    key === 'enter' &&
    tool.value === 'retouch' &&
    pending.value &&
    !unready.value &&
    event.target.matches('.pe-viewport')
  ) {
    apply()
    return true
  }
  if (key !== 'escape') return false
  if (compare.value) compare.value = false
  else if (pending.value) cancel()
  else return false
  return true
}
function shortcuts(event) {
  if (locked.value || !model.value || event.isComposing || event.defaultPrevented) return
  const key = event.key.toLowerCase()
  if (event.target.type === 'number') commitNumber(event, key)
  if (previewShortcut(event, key)) {
    event.preventDefault()
    return
  }
  if (event.target.closest('input:not([type=range]),textarea,select,[contenteditable=true]')) return
  if (
    key === 'b' &&
    !event.altKey &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.repeat &&
    !pending.value &&
    hasColorEdits(model.value)
  ) {
    compare.value = !compare.value
    event.preventDefault()
    return
  }
  if (!(event.ctrlKey || event.metaKey) || event.altKey || !['y', 'z'].includes(key)) return
  event.preventDefault()
  event.stopPropagation()
  const redo = key === 'y' || event.shiftKey
  if (pending.value) {
    if (!redo) undo()
    return
  }
  edit(redo ? 'photo.redo' : 'photo.undo')
}
async function download(options, name) {
  message.value = ''
  try {
    const blob = await serialize(options)
    if (!props.active || props.readOnly) return
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = name
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  } catch (error) {
    message.value = error.message
  }
}
</script>

<template>
  <div class="pe-editor" :aria-label="t('Fotobewerker')" role="region" @keydown="shortcuts">
    <div v-if="!model" class="pe-loading" role="status">{{ message || t('Foto laden…') }}</div>
    <div v-else class="pe-layout" :class="{ 'pe-view-only': readOnly }">
      <div v-if="!readOnly" class="pe-top">
        <div class="pe-group-actions">
          <button
            type="button"
            :disabled="locked || (!pending && !status.canUndo)"
            class="pe-icon"
            :title="t('Ongedaan maken')"
            :aria-label="t('Ongedaan maken')"
            @click="undo"
          >
            <Undo2 />
          </button>
          <button
            type="button"
            :disabled="locked || pending || !status.canRedo"
            class="pe-icon"
            :title="t('Opnieuw uitvoeren')"
            :aria-label="t('Opnieuw uitvoeren')"
            @click="edit('photo.redo')"
          >
            <Redo2 />
          </button>
          <button
            type="button"
            :disabled="locked || pending || !status.changed"
            :title="t('Alle bewerkingen herstellen')"
            :aria-label="t('Alle bewerkingen herstellen')"
            @click="edit('photo.reset')"
          >
            <RotateCcw /><span>{{ t('Herstellen') }}</span>
          </button>
        </div>
        <div class="pe-group-actions">
          <button
            type="button"
            :disabled="locked || pending || !hasColorEdits(model)"
            :aria-pressed="compare"
            :title="t('Vergelijk kleuren met behoud van uitsnede en afschermingen')"
            @click="compare = !compare"
          >
            <Columns2 />{{ t('Vergelijken') }}
          </button>
          <button
            type="button"
            class="pe-secondary"
            :disabled="locked"
            :aria-pressed="tool === 'export'"
            @click="switchTool(tool === 'export' ? 'adjust' : 'export')"
          >
            <Download />{{ t('Exporteren') }}
          </button>
        </div>
      </div>

      <PhotoStage
        :image="image"
        :model="preview"
        :sample="!source"
        :active="active"
        :locked="locked"
        :compare="compare"
        :tool="tool"
        :selection="selection"
        :ratio="ratio"
        :retouch="retouch"
        :caption="caption"
        @select="select"
        @place="place"
        @error="message = $event"
      />
      <div class="pe-inspector" v-if="!readOnly">
        <div class="pe-tools" role="group" :aria-label="t('Fotogereedschap')">
          <button
            type="button"
            v-for="[name, icon, label] in tools"
            :key="name"
            :title="label"
            :aria-label="label"
            :disabled="locked"
            :aria-pressed="tool === name"
            @click="switchTool(name)"
          >
            <component :is="icon" /><span>{{ label }}</span>
          </button>
        </div>
        <fieldset class="pe-panel" ref="panel" :disabled="locked">
          <div v-if="message" class="pe-alert" role="alert">
            <span>{{ message }}</span>
            <button type="button" class="pe-icon" :aria-label="t('Sluiten')" @click="message = ''"><X /></button>
          </div>
          <PhotoAdjust v-if="tool === 'adjust'" :model="model" :image="image" @edit="edit" @end="history.end()" />
          <PhotoFilters v-else-if="tool === 'filters'" :model="model" :image="image" @edit="edit" />
          <RetouchPanel v-else-if="tool === 'retouch'" :model="model" :state="retouch" />
          <PhotoFrame
            v-else-if="tool === 'crop' || tool === 'redact'"
            :selection="selection"
            :ratio="ratio"
            :model="model"
            :pending="pending"
            :redact="tool === 'redact'"
            :can-fill-last="!!retouch.recent"
            @fill="fill"
            @select="select"
            @ratio="ratio = $event"
            @edit="edit"
          />
          <PhotoText v-else-if="tool === 'text'" :model="model" :caption="caption" @caption="caption = $event" />
          <PhotoExport v-else :model="model" :filename="filename" :busy="busy" @download="download" />
        </fieldset>
        <div class="pe-apply" v-if="showApply">
          <button type="button" :disabled="locked" @click="pending ? cancel() : switchTool('adjust')">
            {{ t('Annuleren') }}
          </button>
          <button type="button" class="pe-primary" :disabled="locked || !pending || unready" @click="apply">
            <Check />{{ applyLabels[tool] }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
