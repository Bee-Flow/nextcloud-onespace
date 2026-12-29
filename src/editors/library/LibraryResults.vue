<script setup>
import { generateUrl } from '@nextcloud/router'
import { ChevronRight, Folder, Image } from '@lucide/vue'
import { locale, t } from '../../shared/i18n.js'
import { displayName, parent } from '../documents.js'
import { editorIcons } from './icons.js'

const props = defineProps({ kind: { type: String, required: true }, items: { type: Array, required: true } })
defineEmits(['open'])
const photo = props.kind === 'photoeditor'
const date = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric' })

function preview(file) {
  return (
    generateUrl('/core/preview') +
    '?' +
    new URLSearchParams({ fileId: file.id, x: 440, y: 240, mode: 'cover', a: 1, etag: file.etag })
  )
}
function location(path) {
  const folder = parent(path)
  return folder === '/' ? t('Mijn bestanden') : folder
}
</script>
<template>
  <div :class="photo ? 'oe-gallery' : 'oe-list'">
    <button v-for="item of items" :key="item.id" :title="displayName(item.path)" @click="$emit('open', item.id)">
      <span v-if="photo" class="oe-preview">
        <Image /><img
          v-if="item.preview"
          loading="lazy"
          :src="preview(item)"
          alt=""
          @error="$event.target.hidden = true"
        />
      </span>
      <component :is="editorIcons[kind]" v-else class="oe-symbol" />
      <span class="oe-filename">{{ displayName(item.name) }}</span>
      <span class="oe-location"><Folder />{{ location(item.path) }}</span>
      <time v-if="item.mtime">{{ date.format(item.mtime * 1000) }}</time>
      <ChevronRight v-if="!photo" class="oe-forward" :size="16" />
    </button>
  </div>
</template>
