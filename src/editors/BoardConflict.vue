<script setup>
import { computed, inject, ref, watch } from 'vue'
import { ChevronLeft, ChevronRight, LockKeyhole, Columns2 } from '@lucide/vue'
import { t, n } from '../shared/i18n.js'
import EditorDialog from './EditorDialog.vue'
import './styles/conflicts.css'

const props = defineProps({ conflict: { type: Object, required: true }, readOnly: Boolean })
const emit = defineEmits(['copy', 'resolve'])
const { BoardPreview } = inject('library')
const page = ref(0)
const changes = computed(() => props.conflict.entries)
const count = computed(() => changes.value.length)
const preferences = ref(new Map())
const review = ref(false)
const updated = ref(false)
const current = computed(() => changes.value[page.value])
const moved = computed(() => {
  const { ours, shared } = current.value
  return ours && shared && ['x', 'y', 'w', 'h'].some((key) => ours[key] !== shared[key])
})
const versions = computed(() => [
  { title: t('Jouw versie'), item: current.value.ours },
  { title: t('Gedeelde versie'), item: current.value.shared },
])

function restart() {
  preferences.value.clear()
  page.value = 0
}
watch(changes, (next, previous) => {
  // A new edit elsewhere on the board does not invalidate these choices.
  if (JSON.stringify(next) === JSON.stringify(previous)) return
  restart()
  updated.value = review.value
})
watch(
  () => props.readOnly,
  () => {
    review.value = false
    restart()
  },
)
function open() {
  review.value = true
  updated.value = false
}
function choose(choice) {
  if (count.value === 1) {
    review.value = false
    emit('resolve', choice, changes.value)
    return
  }
  preferences.value.set(current.value.id, choice)
  const next = changes.value.findIndex(({ id }) => !preferences.value.has(id))
  if (next >= 0) page.value = next
}
function apply() {
  if (preferences.value.size !== count.value) return
  review.value = false
  emit('resolve', new Map(preferences.value), changes.value)
}
</script>

<template>
  <div class="oe-warning" role="alert">
    <span>{{
      n('Jullie hebben hetzelfde object gewijzigd.', 'Jullie hebben {count} dezelfde objecten gewijzigd.', count)
    }}</span>
    <button class="oe-btn oe-secondary" @click="open"><Columns2 />{{ t('Vergelijken') }}</button>
    <button v-if="!readOnly" class="oe-btn" @click="emit('resolve', 'both')">{{ t('Beide behouden') }}</button>
    <button class="oe-btn" @click="emit('resolve', 'remote')">{{ t('Gedeelde versie gebruiken') }}</button>
    <button class="oe-btn" @click="emit('copy')">{{ t('Kopie opslaan') }}</button>
  </div>
  <EditorDialog v-if="review" :title="t('Wijzigingen vergelijken')" @close="review = false">
    <div class="oe-review">
      <p v-if="updated" role="status">{{ t('Er zijn nieuwe wijzigingen. Controleer de versies opnieuw.') }}</p>
      <div v-if="count > 1" class="oe-review-pages">
        <button class="oe-btn oe-square" :aria-label="t('Vorige')" :disabled="page === 0" @click="page--">
          <ChevronLeft />
        </button>
        <span aria-live="polite">{{ t('Object {index} van {total}', { index: page + 1, total: count }) }}</span>
        <button class="oe-btn oe-square" :aria-label="t('Volgende')" :disabled="page === count - 1" @click="page++">
          <ChevronRight />
        </button>
      </div>
      <div class="oe-review-pair" :key="current.id">
        <section v-for="{ item, title } in versions" :key="title">
          <h3>{{ title }}</h3>
          <template v-if="item">
            <BoardPreview v-if="item.type !== 'comment'" :items="[item]" />
            <strong v-else>{{ item.by }}</strong>
            <p v-if="item.text" dir="auto" tabindex="0">{{ item.text }}</p>
            <small v-if="item.locked"><LockKeyhole />{{ t('Vergrendeld') }}</small>
            <small v-if="moved">
              {{ t('Positie') }} {{ Math.round(item.x) }}, {{ Math.round(item.y) }} · {{ Math.round(item.w) }} ×
              {{ Math.round(item.h) }}
            </small>
          </template>
          <p v-else>{{ t('Verwijderd') }}</p>
        </section>
      </div>
      <p v-if="!current.ours || !current.shared">
        {{ t('Met beide behouden blijft het overgebleven object op het bord.') }}
      </p>
      <p v-else-if="!readOnly">
        {{ t('Als je beide versies behoudt, komt jouw versie als kopie naast de gedeelde versie te staan.') }}
      </p>
      <footer>
        <button
          v-if="!readOnly"
          class="oe-btn"
          :class="count === 1 ? 'oe-primary' : 'oe-secondary'"
          :aria-pressed="count > 1 ? preferences.get(current.id) === 'both' : undefined"
          @click="choose('both')"
        >
          {{ t('Beide behouden') }}
        </button>
        <button
          class="oe-btn oe-secondary"
          :aria-pressed="count > 1 ? preferences.get(current.id) === 'remote' : undefined"
          @click="choose('remote')"
        >
          {{ t('Gedeelde versie gebruiken') }}
        </button>
        <button v-if="count > 1" class="oe-btn oe-primary" :disabled="preferences.size !== count" @click="apply">
          {{ t('Keuzes toepassen') }} ({{ preferences.size }}/{{ count }})
        </button>
      </footer>
    </div>
  </EditorDialog>
</template>
