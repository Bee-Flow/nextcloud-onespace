<script setup>
import { inject, onMounted, ref } from 'vue'
import { ArrowUpRight, ChevronDown, Image } from '@lucide/vue'
import { t } from '../../shared/i18n.js'

const props = defineProps({ kind: { type: String, required: true } })
defineEmits(['create'])
const { DiagramScene, BoardPreview, previews, samplePhoto } = inject('library')
const choices = previews(props.kind)
const expanded = ref(false)
const sample = ref(null)

onMounted(() => {
  const canvas = sample.value
  if (canvas) canvas.getContext('2d').drawImage(samplePhoto(), 0, 0, canvas.width, canvas.height)
})
</script>
<template>
  <button v-if="kind === 'photoeditor'" type="button" class="oe-sample" @click="$emit('create')">
    <canvas ref="sample" width="1440" height="960" aria-hidden="true" />
    <span><Image />{{ t('Probeer een voorbeeldfoto') }}<ArrowUpRight /></span>
  </button>
  <section v-else class="oe-starters" :aria-label="t('Sjablonen')">
    <div class="oe-template-heading">
      <h2>{{ t('Sjablonen') }}</h2>
      <button class="oe-btn" :aria-expanded="expanded" @click="expanded = !expanded">
        {{ expanded ? t('Minder tonen') : t('Meer tonen') }} <ChevronDown />
      </button>
    </div>
    <div class="oe-templates" :class="{ 'oe-expanded': expanded }">
      <button v-for="choice of choices" :key="choice.id" @click="$emit('create', choice.id)">
        <span class="oe-thumb">
          <svg v-if="choice.page" viewBox="0 0 1200 740" aria-hidden="true"><DiagramScene :page="choice.page" /></svg>
          <BoardPreview v-else :items="choice.items" />
        </span>
        <span>{{ choice.name }}</span>
      </button>
    </div>
  </section>
</template>
