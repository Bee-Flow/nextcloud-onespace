<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, ref, watch } from 'vue'
import { Check, ChevronDown } from '@lucide/vue'
import { t } from '../../shared/i18n.js'
import { usePlan, views } from '../model.js'
import Pop from '../components/PlannerPopover.vue'

const p = usePlan()
const bar = ref(null)
const playable = computed(() => p.board?.poker && p.board.poker.status !== 'finished')
const secondary = { tijdlijn: views.tijdlijn, inzicht: views.inzicht, poker: views.poker }
function openSecondary(id, close) {
  close(true)
  p.go(id)
}
function tabKeys(e) {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
  const buttons = [...e.currentTarget.querySelectorAll(':scope > button')].filter((el) => el.offsetWidth)
  const index = buttons.indexOf(e.target)
  if (index < 0 || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
  e.preventDefault()
  const step = e.key === 'ArrowRight' ? 1 : -1
  const to =
    e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length - 1 : (index + step + buttons.length) % buttons.length
  buttons[to].focus()
}

watch(
  [bar, () => p.view, () => p.board?.id],
  () => {
    const tabs = bar.value?.querySelectorAll(':scope > [aria-current]') || []
    const active = [...tabs].find((tab) => tab.offsetWidth)
    active?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  },
  { flush: 'post' },
)
</script>
<template>
  <nav ref="bar" class="pl-tabs" :aria-label="t('Bordweergaven')" @keydown="tabKeys">
    <button
      v-for="(item, id) in views"
      :key="id"
      type="button"
      :class="{ 'pl-secondary-tab': secondary[id] }"
      :aria-current="p.view === id ? 'page' : undefined"
      :aria-label="id === 'poker' ? item.name : undefined"
      :aria-description="id === 'poker' && playable ? t('Actieve ronde') : undefined"
      @click="p.go(id)"
    >
      <component :is="item.icon" /><span>{{ item.name }}</span>
      <span
        v-if="id === 'poker' && playable"
        class="pl-live"
        role="img"
        :aria-label="t('Actieve ronde')"
        :title="t('Actieve stemronde')"
      ></span>
    </button>
    <Pop
      class="pl-more-views"
      :label="secondary[p.view] ? secondary[p.view].name + ' · ' + t('Meer weergaven') : t('Meer weergaven')"
      :aria-current="secondary[p.view] ? 'page' : undefined"
    >
      <template #trigger>
        <span class="pl-truncate">{{ secondary[p.view]?.name || t('Meer') }}</span><ChevronDown />
      </template>
      <template #default="{ close }">
        <button
          type="button"
          v-for="(item, id) in secondary"
          :key="id"
          :aria-current="p.view === id ? 'page' : undefined"
          @click="openSecondary(id, close)"
        >
          <component :is="item.icon" />{{ item.name }}
          <span v-if="id === 'poker' && playable" class="pl-live" role="img" :aria-label="t('Actieve ronde')"></span>
          <Check v-if="p.view === id" class="pl-end" />
        </button>
      </template>
    </Pop>
  </nav>
</template>
