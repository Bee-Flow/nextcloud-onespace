<script setup>
import { onMounted, ref } from 'vue'
import { ArrowUpRight, CheckSquare, FileUp, Square, X } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { samples } from './templates.js'
import { importDrawing } from './excalidraw.js'
import BoardButton from './BoardButton.vue'
import BoardPreview from './BoardPreview.vue'

const props = defineProps({ board: { type: Object, required: true } })
const modal = ref(null)
const upload = ref(null)
const blank = ref(false)
const warning = ref('')
const { panel, template, append, notice } = props.board
function place(name) {
  try {
    template(name, blank.value)
  } catch (error) {
    warning.value = error.message
  }
}
async function loadFile() {
  const file = upload.value.files[0]
  if (!file) return
  upload.value.value = ''
  try {
    const { entries, skipped } = await importDrawing(file)
    if (!modal.value?.open) return
    append(entries)
    if (skipped) notice(t('Niet-ondersteunde objecten overgeslagen: {count}', { count: skipped }))
  } catch (error) {
    warning.value = error.message
  }
}
onMounted(() => modal.value.showModal())
</script>
<template>
  <dialog
    ref="modal"
    class="wb-gallery"
    :aria-label="t('Sjablonen')"
    @cancel.prevent="panel = ''"
    @click.self="panel = ''"
  >
    <div class="wb-gallery-body">
      <div class="wb-gallery-top">
        <h3>{{ t('Sjablonen') }}</h3>
        <BoardButton
          :icon="blank ? CheckSquare : Square"
          :label="t('Met lege notities beginnen')"
          :aria-pressed="blank"
          @click="blank = !blank"
        >
          {{ t('Met lege notities beginnen') }}
        </BoardButton>
        <BoardButton :icon="X" :label="t('Sluiten')" @click="panel = ''" />
      </div>
      <p v-if="warning" role="alert">{{ warning }}</p>
      <div class="wb-samples">
        <button
          v-for="sample in samples"
          :key="sample.name"
          type="button"
          class="wb-template"
          @click="place(sample.name)"
        >
          <BoardPreview :items="sample.items" :padding="50" />
          <span
            ><b>{{ sample.title }}</b
            ><ArrowUpRight aria-hidden="true"
          /></span>
          <small>{{ sample.hint }}</small>
        </button>
        <button type="button" class="wb-import" @click="upload.click()">
          <span class="wb-import-picture"><FileUp aria-hidden="true" /></span>
          <b>{{ t('Excalidraw importeren') }}</b>
          <small>{{ t('Alleen basisvormen, lijnen, kaders en tekst.') }}</small>
        </button>
        <input
          ref="upload"
          type="file"
          accept=".excalidraw"
          hidden
          :aria-label="t('Excalidraw-bestand')"
          @change="loadFile"
        />
      </div>
    </div>
  </dialog>
</template>
