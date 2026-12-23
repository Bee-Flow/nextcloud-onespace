<script setup>
import { t } from '../../shared/i18n.js'
import { onBeforeUnmount, onMounted, ref, nextTick, useId, watch } from 'vue'
import { X, CircleAlert } from '@lucide/vue'
import { usePlan } from '../model.js'
import { showEditor } from '../../shared/docked-dialog.js'
const props = defineProps({ title: String, wide: Boolean, side: Boolean, compact: Boolean, busy: Boolean })
const emit = defineEmits(['cancel', 'submit'])
const p = usePlan(),
  el = ref(),
  titleId = useId()
function backdrop(e) {
  if (e.target !== el.value) return
  const b = el.value.getBoundingClientRect()
  if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) emit('cancel')
}
function show() {
  if (props.side && el.value?.querySelector('.pl-card-editor')) showEditor(el.value)
  else el.value?.showModal()
}
onMounted(() => {
  if (p.active) show()
  nextTick(() => el.value?.querySelector('[data-start]')?.focus({ preventScroll: true }))
})
watch(
  () => p.active,
  (value) => {
    if (value) show()
    else el.value?.close()
  },
)
onBeforeUnmount(() => el.value?.close())
defineExpose({ el })
</script>
<template>
  <dialog
    ref="el"
    class="pl-dialog"
    :class="{ 'pl-wide': wide, 'pl-aside': side, 'pl-small': compact }"
    :aria-labelledby="titleId"
    @cancel.prevent="!busy && !p.busy && emit('cancel')"
    @keydown.esc.stop.prevent="!busy && !p.busy && emit('cancel')"
    @click="!busy && !p.busy && backdrop($event)"
    @keydown.ctrl.enter.prevent="!busy && !p.busy && emit('submit')"
    @keydown.meta.enter.prevent="!busy && !p.busy && emit('submit')"
  >
    <div class="pl-dialog-head">
      <h2 :id="titleId">
        <slot name="title">{{ title }}</slot>
      </h2>
      <slot name="actions" />
      <button
        type="button"
        class="pl-icon"
        :aria-label="t('Sluiten')"
        :title="t('Sluiten')"
        :disabled="busy || p.busy"
        @click="emit('cancel')"
      >
        <X />
      </button>
    </div>
    <slot name="navigation" />
    <div class="pl-dialog-content"><slot /></div>
    <div v-if="p.error" role="alert" class="pl-alert">
      <CircleAlert />{{ p.error
      }}<button type="button" class="pl-icon" :aria-label="t('Foutmelding sluiten')" @click="p.error = ''">
        <X />
      </button>
    </div>
    <div v-if="p.notice" role="status" class="pl-success">{{ p.notice }}</div>
    <div v-if="$slots.footer" class="pl-dialog-foot"><slot name="footer" /></div>
  </dialog>
</template>
