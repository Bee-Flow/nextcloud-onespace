<script setup>
import { computed } from 'vue'
import { font, textLines } from './labels.js'
import { glyphs } from './icons.js'
import SystemGlyph from './SystemGlyph.vue'

const props = defineProps({ item: { type: Object, required: true } })
function iconSize(item, inset, stacked) {
  const { w, h, fontSize, type, icon } = item
  if (!glyphs.has(icon)) return 0
  if (type === 'symbol') return Math.max(1, Math.min(80, w - 8, h - fontSize - 10))
  return Math.max(1, Math.min(type === 'zone' ? 30 : 46, w - 2 * inset, h * (stacked ? 0.42 : 0.64)))
}
const layout = computed(() => {
  const { w, h, type, icon, label, detail, fontSize, bold } = props.item
  const heading = type === 'heading'
  const zone = type === 'zone'
  const tagged = glyphs.has(icon)
  const inset = heading ? 0 : zone ? 17 : Math.min(15, Math.round(w * 0.07))
  const standalone = type === 'symbol'
  const stacked = tagged && (w < 126 || standalone)
  const size = iconSize(props.item, inset, stacked)
  const gap = zone ? 9 : 13
  const x = inset + (tagged && !stacked ? size + gap : 0)
  const width = Math.max(12, w - inset - x)
  const detailSize = Math.max(10, Math.round(fontSize * 0.83))
  const showDetail = Boolean(detail && !zone && !stacked && h >= fontSize * 1.95)
  const center = zone ? Math.min(32, h / 2) : h / 2
  const y = stacked ? center + size / 2 + 4 : center
  const lineHeight = fontSize * 1.18
  const budget = zone ? lineHeight : h - (stacked ? size + 6 : 0) - (showDetail ? detailSize + 8 : 0) - 6
  const title = textLines(label, { x, y, w: width, h: Math.max(lineHeight, budget) }, fontSize, bold)
  const shift = showDetail ? (detailSize + 6) / 2 : 0
  const extra = showDetail
    ? textLines(detail, { x, y: y + title.height / 2 + 3, w: width, h: detailSize * 1.2 }, detailSize, false)
    : null
  return {
    x: stacked ? w / 2 : x,
    y: title.y - shift,
    title,
    extra,
    detailSize,
    glyphX: stacked ? (w - size) / 2 : inset,
    glyphY: stacked ? Math.max(1, (h - size - fontSize - 5) / 2) : center - size / 2,
    size,
    stacked,
    plain: zone || heading || standalone,
  }
})
</script>
<template>
  <g
    :font-family="font"
    :fill="item.color"
    :text-anchor="layout.stacked ? 'middle' : 'start'"
    dominant-baseline="central"
  >
    <SystemGlyph
      v-if="layout.size"
      :name="item.icon"
      :size="layout.size"
      :x="layout.glyphX"
      :y="layout.glyphY"
      :plain="layout.plain"
    />
    <text :font-size="item.fontSize" :font-weight="item.bold ? 650 : 470">
      <tspan
        v-for="(line, index) in layout.title.lines"
        :key="index"
        :x="layout.x"
        :y="layout.y + index * layout.title.step"
        >{{ line }}</tspan
      >
    </text>
    <text
      v-if="layout.extra"
      :font-size="layout.detailSize"
      :x="layout.x"
      :y="layout.extra.y"
      fill-opacity=".72"
      font-weight="440"
      >{{ layout.extra.lines[0] }}</text
    >
  </g>
</template>
