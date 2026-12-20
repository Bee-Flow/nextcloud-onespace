<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed, reactive, ref } from 'vue'
import Planner from './planner/Planner.vue'
import PlannerSidebar from './planner/PlannerSidebar.vue'
import PlannerToggle from './planner/PlannerToggle.vue'
import { createPlanner } from './planner/store/create-planner.js'
import { usePlannerNavigation } from './planner/usePlannerNavigation.js'
import Tasks from './tasks/Tasks.vue'
import { useTaskView } from './tasks/useTaskView.js'
import { useListNames } from './tasks/useListNames.js'

const props = defineProps({
  screen: { type: Object, required: true },
  opened: { type: Object, required: true },
  data: { type: Object, required: true },
})
const host = ref(null)
const board = computed(() => props.screen.app === 'planner')
const personal = computed(() => props.screen.app === 'tasks')
const visible = computed(() => board.value || personal.value)
const path = computed(() => props.opened.planner || '')
const planner = createPlanner(reactive({ active: board, visible, path }))
const tasks = useTaskView(props.data)
const menu = usePlannerNavigation({ host, board, visible, planner, tasks, data: props.data })
const lists = useListNames(computed(() => board.value && menu.visible))

// Keep the editor roots and their dialogs mounted when moving between
// personal work and boards. Only the visible view owns the navigation.
</script>
<template>
  <div ref="host" id="wp-planning" :class="{ 'pw-drawer': menu.drawer }">
    <PlannerSidebar v-if="board" :menu="menu" :lists="lists" />
    <Planner
      v-if="'planner' in opened"
      v-show="board"
      :store="planner"
      :active="board"
      :path="path"
      :inert="board && menu.drawer"
    >
      <template #navigation><PlannerToggle :menu="menu" /></template>
    </Planner>
    <Tasks
      v-if="'tasks' in opened"
      v-show="personal"
      :active="personal"
      :path="opened.tasks"
      :draft="screen.draft"
      :data="data"
      :view="tasks"
    >
      <template #sidebar><PlannerSidebar v-if="personal" :menu="menu" :lists="lists" /></template>
      <template #navigation><PlannerToggle class="wt-mobile" :menu="menu" /></template>
    </Tasks>
  </div>
</template>
