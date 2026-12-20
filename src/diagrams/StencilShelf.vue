<script setup>
import { computed, ref, watch } from 'vue'
import { Search, X, ChevronDown, PanelLeft, Shapes, Boxes, CreditCard, Image } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { symbols } from './catalog.js'
import { iconGroups, glyphs } from './icons.js'
import { dragType } from './gestures.js'
import { paths } from './symbols.js'
import SystemGlyph from './SystemGlyph.vue'

const props = defineProps({ editor: { type: Object, required: true } })
defineEmits(['insert', 'close'])
const search = ref('')
const system = ref(true)
const plain = ref(false)
const shapeGroups = [
  {
    name: t('Stroomschema'),
    keys: [
      'process',
      'terminator',
      'decision',
      'data',
      'database',
      'document',
      'subprocess',
      'preparation',
      'delay',
      'ellipse',
    ],
  },
  { name: t('Structuur en tekst'), keys: ['system', 'zone', 'lane', 'heading', 'text', 'note'] },
  { name: t('Netwerk en personen'), keys: ['cloud', 'server', 'screen', 'actor'] },
].map(({ name, keys }) => ({ name, items: keys.map((key) => symbols.get(key)) }))
const query = computed(() => search.value.trim().toLocaleLowerCase())
const groups = computed(() => {
  if (!query.value) return system.value ? iconGroups : shapeGroups
  return [...iconGroups, ...shapeGroups]
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        [item.name, item.id, item.type, item.aliases].join(' ').toLocaleLowerCase().includes(query.value),
      ),
    }))
    .filter((group) => group.items.length)
})
const display = computed(() => (plain.value ? 'symbol' : 'system'))
function select(open) {
  search.value = ''
  system.value = open
}
function drag(event, item) {
  const key = item.type || display.value + ':' + item.id
  event.dataTransfer.setData(dragType, key)
  event.dataTransfer.effectAllowed = 'copy'
}
watch(
  () => props.editor.page.id,
  () => {
    search.value = ''
    system.value = props.editor.page.shapes.some((item) => item.icon) || !props.editor.page.shapes.length
  },
)
</script>
<template>
  <aside class="od-shelf od-pane" :aria-label="t('Vormen')">
    <div class="od-shelf-top">
      <div class="od-pane-head">
        <h3>{{ t('Bibliotheek') }}</h3>
        <button :aria-label="t('Vormen sluiten')" @click="$emit('close')"><PanelLeft /></button>
      </div>
      <div class="od-search">
        <Search :size="16" aria-hidden="true" />
        <input
          v-model="search"
          type="search"
          :placeholder="t('Vormen en iconen zoeken')"
          :aria-label="t('Vormen en iconen zoeken')"
        />
        <button v-if="search" :aria-label="t('Zoekveld wissen')" @click="search = ''"><X :size="15" /></button>
      </div>
      <div class="od-browse" role="group" :aria-label="t('Bibliotheekweergave')">
        <button :aria-pressed="system && !query" @click="select(true)"><Boxes :size="15" />{{ t('Systemen') }}</button>
        <button :aria-pressed="!system && !query" @click="select(false)">
          <Shapes :size="15" />{{ t('Basisvormen') }}
        </button>
      </div>
      <div v-if="system || query" class="od-insert-mode">
        <span>{{ t('{number} iconen', { number: glyphs.size }) }}</span>
        <button
          :title="t('Systeemkaart')"
          :aria-label="t('Systeemkaart')"
          :aria-pressed="!plain"
          @click="plain = false"
        >
          <CreditCard :size="16" />
        </button>
        <button :title="t('Los icoon')" :aria-label="t('Los icoon')" :aria-pressed="plain" @click="plain = true">
          <Image :size="16" />
        </button>
      </div>
    </div>
    <div :key="String(system) + query" class="od-library-list">
      <p v-if="!groups.length" class="od-hint">{{ t('Geen vormen gevonden.') }}</p>
      <details v-for="group in groups" :key="group.name" open>
        <summary><ChevronDown :size="14" aria-hidden="true" />{{ group.name }}</summary>
        <div :class="group.items[0].type ? 'od-symbols' : 'od-system-grid'">
          <button
            v-for="item in group.items"
            :key="item.id || item.type"
            draggable="true"
            :data-stencil="item.type || item.id"
            :title="item.name"
            :aria-label="item.name"
            @dragstart="drag($event, item)"
            @click="$emit('insert', item.type || display, item.id)"
          >
            <SystemGlyph v-if="item.id" :name="item.id" :size="30" plain />
            <svg
              v-else
              width="48"
              height="31"
              viewBox="-4 -4 76 52"
              stroke="currentColor"
              fill="none"
              stroke-width="2.3"
              stroke-linejoin="round"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <path
                v-if="item.type === 'text' || item.type === 'heading'"
                d="M15 10V5H53V10M34 5V38M25 38H43"
                :stroke-width="item.type === 'heading' ? 5 : 3"
              />
              <template v-else>
                <path
                  v-for="(path, index) in paths(item.type, 68, 44)"
                  :key="index"
                  :d="path"
                  :fill="index ? 'none' : 'var(--od-symbol)'"
                  :stroke-dasharray="item.type === 'zone' ? '5 4' : null"
                />
                <path v-if="item.type === 'system'" d="M9 13h17v18H9ZM34 16h26m-26 8h20" />
              </template>
            </svg>
            <span
              ><template v-for="(word, index) in item.name.split(/(?<=[a-z])(?=[A-Z][a-z])/)" :key="index"
                ><wbr v-if="index" />{{ word }}</template
              ></span
            >
          </button>
        </div>
      </details>
    </div>
  </aside>
</template>
