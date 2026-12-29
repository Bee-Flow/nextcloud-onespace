<script setup>
import { nextTick, onMounted, onBeforeUnmount, ref, useId, watch } from 'vue'
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { moveFileFocus } from '../../shared/file-strip.js'
import { t } from '../../shared/i18n.js'
import FileCard from './FileCard.vue'

const props = defineProps({ picks: Array, now: Date, pending: Set })
const emit = defineEmits(['favorite', 'copy'])
const trackId = useId()
const track = ref(null)
const previous = ref(null)
const next = ref(null)
const fileLink = '.wp-card > a'
let observer
const back = ref(false)
const forward = ref(false)
function edges() {
  const el = track.value
  if (!el?.clientWidth) return
  const offset = Math.abs(el.scrollLeft)
  back.value = offset > 2
  forward.value = offset + el.clientWidth < el.scrollWidth - 2

  // Keep the remaining direction reachable when the focused arrow is
  // disabled. A wider viewport may remove both arrows in the same update.
  const active = document.activeElement
  if ((active === previous.value && !back.value) || (active === next.value && !forward.value)) {
    nextTick(() => {
      const target = back.value ? previous.value : forward.value ? next.value : track.value?.querySelector(fileLink)
      target?.focus({ preventScroll: true })
    })
  }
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
        <button
          ref="previous"
          :disabled="!back"
          :aria-controls="trackId"
          :aria-label="t('Vorige bestanden')"
          @click="slide(-1)"
        >
          <ChevronLeft />
        </button>
        <button
          ref="next"
          :disabled="!forward"
          :aria-controls="trackId"
          :aria-label="t('Volgende bestanden')"
          @click="slide(1)"
        >
          <ChevronRight />
        </button>
      </div>
    </div>
    <div
      :id="trackId"
      ref="track"
      class="wp-track"
      @scroll.passive="edges"
      @keydown.exact="moveFileFocus($event, track, fileLink)"
    >
      <FileCard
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
