<script setup>
import { reactive, shallowRef, onBeforeUnmount, onMounted } from 'vue'
import { readWorkspacePath } from './shared/workspace-url.js'
import HomeView from './home/HomeView.vue'
import PlannerWorkspace from './PlannerWorkspace.vue'
import Bookings from './bookings/Bookings.vue'
import MyDay from './tasks/MyDay.vue'
import { useTasks } from './tasks/useTasks.js'
import EditorSlot from './shared/EditorSlot.vue'
import { editorKinds } from './shared/editor-types.js'
const apps = { bookings: Bookings }
const planning = (app) => app === 'planner' || app === 'tasks'
for (const key of editorKinds) apps[key] = EditorSlot
const opened = reactive({})
// Home and My tasks share one in-memory collection. Only the visible
// surface owns the refresh lifecycle, including inside a preloaded pane.
const taskData = useTasks()
const screen = shallowRef({ app: 'external', path: '' })
function select({ detail }) {
  if (detail.app !== 'tasks' || detail.path) taskData.intent.value = null
  if (planning(detail.app) || Object.hasOwn(apps, detail.app)) opened[detail.app] = detail.path || ''
  screen.value = detail
}
onMounted(() => {
  window.addEventListener('wp:view', select)
  if (window.oneSpaceView) select({ detail: window.oneSpaceView })
  else {
    const { app, path } = readWorkspacePath(location.hash.slice(2))
    if (window.frameElement?.hasAttribute('data-wp-pane') && window.frameElement.inert) return
    if (planning(app) || Object.hasOwn(apps, app)) select({ detail: { app, path } })
    else select({ detail: { app: 'home', path: '' } })
  }
})
onBeforeUnmount(() => window.removeEventListener('wp:view', select))
</script>
<template>
  <main v-show="screen.app === 'home'" id="onespace-home" tabindex="-1" aria-label="OneSpace">
    <HomeView :active="screen.app === 'home'">
      <template #day="{ now, close }">
        <MyDay :active="screen.app === 'home'" :data="taskData" :now="now" @close="close" />
      </template>
    </HomeView>
  </main>
  <PlannerWorkspace
    v-if="'planner' in opened || 'tasks' in opened"
    v-show="planning(screen.app)"
    :screen="screen"
    :opened="opened"
    :data="taskData"
  />
  <template v-for="(feature, key) in apps" :key="key">
    <component
      :is="feature"
      v-if="key in opened"
      v-show="screen.app === key"
      :active="screen.app === key"
      :path="opened[key]"
      v-bind="editorKinds.includes(key) ? { kind: key } : {}"
    />
  </template>
</template>
