<script setup>
import { ref, watch, onBeforeUnmount, onMounted } from 'vue'
import { t } from './i18n.js'
import { home } from './nextcloud.js'
import { loadEditors } from './editor-loader.js'
import { editorLabel } from './editor-types.js'

const props = defineProps({ kind: { type: String, required: true }, active: Boolean, path: String })
const root = ref(null)
const failed = ref(false)
const ready = ref(false)
let instance
async function start() {
  failed.value = false
  try {
    const mount = await loadEditors(home.editors)
    if (!root.value) return
    instance = mount(root.value, { ...props })
    ready.value = true
  } catch {
    failed.value = true
  }
}
watch(
  () => [props.active, props.path],
  () => instance?.update({ ...props }),
)
onMounted(start)
onBeforeUnmount(() => instance?.unmount())
</script>
<template>
  <main class="wp-editor-slot" tabindex="-1" :aria-label="editorLabel(kind)" :data-editor="kind">
    <div ref="root" class="wp-editor-mount"></div>
    <div v-if="!ready" class="wp-editor-loading" role="status">
      <template v-if="failed">
        <span>{{ t('De bewerker kon niet worden geladen. Controleer je verbinding.') }}</span>
        <button type="button" @click="start">{{ t('Opnieuw proberen') }}</button>
      </template>
      <template v-else>{{ t('Bewerker openen…') }}</template>
    </div>
  </main>
</template>
