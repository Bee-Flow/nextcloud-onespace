<script setup>
import { computed, ref, watch } from 'vue'
import { t } from '../shared/i18n.js'
import { bounds } from './geometry.js'
import { LIMITS, clamp, cleanText } from './model.js'

const props = defineProps({ editor: { type: Object, required: true } })
const editor = props.editor
const confirming = ref(false)
const box = computed(() => bounds(editor.page.shapes))
function rename(event) {
  const name = cleanText(event.target.value).trim()
  if (name && name !== editor.page.name) editor.replace({ ...editor.page, name })
  event.target.value = editor.page.name
}
function size(event, field) {
  const b = box.value
  const extent = b ? (field === 'width' ? b.x + b.w : b.y + b.h) : 0
  const bend = field === 'width' ? 'bendX' : 'bendY'
  const floor = Math.max(200, extent, ...editor.page.connectors.map((item) => item[bend] || 0))
  const amount = clamp(Math.round(Number(event.target.value)), floor, LIMITS.side)
  if (amount !== editor.page[field]) editor.replace({ ...editor.page, [field]: amount })
  event.target.value = editor.page[field]
}
watch(
  () => editor.page.id,
  () => (confirming.value = false),
)
</script>
<template>
  <section class="od-settings">
    <label
      >{{ t('Paginanaam')
      }}<input type="text" maxlength="100" :value="editor.page.name" :readonly="!editor.editable" @change="rename"
    /></label>
    <div class="od-fields">
      <label
        >{{ t('Breedte')
        }}<input
          type="number"
          min="200"
          :max="LIMITS.side"
          :readonly="!editor.editable"
          :value="editor.page.width"
          @change="size($event, 'width')"
      /></label>
      <label
        >{{ t('Hoogte')
        }}<input
          type="number"
          min="200"
          :max="LIMITS.side"
          :readonly="!editor.editable"
          :value="editor.page.height"
          @change="size($event, 'height')"
      /></label>
    </div>
    <button v-if="editor.editable" class="od-alt" @click="editor.duplicatePage()">{{ t('Pagina dupliceren') }}</button>
    <template v-if="editor.editable && editor.pages.length > 1">
      <button v-if="!confirming" class="od-danger" @click="confirming = true">{{ t('Pagina verwijderen') }}</button>
      <template v-else>
        <p>{{ t('Deze pagina met alle objecten verwijderen?') }}</p>
        <div class="od-row">
          <button class="od-alt" @click="confirming = false">{{ t('Annuleren') }}</button>
          <button class="od-danger" @click="editor.removePage()">{{ t('Verwijderen') }}</button>
        </div>
      </template>
    </template>
  </section>
</template>
