<script setup>
import { computed } from 'vue'
import { CornerDownRight, RotateCcw } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { atPoint, automatic } from './bends.js'
import { pageRoutes } from './routing.js'
import ToolButton from './ToolButton.vue'
const props = defineProps({ editor: { type: Object, required: true } })
const editor = props.editor
const item = computed(() => editor.single)
const point = computed(() => pageRoutes(editor.page).get(item.value.id).bend)
function move(x, y) {
  editor.update(atPoint(editor.page, Number(x), Number(y)))
}
</script>
<template>
  <ToolButton
    v-if="item.bendX == null"
    class="od-alt"
    :icon="CornerDownRight"
    :name="t('Buigpunt toevoegen')"
    caption
    @click="move(point.x, point.y)"
  />
  <template v-else>
    <div class="od-fields">
      <label
        >{{ t('Buigpunt X')
        }}<input
          type="number"
          min="0"
          :max="editor.page.width"
          :value="item.bendX"
          @change="move($event.target.value, item.bendY)"
      /></label>
      <label
        >{{ t('Buigpunt Y')
        }}<input
          type="number"
          min="0"
          :max="editor.page.height"
          :value="item.bendY"
          @change="move(item.bendX, $event.target.value)"
      /></label>
    </div>
    <ToolButton
      class="od-alt"
      :icon="RotateCcw"
      :name="t('Automatische route herstellen')"
      caption
      @click="editor.update(automatic)"
    />
  </template>
</template>
