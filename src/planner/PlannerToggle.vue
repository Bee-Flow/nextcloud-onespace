<script setup>
import { PanelLeft } from '@lucide/vue'
import { t } from '../shared/i18n.js'
defineProps({ menu: Object })
</script>
<template>
  <button
    v-show="!menu.visible || menu.drawer"
    type="button"
    class="pw-toggle"
    aria-controls="wt-sidebar"
    :aria-expanded="menu.visible"
    :aria-label="t('Planner-navigatie openen')"
    :title="t('Planner-navigatie openen')"
    @click="menu.toggle"
  >
    <PanelLeft />
  </button>
</template>
