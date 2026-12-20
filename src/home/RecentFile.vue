<script setup>
import { t } from '../shared/i18n.js'
import { ref } from 'vue'
import { Star } from '@lucide/vue'
import { openFile, previewUrl, kind, changed, locationName } from './files.js'
import FileMenu from './FileMenu.vue'
import FileIcon from './FileIcon.vue'
defineProps({ file: Object, now: Date, busy: Boolean })
defineEmits(['favorite', 'copy'])
const failed = ref(false)
</script>
<template>
  <article class="wp-card">
    <a :href="openFile(file.id)" :title="file.path">
      <div class="wp-preview" :class="'wp-' + kind(file)">
        <img
          v-if="file.preview && !failed"
          :src="previewUrl(file)"
          alt=""
          loading="lazy"
          :class="['image', 'slide'].includes(kind(file)) ? 'wp-bleed' : 'wp-page'"
          @error="failed = true"
        />
        <FileIcon v-else :type="kind(file)" />
      </div>
      <div class="wp-caption">
        <FileIcon :type="kind(file)" />
        <div>
          <strong>{{ file.name }}</strong>
          <span>{{ locationName(file) }} · {{ changed(file.mtime, now) }}</span>
        </div>
      </div>
    </a>
    <button
      class="wp-star"
      :aria-pressed="file.favorite"
      :aria-label="t('Favoriet {name}', { name: file.name })"
      :title="file.favorite ? t('Uit favorieten verwijderen') : t('Toevoegen aan favorieten')"
      :disabled="busy"
      @click="$emit('favorite', file)"
    >
      <Star :fill="file.favorite ? 'currentColor' : 'none'" />
    </button>
    <FileMenu :file="file" preview @copy="$emit('copy', $event)" />
  </article>
</template>
