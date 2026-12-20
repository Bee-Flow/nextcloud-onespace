<script setup>
import { nextTick, onMounted, ref } from 'vue'
import { ArrowRight, X } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import BoardButton from './BoardButton.vue'
import './styles/paste.css'

const props = defineProps({
  board: { type: Object, required: true },
  actions: { type: Object, required: true },
  view: { type: Object, required: true },
})
const modal = ref(null)
const error = ref('')
const { clipboard } = props.actions
const { panel } = props.board
function close() {
  panel.value = ''
  nextTick(() => props.view.stage.value?.focus({ preventScroll: true }))
}
function paste(split) {
  try {
    props.actions.insertNotes(split)
    close()
  } catch (problem) {
    error.value = problem.message
  }
}
onMounted(() => modal.value.showModal())
</script>
<template>
  <dialog
    ref="modal"
    class="wb-paste"
    :aria-label="t('Notities plakken')"
    @keydown.stop
    @cancel.prevent="close"
    @click.self="close"
  >
    <div>
      <div class="wb-heading">
        <h3>{{ t('Notities plakken') }}</h3>
        <BoardButton :icon="X" :label="t('Sluiten')" @click="close" />
      </div>
      <div class="wb-pasted-lines">
        <p v-for="(line, index) in clipboard.lines.slice(0, 3)" :key="index">{{ line.slice(0, 200) }}</p>
        <p v-if="clipboard.lines.length > 3">…</p>
      </div>
      <button type="button" class="wb-paste-choice" :disabled="!clipboard.single" @click="paste(false)">
        <span aria-hidden="true"><i></i></span>
        <span
          ><b>{{ t('Eén plaknotitie') }}</b
          ><small>{{ t('Behoud de tekst en regeleinden.') }}</small></span
        >
        <ArrowRight aria-hidden="true" />
      </button>
      <button type="button" class="wb-paste-choice" :disabled="!clipboard.multiple" @click="paste(true)">
        <span aria-hidden="true"><i v-for="n in 4" :key="n"></i></span>
        <span
          ><b>{{ t('Eén notitie per regel') }}</b
          ><small>{{ t('Maak {count} notities in een raster.', { count: clipboard.lines.length }) }}</small></span
        >
        <ArrowRight aria-hidden="true" />
      </button>
      <p v-if="error" role="alert">{{ error }}</p>
    </div>
  </dialog>
</template>
