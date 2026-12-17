<script setup>
import { reactive, shallowRef, onBeforeUnmount, onMounted } from 'vue'
import { readWorkspacePath } from './shared/workspace-url.js'
import HomeView from './home/HomeView.vue'
import Planner from './planner/Planner.vue'
import Bookings from './bookings/Bookings.vue'
import Tasks from './tasks/Tasks.vue'
const apps = { planner: Planner, bookings: Bookings, tasks: Tasks }
const opened = reactive({})
const screen = shallowRef({ app: 'home', path: '' })
function select({ detail }) {
  if (Object.hasOwn(apps, detail.app)) opened[detail.app] = detail.path || ''
  screen.value = detail
}
onMounted(() => {
  window.addEventListener('wp:view', select)
  if (window.oneSpaceView) select({ detail: window.oneSpaceView })
  else {
    const { app, path } = readWorkspacePath(location.hash.slice(2))
    if (Object.hasOwn(apps, app)) select({ detail: { app, path } })
  }
})
onBeforeUnmount(() => window.removeEventListener('wp:view', select))
</script>
<template>
  <main v-show="screen.app === 'home'" id="onespace-home" tabindex="-1" aria-label="OneSpace"><HomeView /></main>
  <template v-for="(feature, key) in apps" :key="key">
    <component
      :is="feature"
      v-if="key in opened"
      v-show="screen.app === key"
      :active="screen.app === key"
      :path="opened[key]"
      v-bind="key === 'tasks' ? { draft: screen.draft } : {}"
    />
  </template>
</template>
