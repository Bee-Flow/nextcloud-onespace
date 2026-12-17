<script setup>
import { ref, useId, onBeforeUnmount } from 'vue'
defineOptions({ inheritAttrs: false })
const id = useId()
const trigger = ref(null)
const panel = ref(null)
const open = ref(false)

function hide(event) {
  if (!(event?.target instanceof Node) || !panel.value?.contains(event.target)) panel.value?.hidePopover()
}
function cleanup() {
  window.removeEventListener('resize', hide)
  document.removeEventListener('scroll', hide, true)
}
function position(event) {
  open.value = event.newState === 'open'
  cleanup()
  if (!open.value) return
  const anchor = trigger.value.getBoundingClientRect()
  const box = panel.value.getBoundingClientRect()
  const left = Math.max(8, Math.min(anchor.left, window.innerWidth - box.width - 8))
  const above = anchor.bottom + box.height + 12 > window.innerHeight && anchor.top > box.height + 12
  const top = above ? anchor.top - box.height - 5 : Math.min(anchor.bottom + 5, window.innerHeight - box.height - 8)
  Object.assign(panel.value.style, { left: left + 'px', top: Math.max(8, top) + 'px' })
  window.addEventListener('resize', hide)
  document.addEventListener('scroll', hide, true)
}
function openFirst() {
  panel.value.showPopover()
  panel.value.querySelector('button,a')?.focus()
}
function key(event) {
  const elements = [...panel.value.querySelectorAll('a,button:not(:disabled)')]
  const index = elements.indexOf(document.activeElement)
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    elements[(index + elements.length + (event.key === 'ArrowDown' ? 1 : -1)) % elements.length]?.focus()
  }
}
function select(event) {
  if (event.target.closest('button,a')) {
    panel.value.hidePopover()
    if (!document.querySelector('dialog[open]')) trigger.value?.focus({ preventScroll: true })
  }
}
onBeforeUnmount(cleanup)
</script>
<template>
  <button ref="trigger" v-bind="$attrs" :popovertarget="id" :aria-expanded="open" @keydown.down.prevent="openFirst">
    <slot name="button" />
  </button>
  <div :id="id" ref="panel" class="wp-popover" popover="auto" @toggle="position" @keydown="key" @click="select">
    <slot />
  </div>
</template>
