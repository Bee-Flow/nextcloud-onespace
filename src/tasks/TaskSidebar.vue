<script setup>
import { ArrowUpRight, Columns3, List, LockKeyhole, Plus, X } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { navigate } from '../shared/navigate.js'

defineProps({
  screen: String,
  filters: Array,
  counts: Object,
  personal: Array,
  oldBoards: Array,
  projects: Array,
  canCreate: Boolean,
})
const emit = defineEmits(['select', 'newList', 'close'])
</script>

<template>
  <div class="wt-side-heading">
    <strong>{{ t('Taken') }}</strong><button
      class="wt-icon wt-mobile"
      :aria-label="t('Lijsten sluiten')"
      @click="emit('close')"
    >
      <X />
    </button>
  </div>
  <nav :aria-label="t('Filter taken')">
    <button
      v-for="view in filters"
      :key="view.id"
      :aria-current="screen === view.id ? 'page' : null"
      @click="emit('select', view.id)"
    >
      <component :is="view.icon" :style="{ '--tint': view.accent }" /><span>{{ view.name }}</span
      ><small>{{ counts[view.id] || '' }}</small>
    </button>
  </nav>
  <div class="wt-side-line"></div>
  <div class="wt-side-sub">
    <h3>{{ t('Mijn lijsten') }}</h3>
    <button class="wt-icon" :aria-label="t('Nieuwe lijst')" :title="t('Nieuwe lijst')" @click="emit('newList')">
      <Plus />
    </button>
  </div>
  <nav :aria-label="t('Mijn lijsten')">
    <button
      v-for="s in personal"
      :key="s.key"
      :aria-current="screen === s.key ? 'page' : null"
      :title="s.name"
      @click="emit('select', s.key)"
    >
      <List :style="{ '--tint': s.color }" /><span>{{ s.name }}</span
      ><LockKeyhole v-if="s.readOnly" class="wt-lock" /><small>{{ counts[s.key] || '' }}</small>
    </button>
  </nav>
  <button v-if="canCreate" class="wt-add-list" @click="emit('newList')"><Plus />{{ t('Lijst maken') }}</button>
  <template v-if="projects.length">
    <div class="wt-side-sub">
      <h3>{{ t('Planner') }}</h3>
      <button class="wt-icon" :aria-label="t('Naar Planner')" :title="t('Naar Planner')" @click="navigate('planner')">
        <ArrowUpRight />
      </button>
    </div>
    <nav :aria-label="t('Planner')">
      <button
        v-for="s in projects"
        :key="s.key"
        :aria-current="screen === s.key ? 'page' : null"
        :title="s.name"
        @click="emit('select', s.key)"
      >
        <Columns3 /><span>{{ s.name }}</span
        ><small>{{ counts[s.key] || '' }}</small>
      </button>
    </nav>
  </template>
  <template v-if="oldBoards.length">
    <div class="wt-side-sub">
      <h3>{{ t('Oude borden') }}</h3>
    </div>
    <nav :aria-label="t('Uit Deck')">
      <button
        v-for="s in oldBoards"
        :key="s.key"
        :aria-current="screen === s.key ? 'page' : null"
        :title="s.name"
        @click="emit('select', s.key)"
      >
        <Columns3 /><span>{{ s.name.replace(/^Deck: /, '') }}</span
        ><LockKeyhole class="wt-lock" />
      </button>
    </nav>
  </template>
</template>
