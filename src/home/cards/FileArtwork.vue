<script setup>
import FileIcon from '../FileIcon.vue'

defineProps({ type: { type: String, required: true } })
</script>

<template>
  <!-- Decorative file types only. Never synthesize a file's contents. -->
  <div class="wp-artwork" aria-hidden="true">
    <FileIcon v-if="type === 'folder' || type === 'other'" :type="type" />
    <svg v-else viewBox="0 0 160 112" fill="none">
      <template v-if="type === 'doc' || type === 'pdf'">
        <path d="M40 107V11Q40 5 46 5H104L120 21V107Z" fill="var(--wp-art-paper)" />
        <path d="M104 5V17Q104 21 108 21H120Z" fill="currentColor" opacity=".32" />
        <path d="M53 27H85" stroke="currentColor" stroke-width="6" stroke-linecap="round" />
        <path
          d="M53 41H107M53 49H107M53 57H91M53 72H107M53 80H107M53 88H78"
          stroke="currentColor"
          opacity=".4"
          stroke-width="3"
          stroke-linecap="round"
        />
      </template>
      <template v-else-if="type === 'sheet'">
        <rect x="14" y="12" width="132" height="88" rx="7" fill="var(--wp-art-paper)" />
        <path d="M14 30V19Q14 12 21 12H139Q146 12 146 19V30Z" fill="currentColor" />
        <path d="M14 47H146M14 64H146M14 81H146M48 30V100M81 30V100M114 30V100" stroke="currentColor" opacity=".28" />
        <path d="M30 81V66M63 81V49M96 81V57M129 81V38" stroke="currentColor" stroke-width="13" />
      </template>
      <template v-else-if="type === 'slide'">
        <rect x="12" y="15" width="136" height="82" rx="7" fill="var(--wp-art-paper)" />
        <path d="M28 42H67" stroke="currentColor" stroke-width="7" stroke-linecap="round" />
        <path d="M27 57H62M27 65H51" stroke="currentColor" opacity=".46" stroke-width="4" stroke-linecap="round" />
        <path d="M104 33A25 25 0 1 0 129 58H104Z" fill="currentColor" />
        <path d="M109 28A25 25 0 0 1 134 53H109Z" fill="currentColor" opacity=".45" />
      </template>
      <template v-else>
        <rect x="16" y="10" width="128" height="92" rx="7" fill="var(--wp-art-paper)" />
        <rect x="24" y="18" width="112" height="76" rx="3" fill="currentColor" opacity=".14" />
        <circle cx="55" cy="40" r="11" fill="currentColor" opacity=".65" />
        <path d="M24 75L51 54L83 81L104 65L136 94H24Z" fill="currentColor" opacity=".35" />
        <path d="M48 94L105 40L136 70V94Z" fill="currentColor" />
      </template>
    </svg>
  </div>
</template>
