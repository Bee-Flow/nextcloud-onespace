<script setup>
import { onBeforeUnmount, useId, ref, nextTick } from 'vue'
defineOptions({ inheritAttrs: false })
const props = defineProps({
  wide: Boolean,
  align: { type: String, default: 'right' },
  stay: Boolean,
  label: String,
  quick: Boolean,
})
const emit = defineEmits(['opened', 'closed'])
const id = useId(),
  trigger = ref(),
  panel = ref(),
  open = ref(false)
let observer
function close(focus = false) {
  if (panel.value?.matches(':popover-open')) panel.value.hidePopover()
  if (focus) trigger.value?.focus({ preventScroll: true })
}
function outside(e) {
  // A search input can scroll by itself on blur (especially in WebKit).
  // Only an ancestor scrolling can move the anchor out from under a menu.
  if (e.type === 'resize' || e.target.contains(trigger.value)) close()
}
function unset() {
  observer?.disconnect()
  window.removeEventListener('resize', outside)
  document.removeEventListener('scroll', outside, true)
}
function position() {
  if (!panel.value || !trigger.value) return
  const anchor = trigger.value.getBoundingClientRect()
  const scope = trigger.value.closest('dialog,#wp-planner')?.getBoundingClientRect()
  if (scope) panel.value.style.maxWidth = Math.max(0, scope.width - 18) + 'px'
  const box = panel.value.getBoundingClientRect()
  const left = props.align === 'left' ? anchor.left : anchor.right - box.width
  const top = anchor.bottom + 6
  const above = top + box.height > window.innerHeight - 9 && anchor.top > box.height + 13
  // A dock can leave less room than the viewport. Keep the menu on
  // the same side as its trigger, including in the non-modal card editor.
  const min = scope && scope.width >= box.width + 18 ? scope.left + 9 : 9
  const max = scope && scope.width >= box.width + 18 ? scope.right - 9 : window.innerWidth - 9
  const x = Math.max(min, Math.min(left, max - box.width))
  const y = Math.max(9, above ? anchor.top - box.height - 6 : Math.min(top, window.innerHeight - box.height - 9))
  Object.assign(panel.value.style, { left: x + 'px', top: y + 'px' })
}
function prepare(e) {
  if (e.newState !== 'open') return
  // Mount menu controls only while needed. A board can hold thousands of cards.
  open.value = true
  // Reset the query before the input is available. The native toggle event
  // can arrive after the first keystroke or an arrow-key selection.
  emit('opened')
  nextTick(position)
}
function toggled(e) {
  open.value = e.newState === 'open'
  unset()
  if (!open.value) {
    emit('closed')
    return
  }
  position()
  nextTick(() => {
    position()
    if (props.quick && !panel.value?.contains(document.activeElement))
      panel.value?.querySelector('input')?.focus({ preventScroll: true })
  })
  observer = new ResizeObserver(position)
  observer.observe(panel.value)
  observer.observe(trigger.value.closest('dialog,#wp-planner'))
  window.addEventListener('resize', outside)
  document.addEventListener('scroll', outside, true)
}
function selected(e) {
  if (!props.stay && e.target.closest('button,a')) close()
}
function arrows(e) {
  if (e.target.matches('input[type=search]') && e.key === 'ArrowDown') {
    const first = panel.value.querySelector('.pl-board-link button,.pl-choices button')
    if (first) {
      e.preventDefault()
      first.focus()
    }
    return
  }
  if (e.target.matches('input,select,textarea')) return
  const items = [...panel.value.querySelectorAll('button:not(:disabled),a')].filter((el) => el.offsetWidth)
  const i = items.indexOf(document.activeElement)
  if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
    e.preventDefault()
    e.stopPropagation()
    const to =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? items.length - 1
          : (i + items.length + (e.key === 'ArrowDown' ? 1 : -1)) % items.length
    items[to]?.focus()
  }
}
async function down() {
  if (!panel.value.matches(':popover-open')) panel.value.showPopover()
  await nextTick()
  position()
  panel.value?.querySelector('input,button:not(:disabled),a')?.focus({ preventScroll: true })
}
onBeforeUnmount(unset)
defineExpose({ close, position })
</script>
<template>
  <button
    ref="trigger"
    type="button"
    v-bind="$attrs"
    :aria-label="label"
    :aria-expanded="open"
    :popovertarget="id"
    @keydown.down.prevent.stop="down"
  >
    <slot name="trigger" />
  </button>
  <div
    ref="panel"
    :id="id"
    popover="auto"
    class="pl-pop"
    :class="{ 'pl-pop-wide': wide }"
    :aria-label="label"
    role="group"
    @beforetoggle="prepare"
    @toggle="toggled"
    @click="selected"
    @keydown="arrows"
    @keydown.esc.stop.prevent="close(true)"
  >
    <slot v-if="open" :close="close" :position="position" />
  </div>
</template>
