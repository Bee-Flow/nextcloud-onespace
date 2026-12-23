<script setup>
import { computed, ref } from 'vue'
import { ArrowDown, ArrowUp, GripVertical, ListChecks, Plus, X } from '@lucide/vue'
import { t } from '../../shared/i18n.js'
import { percent } from '../model.js'
import { vSort } from '../board/sortable.js'

defineProps({ edit: Boolean })
const emit = defineEmits(['add'])
const checks = defineModel({ type: Array, required: true })
const step = defineModel('step', { type: String, required: true })
const listInput = ref(null)
const completed = computed(() => checks.value.filter((item) => item.done).length)
const progress = computed(() => percent(completed.value, checks.value.length))

function addStep() {
  if (!step.value.trim()) return
  emit('add')
  listInput.value?.focus()
}
function update(index, patch) {
  const next = checks.value.slice()
  next[index] = { ...next[index], ...patch }
  checks.value = next
}
function remove(index) {
  checks.value = checks.value.filter((_, i) => i !== index)
}
function orderStep({ oldIndex, newIndex }) {
  const next = checks.value.slice()
  next.splice(newIndex, 0, next.splice(oldIndex, 1)[0])
  checks.value = next
}
</script>
<template>
  <section v-if="edit || checks.length" class="pl-section" data-section="checks" tabindex="-1">
    <h3>
      <ListChecks />{{ t('Checklist')
      }}<span v-if="checks.length" class="pl-count">{{ completed }}/{{ checks.length }}</span>
    </h3>
    <div class="pl-meter" v-if="checks.length"><span :style="{ width: progress + '%' }"></span></div>
    <div class="pl-steps" v-sort="{ handle: '.pl-step-handle', draggable: '.pl-step', lock: !edit, change: orderStep }">
      <div v-for="(item, i) in checks" :key="item.id || i" class="pl-step" :class="{ 'pl-step-done': item.done }">
        <GripVertical v-if="edit" class="pl-grab pl-step-handle" :size="15" aria-hidden="true" />
        <input
          type="checkbox"
          :checked="item.done"
          @change="update(i, { done: $event.target.checked })"
          :disabled="!edit"
          :aria-label="t('Stap {step} klaar', { step: i + 1 })"
        />
        <input
          v-if="edit"
          :aria-label="t('Stap {step}', { step: i + 1 })"
          type="text"
          :value="item.text"
          @input="update(i, { text: $event.target.value })"
          maxlength="500"
          required
          @keydown.enter.exact.prevent="listInput.focus()"
        />
        <span v-else>{{ item.text }}</span>
        <template v-if="edit">
          <button
            class="pl-icon pl-order"
            v-if="i > 0"
            type="button"
            :title="t('Stap omhoog')"
            @click="orderStep({ oldIndex: i, newIndex: i - 1 })"
          >
            <ArrowUp />
          </button>
          <button
            class="pl-icon pl-order"
            v-if="i < checks.length - 1"
            type="button"
            :title="t('Stap omlaag')"
            @click="orderStep({ oldIndex: i, newIndex: i + 1 })"
          >
            <ArrowDown />
          </button>
          <button
            class="pl-icon"
            type="button"
            :aria-label="t('Stap {step} verwijderen', { step: i + 1 })"
            @click="remove(i)"
          >
            <X />
          </button>
        </template>
      </div>
    </div>
    <div v-if="edit" class="pl-line">
      <input
        data-pl-field="checks"
        ref="listInput"
        type="text"
        v-model="step"
        maxlength="500"
        :aria-label="t('Nieuwe stap')"
        :placeholder="t('Voeg een stap toe')"
        @keydown.enter.exact.prevent="addStep"
      />
      <button type="button" class="pl-alt" :disabled="!step.trim()" :aria-label="t('Stap toevoegen')" @click="addStep">
        <Plus />
      </button>
    </div>
  </section>
</template>
