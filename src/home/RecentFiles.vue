<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import RecentFile from './RecentFile.vue'

const props = defineProps({ picks: Array, now: Date, pending: Set })
const emit = defineEmits(['favorite', 'copy'])
const track = ref(null)
let observer
const back = ref(false)
const forward = ref(false)
function edges() {
  const el = track.value
  const offset = Math.abs(el.scrollLeft)
  back.value = offset > 2
  forward.value = offset + el.clientWidth < el.scrollWidth - 2
}
function slide(direction) {
  const cards = track.value.children
  if (cards.length < 2) return
  track.value.scrollBy({ left: direction * (cards[1].offsetLeft - cards[0].offsetLeft) })
}

watch(() => props.picks, edges, { flush: 'post' })
onMounted(() => {
  edges()
  observer = new ResizeObserver(edges)
  observer.observe(track.value)
})
onBeforeUnmount(() => observer.disconnect())
</script>
<template>
  <section class="wp-resume" :aria-label="t('Verder werken')">
    <div class="wp-heading">
      <h3>{{ t('Verder werken') }}</h3>
      <div v-if="back || forward" class="wp-arrows">
        <button :disabled="!back" :aria-label="t('Vorige bestanden')" @click="slide(-1)"><ChevronLeft /></button>
        <button :disabled="!forward" :aria-label="t('Volgende bestanden')" @click="slide(1)"><ChevronRight /></button>
      </div>
    </div>
    <div ref="track" class="wp-track" @scroll.passive="edges">
      <RecentFile
        v-for="file in picks"
        :key="file.id + file.etag"
        :file="file"
        :now="now"
        :busy="pending.has(file.id)"
        @favorite="emit('favorite', $event)"
        @copy="emit('copy', $event)"
      />
    </div>
  </section>
</template>
