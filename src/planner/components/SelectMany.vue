<script setup>
import { t, language } from '../../shared/i18n.js'
import { computed, ref } from 'vue'
import { Plus, X, Search, Check } from '@lucide/vue'
import Avatar from './UserAvatar.vue'
import Mark from './CardMark.vue'
import Pop from './PlannerPopover.vue'
const props = defineProps({ kind: String, items: Array, label: String, disabled: Boolean, self: String })
const model = defineModel({ required: true })
const term = ref('')
const selected = computed(() => model.value.map((id) => props.items.find((i) => i.id === id) || { id, title: id }))
const title = (i) => i.name || i.title || i.id
const shown = computed(() => {
  const q = term.value.trim().toLocaleLowerCase(language)
  return props.items.filter((i) => !q || [title(i), i.id, i.key].join(' ').toLocaleLowerCase(language).includes(q))
})
function toggle(id) {
  const current = model.value
  model.value = current.includes(id) ? current.filter((x) => x !== id) : [...current, id]
}
</script>
<template>
  <div class="pl-field pl-many">
    <span>{{ label }}</span>
    <div class="pl-row">
      <span class="pl-muted" v-if="disabled && !selected.length">{{ t('Geen') }}</span>
      <span
        v-for="i in selected"
        :key="i.id"
        class="pl-value"
        :class="{ 'pl-chip': kind === 'label' }"
        :style="{ '--pl-color': i.color }"
        :title="title(i)"
      >
        <Avatar v-if="kind === 'person'" :uid="i.id" :name="i.name" />
        <Mark v-if="kind === 'card' && i.type" :type="i.type" />
        <span class="pl-truncate">{{ kind === 'card' && i.key ? i.key : title(i) }}</span>
        <button
          v-if="!disabled"
          type="button"
          class="pl-icon"
          :aria-label="t('{name} weghalen', { name: title(i) })"
          @click="toggle(i.id)"
        >
          <X />
        </button>
      </span>
      <Pop
        v-if="!disabled"
        class="pl-alt pl-compact"
        :label="selected.length ? t('{label} wijzigen', { label }) : t('{label} wijzigen · Kiezen', { label })"
        stay
        quick
        @opened="term = ''"
      >
        <template #trigger
          ><Plus /><span v-if="!selected.length">{{ t('Kiezen') }}</span></template
        >
        <template #default="{ close }">
          <div class="pl-find">
            <Search /><input
              type="search"
              v-model="term"
              :aria-label="t('{label} zoeken', { label })"
              :placeholder="t('Zoeken')"
            />
          </div>
          <div class="pl-choices">
            <button
              type="button"
              v-for="i in shown"
              :key="i.id"
              :aria-pressed="model.includes(i.id)"
              @click="toggle(i.id)"
            >
              <Avatar v-if="kind === 'person'" :uid="i.id" :name="i.name" />
              <Mark v-if="kind === 'card'" :type="i.type" />
              <span v-if="kind === 'label'" class="pl-dot" :style="{ background: i.color }"></span>
              <span>{{ i.key ? i.key + ' · ' : '' }}{{ title(i) }}</span>
              <Check v-if="model.includes(i.id)" class="pl-end" />
            </button>
            <p v-if="!shown.length" class="pl-muted">
              {{ term ? t('Geen resultaten') : t('Geen opties beschikbaar') }}
            </p>
          </div>
          <div class="pl-pop-foot">
            <button type="button" class="pl-link" :disabled="!model.length" @click="model = []">
              {{ t('Wissen') }}
            </button>
            <button type="button" class="pl-primary" @click="close(true)">{{ t('Gereed') }}</button>
          </div>
        </template>
      </Pop>
      <button
        v-if="self && !disabled && !model.includes(self) && items.some((i) => i.id === self)"
        type="button"
        class="pl-link"
        @click="toggle(self)"
      >
        {{ t('Aan mij toewijzen') }}
      </button>
    </div>
  </div>
</template>
