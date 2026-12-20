<script setup>
import { computed, nextTick, ref, shallowRef, useId, watch } from 'vue'
import { t } from '../shared/i18n.js'
import { glyphs } from './icons.js'
import { canHaveIcon, symbols } from './catalog.js'
import DiagramScene from './DiagramScene.vue'
import { center, handles, handlePoint } from './geometry.js'
import { choose, dragType, drop, nextObject, resizeTarget, useGestures } from './gestures.js'
import { pageRoutes } from './routing.js'
import { useViewport } from './viewport.js'

const props = defineProps({ editor: { type: Object, required: true } })
const editor = props.editor
const id = useId()
const svg = ref(null)
const viewport = ref(null)
const input = ref(null)
const editing = ref(null)
const {
  zoom,
  fitted,
  fit,
  zoomBy,
  zoomSelection,
  pinch,
  center: viewportCenter,
  wheel,
} = useViewport(editor, svg, viewport)
const { scene, area, guides, line, panning, start, progress, end, cancel, pending } = useGestures(editor, svg, viewport)
const candidate = shallowRef(null)
watch([() => editor.tool, () => editor.selection, () => editor.editable, pending], () => {
  candidate.value = null
  if (!editor.editable && editor.tool === 'connect') editor.tool = 'select'
})
function browse(direction) {
  if (pending.value) return
  const item = nextObject(editor, direction, candidate.value)
  if (!item) return
  if (editor.tool === 'connect') candidate.value = item
  else editor.select([item.id])
  svg.value
    .querySelector('[data-item="' + CSS.escape(item.id) + '"]')
    ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}
