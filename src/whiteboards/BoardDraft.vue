<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { Trash2 } from '@lucide/vue'
import BoardButton from './BoardButton.vue'
import { t } from '../shared/i18n.js'
import { clamp } from './geometry.js'
import { maxText } from './model.js'
import { font, textColor } from './paint.js'

const props = defineProps({
  readOnly: Boolean,
  board: { type: Object, required: true },
  view: { type: Object, required: true },
})
const input = ref(null)
const { draft, safely, finish } = props.board
const style = computed(() => {
  const { screen, camera, size } = props.view
  const base = draft.value.base
  const { x, y } = screen(base)
  const frame = base.type === 'frame'
  const plain = base.type === 'text'
  const width = clamp(base.w * camera.zoom, 164, Math.min(640, size.width - 24))
  const height = clamp(
    (frame ? 59 : base.h) * camera.zoom,
    58,
    Math.min(480, size.height - (props.readOnly ? 120 : 24)),
  )
  return {
    left: clamp(x, 12, size.width - width - 12) + 'px',
    top: clamp(y, props.readOnly ? 100 : 12, size.height - height - 12) + 'px',
    width: width + 'px',
    height: height + 'px',
    fontFamily: font,
    fontSize: clamp(base.fontSize * camera.zoom, 16, 48) + 'px',
    fontWeight: base.bold ? '700' : '400',
    textAlign: frame || plain ? 'left' : 'center',
    backgroundColor: plain ? 'var(--wb-paper)' : base.color,
    color: plain ? 'var(--wb-ink)' : textColor(base.color),
  }
})
function submit(event) {
  if (event.isComposing || event.shiftKey || props.readOnly) return
  if (draft.value.base.type === 'text' && !event.ctrlKey && !event.metaKey) return
  event.preventDefault()
  safely(finish)
  props.view.stage.value.focus({ preventScroll: true })
}
function shortcut(event) {
  if (event.isComposing || event.altKey || !(event.ctrlKey || event.metaKey)) return
  if (event.key.toLowerCase() === 's') safely(finish)
}
function discard() {
  draft.value = null
  props.view.stage.value.focus({ preventScroll: true })
}
watch(
  () => props.readOnly,
  async (value) => {
    if (!value) {
      await nextTick()
      input.value?.focus({ preventScroll: true })
    }
  },
)
onMounted(() => {
  input.value.focus({ preventScroll: true })
  input.value.select()
})
</script>
<template>
  <div v-if="readOnly" class="wb-box wb-retained">
    <span role="status">{{ t('Alleen-lezen. Kopieer de tekst of bewaar het bord als kopie.') }}</span>
    <BoardButton :icon="Trash2" :label="t('Concept verwijderen')" @click="discard" />
  </div>
  <textarea
    ref="input"
    v-model="draft.text"
    class="wb-draft"
    :style="style"
    :readonly="readOnly"
    :maxlength="maxText"
    :aria-label="t('Tekst bewerken')"
    :placeholder="t('Typ hier…')"
    @keydown="shortcut"
    @keydown.enter="submit"
    @blur="safely(finish)"
  ></textarea>
</template>
