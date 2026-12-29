<script setup>
import { computed, ref } from 'vue'
import { openFile, previewUrl, kind, changed, locationName } from '../files.js'
import { fileSize } from '../../shared/file-size.js'
import FileMenu from '../FileMenu.vue'
import FileIcon from '../FileIcon.vue'
import FileFavorite from '../FileFavorite.vue'
import FileArtwork from './FileArtwork.vue'

const props = defineProps({ file: Object, now: Date, busy: Boolean, showSize: Boolean })
defineEmits(['favorite', 'copy'])
const failed = ref(false)
const type = computed(() => kind(props.file))
</script>
<template>
  <article class="wp-card">
    <a :href="openFile(file.id)" :title="file.path">
      <div class="wp-preview" :class="'wp-' + type">
        <img
          v-if="file.preview && !failed"
          :src="previewUrl(file)"
          alt=""
          loading="lazy"
          :class="['image', 'slide'].includes(type) ? 'wp-bleed' : 'wp-page'"
          @error="failed = true"
        />
        <FileArtwork v-else :type="type" />
      </div>
      <div class="wp-caption">
        <FileIcon :type="type" />
        <div>
          <strong dir="auto">{{ file.name }}</strong>
          <span>
            <bdi>{{ locationName(file) }}</bdi>
            · {{ showSize && !file.folder ? fileSize(file.size) : changed(file.mtime, now) }}
          </span>
        </div>
      </div>
    </a>
    <FileFavorite :file="file" :busy="busy" @favorite="$emit('favorite', $event)" />
    <FileMenu :file="file" preview @copy="$emit('copy', $event)" />
  </article>
</template>
