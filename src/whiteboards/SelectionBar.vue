<script setup>
import { computed, ref, watch } from 'vue'
import {
  AlignCenterVertical,
  AlignHorizontalSpaceBetween,
  AlignStartHorizontal,
  AlignStartVertical,
  Bold,
  ChevronsDown,
  ChevronsUp,
  Copy,
  Ellipsis,
  Grid2X2,
  LockKeyhole,
  LockKeyholeOpen,
  ListPlus,
  Unlink,
  PencilLine,
  ThumbsUp,
  Trash2,
} from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { colors, ink, safeId } from './model.js'
import { connected } from './connections.js'
import { canGrid } from './layout.js'
import { clamp } from './geometry.js'
import BoardButton from './BoardButton.vue'

const props = defineProps({
  selected: { type: Array, required: true },
  view: { type: Object, required: true },
  box: { type: Object, required: true },
  actor: String,
  canCreateTask: Boolean,
})
const emit = defineEmits(['run', 'task'])
const menu = ref('')
const item = computed(() => props.selected[0])
const single = computed(() => props.selected.length === 1)
const movable = computed(() => props.selected.filter((entry) => !entry.locked))
const unlocked = computed(() => Boolean(movable.value.length))
const text = computed(() => single.value && !['pen', 'arrow'].includes(item.value.type))
const voted = computed(() => Object.hasOwn(item.value.votes, props.actor))
const alignment = [
  ['left', AlignStartVertical, t('Links uitlijnen')],
  ['center', AlignCenterVertical, t('Centreren')],
  ['top', AlignStartHorizontal, t('Boven uitlijnen')],
  ['spread', AlignHorizontalSpaceBetween, t('Horizontaal verdelen')],
]
const position = computed(() => {
  const { size, screen, camera } = props.view
  const { w, h } = props.box
  const { x, y } = screen(props.box)
  const bottom = y + h * camera.zoom
  const right = x + w * camera.zoom
  if (bottom < 0 || y > size.height || x > size.width || right < 0) return { display: 'none' }
  const pad = Math.min(196, size.width / 2)
  const center = clamp((x + right) / 2, pad, size.width - pad)
  const keepClear = size.width <= 760 || size.height <= 580 ? 118 : 76
  const top = y > 140 ? y - 64 : bottom + 68 < size.height - keepClear ? bottom + 16 : 76
  return {
    left: center + 'px',
    top: top + 'px',
    '--wb-menu-offset': top > 205 || (top > 148 && menu.value !== 'more') ? 'auto' : '100%',
  }
})
watch(item, () => {
  menu.value = ''
})
function toggle(tab) {
  menu.value = menu.value === tab ? '' : tab
}
function task(event) {
  emit('task', event, item.value.id)
  menu.value = ''
}
function run(name, arg) {
  menu.value = ''
  emit('run', name, arg)
}
</script>
<template>
  <div
    class="wb-selected wb-box"
    :style="position"
    role="group"
    :aria-label="t('Selectie bewerken')"
    @keydown.esc.stop="menu = ''"
  >
    <template v-if="unlocked">
      <BoardButton :label="t('Kleur')" :aria-expanded="menu === 'color'" @click="toggle('color')">
        <span class="wb-sample" :style="{ backgroundColor: item.color }"></span>
      </BoardButton>
      <BoardButton v-if="single && connected(item)" :icon="Unlink" :label="t('Pijl losmaken')" @click="run('detach')" />
      <template v-if="text">
        <BoardButton :icon="PencilLine" :label="t('Tekst bewerken')" @click="run('edit')" />
        <BoardButton
          :label="t('Tekstgrootte') + ' ' + item.fontSize"
          :aria-expanded="menu === 'font'"
          @click="toggle('font')"
          >{{ item.fontSize }}</BoardButton
        >
        <BoardButton :icon="Bold" :label="t('Vet')" :aria-pressed="item.bold" @click="run('bold')" />
      </template>
      <template v-if="movable.length > 1">
        <BoardButton
          v-if="canGrid(selected)"
          :icon="Grid2X2"
          :label="t('In een raster plaatsen')"
          @click="run('grid')"
        />
        <BoardButton
          v-for="[key, icon, label] in alignment"
          :key="key"
          :label="label"
          :icon="icon"
          :disabled="key === 'spread' && movable.length < 3"
          @click="run('align', key)"
        />
      </template>
      <i class="wb-divider"></i>
    </template>
    <BoardButton
      v-if="single && safeId(actor)"
      :label="voted ? t('Stem intrekken') : t('Stemmen')"
      :aria-pressed="voted"
      :icon="ThumbsUp"
      @click="run('vote')"
    />
    <BoardButton v-if="!unlocked" :icon="LockKeyholeOpen" :label="t('Ontgrendelen')" @click="run('lock')" />
    <BoardButton :icon="Copy" :label="t('Dupliceren')" shortcut="Ctrl + D" @click="run('duplicate')" />
    <BoardButton v-if="unlocked" class="wb-danger" :icon="Trash2" :label="t('Verwijderen')" @click="run('delete')" />
    <BoardButton
      v-if="unlocked"
      :icon="Ellipsis"
      :label="t('Meer opties')"
      :aria-expanded="menu === 'more'"
      @click="toggle('more')"
    />
    <div
      v-if="menu"
      class="wb-box wb-selection-pop"
      :class="'wb-' + menu"
      :data-above="position['--wb-menu-offset'] === 'auto'"
    >
      <div v-if="menu === 'color'" class="wb-swatches">
        <BoardButton
          v-for="color in [...colors, ...ink]"
          :key="color"
          :label="t('Kleur {color}', { color })"
          :aria-pressed="item.color === color"
          @click="run('color', color)"
        >
          <span :style="{ backgroundColor: color }"></span>
        </BoardButton>
      </div>
      <template v-if="menu === 'font'">
        <BoardButton
          v-for="size in [12, 16, 20, 24, 32, 48, 64]"
          :key="size"
          :label="String(size)"
          :aria-pressed="item.fontSize === size"
          @click="run('font', size)"
          >{{ size }}</BoardButton
        >
      </template>
      <template v-if="menu === 'more'">
        <BoardButton
          v-if="single && canCreateTask && item.type === 'note' && item.text.trim()"
          :icon="ListPlus"
          :label="t('Taak maken')"
          @click="task"
          >{{ t('Taak maken') }}</BoardButton
        >
        <BoardButton :icon="ChevronsUp" :label="t('Naar voorgrond')" @click="run('front')">{{
          t('Naar voorgrond')
        }}</BoardButton>
        <BoardButton :icon="ChevronsDown" :label="t('Naar achtergrond')" @click="run('back')">{{
          t('Naar achtergrond')
        }}</BoardButton>
        <BoardButton :icon="LockKeyhole" :label="t('Vergrendelen')" @click="run('lock')">{{
          t('Vergrendelen')
        }}</BoardButton>
      </template>
    </div>
  </div>
</template>
