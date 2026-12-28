<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { ref, shallowRef, computed, useId, watch, onBeforeUnmount } from 'vue'
import { FileDown } from '@lucide/vue'
import { t } from '../../shared/i18n.js'
import { useYouTrackAddress } from './useYouTrackAddress.js'
import YouTrackConnection from './YouTrackConnection.vue'
import { call } from '../api.js'
import { usePlan } from '../model.js'
import Dialog from '../components/PlannerDialog.vue'
import YouTrackPreview from './YouTrackPreview.vue'
import YouTrackSelection from './YouTrackSelection.vue'

const p = usePlan()
const formId = useId()
const form = ref()
const dialog = ref()
const step = ref('connect')
const url = ref('')
const token = ref('')
const boards = shallowRef([])
const boardId = ref('')
const sprints = shallowRef(null)
const sprintId = ref('')
const snapshot = shallowRef(null)
const title = ref('')
const pending = shallowRef(null)
const saving = ref(false)
const address = useYouTrackAddress(url, dialog)
const canConnect = computed(() => address.approved && !address.allowing && !!token.value.trim())
const seed = computed(() => snapshot.value?.seed)
const sprintReady = computed(
  () => !!boardId.value && sprints.value !== null && (!sprints.value.length || !!sprintId.value),
)

watch(step, () => form.value?.querySelector('[data-start]')?.focus(), { flush: 'post' })
watch(
  () => url.value.trim(),
  (_, previous) => {
    if (previous) token.value = ''
  },
  { flush: 'sync' },
)
watch(boardId, (id) => {
  if (id) void loadSprints()
})

function resetCredentials() {
  pending.value?.abort()
  url.value = ''
  token.value = ''
}
onBeforeUnmount(resetCredentials)

function close() {
  if (saving.value || address.allowing) return
  resetCredentials()
  p.close()
}

function back() {
  p.error = ''
  if (step.value === 'preview') {
    step.value = 'select'
  } else {
    boards.value = []
    boardId.value = ''
    sprints.value = null
    sprintId.value = ''
    snapshot.value = null
    title.value = ''
    step.value = 'connect'
  }
}

async function request(action, data = {}) {
  pending.value?.abort()
  const controller = new AbortController()
  pending.value = controller
  p.error = ''
  try {
    const result = await call(
      'import/youtrack/' + action,
      { url: url.value.trim(), token: token.value.trim(), ...data },
      { signal: controller.signal },
    )
    if (!controller.signal.aborted) return result
  } catch (e) {
    if (!controller.signal.aborted) {
      if (e.code === 'youtrack_unapproved') {
        if (step.value !== 'connect') back()
        await address.refresh()
        if (address.approved && !controller.signal.aborted) p.report(e)
      } else {
        p.report(e)
      }
    }
  } finally {
    if (pending.value === controller) pending.value = null
  }
}

async function connect() {
  const result = await request('boards')
  if (!result) return
  boards.value = result.boards
  boardId.value = result.boards[0]?.id || ''
  step.value = 'select'
}

async function loadSprints() {
  const board = boards.value.find((item) => item.id === boardId.value)
  sprints.value = null
  sprintId.value = ''
  const result = await request('sprints', { boardId: board.id })
  if (!result) return
  sprints.value = result.sprints
  const available = result.sprints.filter((item) => !item.archived)
  sprintId.value = available.find((item) => item.id === board.currentSprint)?.id || available[0]?.id || ''
}

async function preview() {
  const result = await request('preview', { boardId: boardId.value, sprintId: sprintId.value })
  if (!result) return
  snapshot.value = result
  title.value = result.title
  step.value = 'preview'
}

async function submit() {
  if (pending.value || saving.value || address.allowing || p.busy) return
  if (step.value === 'connect' && canConnect.value) return connect()
  if (step.value === 'select' && sprintReady.value) return preview()
  if (step.value !== 'preview' || !title.value.trim()) return
  saving.value = true
  try {
    const result = await p.create({ title: title.value.trim(), seed: seed.value })
    if (result?.board) {
      resetCredentials()
      p.showCreated(result.board, t('YouTrack-bord geïmporteerd'))
    }
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <Dialog
    ref="dialog"
    class="pl-youtrack-import"
    :title="t('Uit YouTrack importeren')"
    :busy="saving || address.allowing"
    @cancel="close"
    @submit="form?.requestSubmit()"
  >
    <form :id="formId" ref="form" class="pl-form" @submit.prevent="submit">
      <YouTrackConnection
        v-if="step === 'connect'"
        v-model:url="url"
        v-model:token="token"
        :address="address"
        :pending="!!pending"
      />
      <YouTrackSelection
        v-else-if="step === 'select'"
        v-model:board-id="boardId"
        v-model:sprint-id="sprintId"
        :boards="boards"
        :sprints="sprints"
        :pending="!!pending"
        @retry="loadSprints"
      />
      <template v-else>
        <label>
          {{ t('Nieuwe bordnaam') }}
          <input v-model="title" maxlength="120" data-start required :readonly="saving" />
        </label>
        <YouTrackPreview :snapshot="snapshot" />
        <p v-if="saving" role="status">{{ t('Privékopie maken…') }}</p>
      </template>
    </form>
    <template #footer>
      <button v-if="step !== 'connect'" type="button" class="pl-alt" :disabled="!!pending || saving" @click="back">
        {{ t('Terug') }}
      </button>
      <button type="button" class="pl-alt" :disabled="saving" @click="close">{{ t('Annuleren') }}</button>
      <button
        v-if="step === 'connect'"
        type="submit"
        class="pl-primary"
        :form="formId"
        :disabled="!!pending || !canConnect"
      >
        {{ t('Verbinden') }}
      </button>
      <button
        v-else-if="step === 'select'"
        type="submit"
        class="pl-primary"
        :form="formId"
        :disabled="!!pending || !sprintReady"
      >
        {{ t('Voorbeeld bekijken') }}
      </button>
      <button v-else type="submit" class="pl-primary" :form="formId" :disabled="saving || !title.trim()">
        <FileDown />{{ t('Privékopie maken') }}
      </button>
    </template>
  </Dialog>
</template>
