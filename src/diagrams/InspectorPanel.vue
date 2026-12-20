<script setup>
import { computed, ref } from 'vue'
import { PanelRight, Waypoints, Square, Heading, Search } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { symbols } from './catalog.js'
import { glyphs } from './icons.js'
import { hierarchy, isContainer } from './containers.js'
import { choose } from './gestures.js'
import PageSettings from './PageSettings.vue'
import ItemSettings from './ItemSettings.vue'
import SystemGlyph from './SystemGlyph.vue'

const props = defineProps({ editor: { type: Object, required: true } })
defineEmits(['close'])
const editor = props.editor
const search = ref('')
const query = computed(() => search.value.trim().toLocaleLowerCase())
const title = computed(() => {
  if (editor.single) return editor.single.type ? symbols.get(editor.single.type).name : t('Verbinding')
  if (editor.selection.length) return t('{number} geselecteerd', { number: editor.selection.length })
  return t('Pagina')
})
const label = (item) => item.label || symbols.get(item.type).name
const list = computed(() => {
  const { shapes, connectors } = editor.page
  const byId = new Map(shapes.map((item) => [item.id, item]))
  const { roots, children } = hierarchy(shapes)
  const rows = []
  function add(item, kind, display = label(item), depth = 0) {
    const value = [display, item.id, item.detail, item.icon, glyphs.get(item.icon)?.name].join(' ').toLocaleLowerCase()
    if (!query.value || value.includes(query.value)) rows.push({ item, display, kind, depth })
  }
  function addShape(item, depth = 0) {
    const kind = item.type === 'heading' ? 'heading' : isContainer(item) ? 'container' : 'node'
    add(item, kind, label(item), depth)
    for (const child of children.get(item.id) || []) addShape(child, depth + 1)
  }
  for (const root of roots) addShape(root)
  for (const item of connectors) {
    const link = label(byId.get(item.from)) + ' → ' + label(byId.get(item.to))
    add(item, 'connector', item.label ? item.label + ' · ' + link : link)
  }
  return rows
})
function pick(item, event) {
  choose(editor, item.id, event.shiftKey || event.ctrlKey || event.metaKey)
  event.currentTarget.closest('.od-inspector')?.scrollTo({ top: 0 })
}
</script>
<template>
  <aside class="od-inspector od-pane" :aria-label="t('Eigenschappen')">
    <div class="od-pane-head">
      <h3>{{ title }}</h3>
      <button :aria-label="t('Eigenschappen sluiten')" @click="$emit('close')"><PanelRight /></button>
    </div>
    <PageSettings v-if="!editor.selection.length" :editor="editor" />
    <ItemSettings v-else :editor="editor" />
    <section class="od-settings">
      <h4>{{ t('Objecten') }}</h4>
      <p v-if="!editor.page.shapes.length" class="od-hint">{{ t('Kies een vorm of sleep deze naar het canvas.') }}</p>
      <template v-else>
        <div v-if="editor.page.shapes.length > 5 || search" class="od-search">
          <Search :size="15" aria-hidden="true" />
          <input v-model="search" type="search" :placeholder="t('Object zoeken')" :aria-label="t('Object zoeken')" />
        </div>
        <div class="od-objects">
          <button
            v-for="{ item, display, kind, depth } in list"
            :key="item.id"
            :class="'od-' + kind"
            :style="{ paddingInlineStart: 4 + Math.min(3, depth) * 14 + 'px' }"
            :title="display + ' · ' + item.id"
            :aria-pressed="editor.selection.includes(item.id)"
            @click="pick(item, $event)"
          >
            <SystemGlyph v-if="item.icon" :size="20" :name="item.icon" />
            <component
              :is="kind === 'heading' ? Heading : item.type ? Square : Waypoints"
              v-else
              :size="16"
              :color="item.stroke === 'none' ? 'currentColor' : item.stroke"
            />
            <span>{{ display }}</span>
            <small v-if="item.detail">{{ item.detail }}</small>
          </button>
        </div>
      </template>
    </section>
  </aside>
</template>
