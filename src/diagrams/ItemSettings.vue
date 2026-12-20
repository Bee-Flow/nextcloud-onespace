<script setup>
import { computed } from 'vue'
import { Bold, Copy, Trash2, Frame, BoxSelect } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { canHaveDetail, canHaveIcon, palette, palettes, stencils, symbols } from './catalog.js'
import { contents, isContainer } from './containers.js'
import { clamp, minSize, cleanText, normalStyle } from './model.js'
import { iconGroups, glyphs } from './icons.js'
import SystemGlyph from './SystemGlyph.vue'
import ToolButton from './ToolButton.vue'
import BendSettings from './BendSettings.vue'
import ArrangeTools from './ArrangeTools.vue'

const props = defineProps({ editor: { type: Object, required: true } })
const editor = props.editor
const item = computed(() => editor.selected[0])
const shapes = computed(() => editor.selected.filter((entry) => entry.type))
const shapesOnly = computed(() => shapes.value.length === editor.selected.length)
const fields = [
  ['x', t('X-positie')],
  ['y', t('Y-positie')],
  ['w', t('Breedte')],
  ['h', t('Hoogte')],
]
const ends = [
  ['from', t('Van'), 'to'],
  ['to', t('Naar'), 'from'],
]
const colors = [
  ['fill', t('Vulling')],
  ['stroke', t('Lijn')],
  ['color', t('Tekstkleur')],
]
function detail(event) {
  editor.update(
    { detail: cleanText(event.target.value).slice(0, 120).toWellFormed() },
    editor.selection,
    'detail-' + item.value.id,
  )
}
function changeType(event) {
  const type = event.target.value
  const fields = { type, icon: '', detail: '', ...normalStyle(type) }
  if (canHaveIcon(type)) {
    fields.icon = item.value.icon || 'server'
    if (type === 'system') fields.detail = item.value.detail
  }
  editor.update(fields)
}
function replaceIcon(event) {
  const icon = event.target.value
  const fields = { icon }
  if (item.value.label === glyphs.get(item.value.icon)?.name && icon) fields.label = glyphs.get(icon).name
  editor.update(fields)
}
function number(event, field, min, max) {
  const value = clamp(Math.round(Number(event.target.value)), min, max)
  if (value !== item.value[field]) editor.update({ [field]: value })
  event.target.value = item.value[field]
}
function recolor(event, field) {
  editor.update({ [field]: event.target.value }, editor.selection, 'color-' + field)
}
</script>
<template>
  <section class="od-settings">
    <div v-if="editor.editable" class="od-row">
      <ToolButton :icon="Copy" :name="t('Dupliceren')" :disabled="!shapes.length" caption @click="editor.paste(true)" />
      <ToolButton :icon="Trash2" :name="t('Verwijderen')" class="od-danger" caption @click="editor.remove()" />
    </div>
    <ToolButton
      v-if="shapes.length >= 2 && editor.editable"
      :icon="Frame"
      :name="t('Selectie omkaderen')"
      caption
      class="od-alt"
      @click="editor.frame()"
    />
    <ToolButton
      v-if="editor.single && isContainer(item)"
      :icon="BoxSelect"
      :name="t('Inhoud selecteren')"
      caption
      class="od-alt"
      :disabled="!contents(editor.page, item).length"
      @click="editor.select(contents(editor.page, item))"
    />
    <label v-if="editor.single">
      {{ t('Label') }}
      <textarea
        maxlength="1024"
        rows="2"
        :value="item.label"
        :readonly="!editor.editable"
        @input="editor.label(item, $event.target.value)"
      />
    </label>
    <label v-if="editor.single && canHaveDetail(item.type)">
      {{ t('Ondertitel') }}
      <input type="text" maxlength="120" :value="item.detail" :readonly="!editor.editable" @input="detail" />
    </label>
    <label v-if="editor.single && canHaveIcon(item.type)">
      {{ t('Icoon') }}
      <span class="od-icon-picker">
        <SystemGlyph v-if="item.icon" :name="item.icon" :size="34" />
        <select :value="item.icon" :disabled="!editor.editable" @change="replaceIcon">
          <option value="" :disabled="item.type === 'symbol'">{{ t('Geen') }}</option>
          <optgroup v-for="group in iconGroups" :key="group.name" :label="group.name">
            <option v-for="glyph in group.items" :key="glyph.id" :value="glyph.id">{{ glyph.name }}</option>
          </optgroup>
        </select>
      </span>
    </label>
    <template v-if="editor.single && !item.type">
      <label v-for="[key, name, other] in ends" :key="key">
        {{ name }}
        <select :value="item[key]" :disabled="!editor.editable" @change="editor.update({ [key]: $event.target.value })">
          <option
            v-for="node in editor.page.shapes"
            :key="node.id"
            :value="node.id"
            :disabled="node.id === item[other]"
          >
            {{ node.label || symbols.get(node.type).name }} · {{ node.id }}
          </option>
        </select>
      </label>
      <div class="od-fields">
        <label
          >{{ t('Route') }}
          <select
            :value="item.route"
            :disabled="!editor.editable"
            @change="editor.update({ route: $event.target.value })"
          >
            <option value="orthogonal">{{ t('Haaks') }}</option>
            <option value="straight">{{ t('Recht') }}</option>
          </select>
        </label>
        <label
          >{{ t('Pijlen') }}
          <select
            :value="item.arrows"
            :disabled="!editor.editable"
            @change="editor.update({ arrows: $event.target.value })"
          >
            <option value="end">{{ t('Einde') }}</option>
            <option value="both">{{ t('Beide') }}</option>
            <option value="none">{{ t('Geen') }}</option>
          </select>
        </label>
      </div>
      <BendSettings v-if="editor.editable" :editor="editor" />
    </template>
    <label v-if="editor.single && item.type"
      >{{ t('Vorm') }}
      <select :value="item.type" :disabled="!editor.editable" @change="changeType">
        <option v-for="option in stencils" :key="option.type" :value="option.type">{{ option.name }}</option>
      </select>
    </label>
  </section>
  <section v-if="editor.editable" class="od-settings">
    <h4>{{ t('Opmaak') }}</h4>
    <template v-if="shapesOnly">
      <div class="od-palette">
        <button
          v-for="([fill, stroke], index) in palettes"
          :key="fill"
          :aria-label="t('Kleurenschema {number}', { number: index + 1 })"
          :aria-pressed="item.fill === fill && item.stroke === stroke"
          @click="editor.update(palette(index))"
        >
          <span :style="{ background: fill, borderColor: stroke }"></span>
        </button>
      </div>
      <div class="od-fields">
        <label
          >{{ t('Tekstgrootte')
          }}<input type="number" min="8" max="48" :value="item.fontSize" @change="number($event, 'fontSize', 8, 48)"
        /></label>
        <ToolButton
          :icon="Bold"
          :name="t('Vet')"
          :aria-pressed="item.bold"
          @click="editor.update({ bold: !item.bold })"
        />
      </div>
    </template>
    <div class="od-colors">
      <label v-for="[key, name] in shapesOnly ? colors : [colors[1]]" :key="key">
        <input type="color" :value="item[key] === 'none' ? '#ffffff' : item[key]" @input="recolor($event, key)" />
        {{ name }}
      </label>
    </div>
    <div class="od-fields">
      <label
        >{{ t('Lijndikte')
        }}<input type="number" min="1" max="8" :value="item.strokeWidth" @change="number($event, 'strokeWidth', 1, 8)"
      /></label>
      <button class="od-alt" :aria-pressed="item.dashed" @click="editor.update({ dashed: !item.dashed })">
        {{ t('Gestreept') }}
      </button>
    </div>
  </section>
  <section v-if="editor.single && item.type" class="od-settings">
    <h4>{{ t('Positie en grootte') }}</h4>
    <div class="od-fields">
      <label v-for="[key, name] in fields" :key="key"
        >{{ name }}
        <input
          type="number"
          :value="item[key]"
          :min="['x', 'y'].includes(key) ? 0 : minSize"
          :readonly="!editor.editable"
          @change="number($event, key, 0, 12000)"
        />
      </label>
    </div>
  </section>
  <ArrangeTools v-if="shapes.length && editor.editable" :total="shapes.length" @arrange="editor.arrange" />
</template>
