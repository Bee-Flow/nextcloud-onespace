<script setup>
import { File, Image, FolderClosed } from '@lucide/vue'
defineProps({ type: String })
const palettes = {
  doc: ['#164bae', '#3278d8', '#dfedff'],
  sheet: ['#047151', '#20a474', '#d8f6e8'],
  slide: ['#bb3b1a', '#ef7242', '#ffeadc'],
  pdf: ['#c62e3b', '#e84954', '#ffe7e6'],
}
</script>
<template>
  <span class="wp-file-icon" aria-hidden="true">
    <FolderClosed v-if="type === 'folder'" fill="#ffcc57" stroke="#dc9120" />
    <Image v-else-if="type === 'image'" fill="#f3eaff" stroke="#9052c6" />
    <File v-else-if="!palettes[type]" stroke="#63768e" />
    <svg
      v-else
      viewBox="0 0 32 34"
      :style="{ '--strong': palettes[type][0], '--mid': palettes[type][1], '--tint': palettes[type][2] }"
    >
      <path d="M7 4q0-2 2-2h13l8 8v20q0 2-2 2H9q-2 0-2-2Z" fill="var(--tint)" stroke="var(--mid)" stroke-width="1.2" />
      <path d="M22 2v6q0 2 2 2h6Z" fill="var(--mid)" />
      <path
        v-if="type === 'sheet'"
        d="M13 14h13v13H13zM19 14v13m-6-9h13m-13 4h13"
        stroke="var(--mid)"
        fill="none"
        stroke-width="1.4"
      />
      <g v-else-if="type === 'slide'" fill="var(--mid)">
        <path d="M20 14a7 7 0 1 0 7 7h-7zM22 13v6h6a6 6 0 0 0-6-6" />
      </g>
      <path v-else d="M12 14h13m-13 4h13m-13 4h13m-13 4h9" stroke="var(--mid)" stroke-width="1.6" />
      <rect x="1" y="12" :width="type === 'pdf' ? 23 : 16" height="16" rx="2.5" fill="var(--strong)" />
      <path v-if="type === 'doc'" d="M4.6 17h8.8m-8.8 3h7m-7 3h8.8" stroke="#fff" stroke-width="1.5" />
      <path v-if="type === 'sheet'" d="M5 24v-5m4 5v-8m4 8v-6" stroke="#fff" stroke-width="2.2" />
      <path v-if="type === 'slide'" d="M7 16v8l6-4Z" fill="#fff" />
      <text
        v-if="type === 'pdf'"
        x="12.5"
        y="23.2"
        fill="#fff"
        font-family="Arial,sans-serif"
        font-weight="700"
        font-size="9"
        text-anchor="middle"
      >
        PDF
      </text>
    </svg>
  </span>
</template>