function confirmShape() {
  if (!candidate.value) browse(1)
  else choose(editor, candidate.value.id)
}
const busy = computed(() => Boolean(editing.value || pending.value))
const marked = computed(() => {
  const chosen = new Set(editor.selection)
  return scene.value.shapes.filter((item) => chosen.has(item.id))
})
const single = computed(() => editor.editable && editor.single?.type && marked.value[0])
const scale = computed(() => Math.min(3, 1 / zoom.value))
const origin = computed(() => {
  const shape = single.value
  const right = shape.x + shape.w
  const left = (scene.value.width - right) * zoom.value < 40 && shape.x * zoom.value >= 40
  const x = left ? shape.x - 27 / zoom.value : right + 27 / zoom.value
  return (
    'translate(' + x + ' ' + center(shape).y + ') scale(' + (left ? -1 : 1) / zoom.value + ' ' + 1 / zoom.value + ')'
  )
})
const bend = computed(() => {
  if (!editor.editable || editor.tool !== 'select' || !editor.single || editor.single.type) return null
  const link = scene.value.connectors.find((item) => item.id === editor.single.id)
  if (!link) return null
  const point = pageRoutes(scene.value).get(link.id).bend
  const offset = link.label ? Math.min(22, point.y / scale.value - 8) : 0
  return { ...point, offset }
})
const editingStyle = computed(() => {
  const item = editor.single
  const p = item.type ? center(item) : pageRoutes(scene.value).get(item.id).label
  return {
    left: p.x * zoom.value + 'px',
    top: p.y * zoom.value + 'px',
    width: Math.max(172, Math.min(320, (item.w || 180) * zoom.value)) + 'px',
  }
})
function focus() {
  svg.value?.focus({ preventScroll: true })
}
async function edit() {
  if (!editor.editable || !editor.single) return
  editing.value = { id: editor.single.id, value: editor.single.label }
  await nextTick()
  input.value?.select()
}
function finish(revert = false) {
  if (!editing.value) return
  if (revert && editor.single?.id === editing.value.id) editor.label(editor.single, editing.value.value)
  editing.value = null
  focus()
}
function enter(event) {
  if (event.shiftKey || event.isComposing) return
  event.preventDefault()
  finish()
}
function doubleClick(event) {
  const item = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-item],[data-bend]')
  if (!item || !svg.value.contains(item) || !editor.editable) return
  editor.select([item.dataset.item || item.dataset.bend])
  edit()
}
function dropShape(event) {
  const [type, icon] = event.dataTransfer.getData(dragType).split(':')
  if (icon && (!canHaveIcon(type) || !glyphs.has(icon))) return
  const fields = icon ? { icon, label: glyphs.get(icon).name } : {}
  drop(editor, svg.value, event, symbols.get(type), fields)
}
watch(
  () => [editor.single?.id, editor.editable],
  () => {
    if (!editor.editable || editing.value?.id !== editor.single?.id) editing.value = null
  },
)
defineExpose({
  busy,
  center: viewportCenter,
  zoom,
  fitted,
  fit,
  zoomBy,
  zoomSelection,
  focus,
  edit,
  cancel,
  candidate,
  browse,
  confirmShape,
})
</script>
<template>
  <div
    ref="viewport"
    class="od-viewport"
    @wheel="wheel"
    @touchstart="pinch($event, cancel)"
    @touchmove="pinch($event, cancel)"
    @touchend="pinch($event, cancel)"
    @touchcancel="pinch($event, cancel)"
  >
    <div class="od-desk">
      <div class="od-paper">
        <svg
          ref="svg"
          class="od-sheet"
          :class="['od-tool-' + editor.tool, { 'od-panning': panning }]"
          :width="scene.width * zoom"
          :height="scene.height * zoom"
          :viewBox="'0 0 ' + scene.width + ' ' + scene.height"
          tabindex="0"
          role="application"
          :aria-label="t('Diagramcanvas')"
          :aria-describedby="id + '-hint'"
          @pointerdown="start"
          @pointermove="progress"
          @pointerup="end"
          @pointercancel="cancel"
          @lostpointercapture="cancel"
          @dblclick="doubleClick"
          @dragover.prevent
          @drop.prevent="dropShape"
        >
          <defs>
            <pattern :id="id + '-dots'" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" fill="#c5d0df" />
            </pattern>
          </defs>
          <rect v-if="editor.grid && zoom > 0.28" width="100%" height="100%" :fill="'url(#' + id + '-dots)'" />
          <DiagramScene :page="scene" :selection="editor.selection" interactive />
          <rect
            v-if="candidate"
            :data-candidate="candidate.id"
            :x="candidate.x - 4 / zoom"
            :y="candidate.y - 4 / zoom"
            :width="candidate.w + 8 / zoom"
            :height="candidate.h + 8 / zoom"
            :rx="5 / zoom"
            pointer-events="none"
            fill="none"
            stroke="#7534b9"
            stroke-width="2.5"
            stroke-dasharray="6 3"
            vector-effect="non-scaling-stroke"
          />
          <g v-for="item in marked" :key="item.id" pointer-events="none">
            <rect
              :x="item.x - 2"
              :y="item.y - 2"
              :width="item.w + 4"
              :height="item.h + 4"
              fill="none"
              stroke="#1468d7"
              :stroke-width="1.7 * scale"
            />
          </g>
          <g v-if="single && editor.tool === 'select'">
            <g
              v-for="dir in handles"
              :key="dir"
              :data-handle="dir"
              :style="{ cursor: dir + '-resize' }"
              :transform="'translate(' + handlePoint(single, dir).x + ' ' + handlePoint(single, dir).y + ')'"
            >
              <rect v-bind="resizeTarget(single, dir, zoom)" fill="transparent" />
              <rect
                :x="-5 * scale"
                :y="-5 * scale"
                :width="10 * scale"
                :height="10 * scale"
                :rx="2 * scale"
                fill="#fff"
                stroke="#1468d7"
                :stroke-width="1.5 * scale"
                pointer-events="none"
              />
            </g>
            <g :transform="origin" :data-origin="single.id" style="cursor: crosshair">
              <title>{{ t('Sleep naar een andere vorm om te verbinden') }}</title>
              <circle r="13" fill="transparent" />
              <circle r="10" fill="#145fc3" />
              <path d="M-5 0H5 M1 -4L5 0L1 4" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" />
            </g>
          </g>
          <g
            v-if="bend"
            :transform="'translate(' + bend.x + ' ' + bend.y + ') scale(' + scale + ')'"
            :data-bend="editor.single.id"
            :data-x="bend.x"
            :data-y="bend.y"
            style="cursor: move"
          >
            <title>{{ t('Sleep om de route aan te passen') }}</title>
            <path v-if="bend.offset" :d="'M0 -7V' + -bend.offset" stroke="#1468d7" stroke-width="1.5" />
            <g :transform="'translate(0 ' + -bend.offset + ')'">
              <circle r="13" fill="transparent" />
              <path d="M0 -7L7 0 0 7 -7 0Z" fill="#1468d7" stroke="#ffffff" stroke-width="1.5" />
            </g>
          </g>
          <g fill="none" stroke="#1164c6" :stroke-width="1.5 * scale" pointer-events="none">
            <rect
              v-if="area"
              :x="area.x"
              :y="area.y"
              :width="area.w"
              :height="area.h"
              fill="#176ad622"
              stroke-dasharray="5 3"
            />
            <line
              v-if="line"
              :x1="line.start.x"
              :x2="line.end.x"
              :y1="line.start.y"
              :y2="line.end.y"
              stroke-dasharray="5 3"
            />
            <path
              v-if="guides.x != null"
              :d="'M' + guides.x + ' 0V' + scene.height"
              stroke="#b54696"
              stroke-dasharray="4 4"
            />
            <path
              v-if="guides.y != null"
              :d="'M0 ' + guides.y + 'H' + scene.width"
              stroke="#b54696"
              stroke-dasharray="4 4"
            />
          </g>
        </svg>
        <textarea
          v-if="editing && editor.single"
          ref="input"
          class="od-edit-label"
          :style="editingStyle"
          :aria-label="t('Tekst bewerken')"
          maxlength="1024"
          rows="3"
          :value="editor.single.label"
          @input="editor.label(editor.single, $event.target.value)"
          @blur="finish()"
          @keydown.enter="enter"
          @keydown.esc.stop.prevent="finish(true)"
        />
        <span :id="id + '-hint'" class="od-sr">
          <template v-if="editor.editable">
            {{
              t(
                'Gebruik [ en ] om objecten te kiezen, Enter om tekst te bewerken en de pijltjestoetsen om te verplaatsen.',
              )
            }}
            {{
              t(
                'Druk op C om te verbinden. Kies een vorm met de pijltjestoetsen, bevestig met Enter of annuleer met Escape.',
              )
            }}
          </template>
          <template v-else>{{ t('Gebruik [ en ] om objecten te kiezen.') }}</template>
        </span>
      </div>
    </div>
  </div>
</template>
