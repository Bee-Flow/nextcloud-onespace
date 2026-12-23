<script setup>
import { ref, shallowRef, computed, useId, watch, onBeforeUnmount, nextTick } from 'vue'
import { FileDown } from '@lucide/vue'
import { t } from '../../shared/i18n.js'
import {
  changeYouTrackAddress,
  checkYouTrackAddress,
  youTrackAddressError,
  youTrackSettingsLink,
} from '../../shared/youtrack-addresses.js'
import { call } from '../api.js'
import { usePlan } from '../model.js'
import Dialog from '../components/PlannerDialog.vue'
import YouTrackPreview from './YouTrackPreview.vue'

const p = usePlan()
const formId = useId()
const addressStatusId = useId()
const form = ref()
const dialog = ref()
const tokenField = ref()
const allowButton = ref()
const recheckButton = ref()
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
const addressApproval = shallowRef(null)
const checkingAddress = ref(false)
const addressError = ref('')
const allowing = ref(false)
const validScheme = computed(() => /^https:\/\//i.test(url.value.trim()))
const approved = computed(() => addressApproval.value?.approved === true)
const settingsUrl = computed(() => youTrackSettingsLink(addressApproval.value?.settingsUrl))
let addressTimer, addressRequest
const seed = computed(() => snapshot.value?.seed)
const sprintReady = computed(
  () => !!boardId.value && sprints.value !== null && (!sprints.value.length || !!sprintId.value),
)

watch(step, () => form.value?.querySelector('[data-start]')?.focus(), { flush: 'post' })
watch(
  () => url.value.trim(),
  (next, previous) => {
    if (previous && next !== previous) token.value = ''
    stopAddressCheck()
    addressApproval.value = null
    addressError.value = ''
    p.error = ''
    if (validScheme.value) addressTimer = setTimeout(refreshAddress, 250)
  },
  { flush: 'sync' },
)
watch(boardId, (id) => {
  if (id) void loadSprints()
})

function resetCredentials() {
  stopAddressCheck()
  pending.value?.abort()
  url.value = ''
  token.value = ''
}
onBeforeUnmount(resetCredentials)

function close() {
  if (saving.value || allowing.value) return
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

function stopAddressCheck() {
  clearTimeout(addressTimer)
  addressRequest?.abort()
  addressRequest = null
  checkingAddress.value = false
}

async function refreshAddress() {
  stopAddressCheck()
  if (!validScheme.value) return
  const address = url.value.trim()
  const controller = new AbortController()
  addressRequest = controller
  checkingAddress.value = true
  addressApproval.value = null
  addressError.value = ''
  try {
    const result = await checkYouTrackAddress(address, controller.signal)
    if (!controller.signal.aborted && address === url.value.trim()) addressApproval.value = result
  } catch (error) {
    if (!controller.signal.aborted) {
      addressError.value = youTrackAddressError(error, t, t('Het YouTrack-adres kon niet worden gecontroleerd.'))
    }
  } finally {
    if (addressRequest === controller) {
      addressRequest = null
      checkingAddress.value = false
    }
  }
}

async function recheckAddress() {
  await refreshAddress()
  await nextTick()
  if (!dialog.value?.el?.open) return
  const field = approved.value ? tokenField.value : recheckButton.value
  field?.focus()
}

async function allowAddress() {
  const element = dialog.value?.el
  if (!element?.open || !settingsUrl.value || approved.value || allowing.value) return
  const modal = p.current
  allowing.value = true
  p.error = ''
  // Nextcloud mounts its password prompt outside the native Planner dialog.
  element.close()
  try {
    const result = await changeYouTrackAddress(addressApproval.value.url, true)
    if (result?.approved === true) addressApproval.value = { ...addressApproval.value, approved: true }
  } catch (error) {
    if (p.current === modal && dialog.value?.el === element) {
      p.error = youTrackAddressError(error, t, t('Het YouTrack-adres kon niet worden toegestaan.'))
    }
  } finally {
    allowing.value = false
    await nextTick()
    if (dialog.value?.el === element && p.active && p.current === modal) {
      if (!element.open) element.showModal()
      const focusTarget = approved.value ? tokenField.value : allowButton.value
      focusTarget?.focus()
    }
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
        addressApproval.value = null
        if (step.value !== 'connect') back()
        await refreshAddress()
        if (approved.value && !controller.signal.aborted) p.report(e)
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
  if (pending.value || saving.value || allowing.value || p.busy) return
  if (step.value === 'connect' && approved.value && token.value.trim()) return connect()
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
    :title="t('Uit YouTrack importeren')"
    :busy="saving || allowing"
    @cancel="close"
    @submit="form?.requestSubmit()"
  >
    <form :id="formId" ref="form" class="pl-form" @submit.prevent="submit">
      <template v-if="step === 'connect'">
        <label>
          {{ t('YouTrack-adres') }}
          <input
            v-model="url"
            type="url"
            data-start
            required
            :readonly="!!pending"
            :aria-describedby="addressStatusId"
          />
        </label>
        <div class="pl-form">
          <p v-if="checkingAddress" :id="addressStatusId" class="pl-muted" role="status">
            {{ t('YouTrack-adres controleren…') }}
          </p>
          <p v-else-if="approved" :id="addressStatusId" class="pl-info" role="status">
            {{ t('YouTrack-adres toegestaan.') }}
          </p>
          <template v-else-if="addressApproval && !approved">
            <p :id="addressStatusId" class="pl-warning" role="status">
              {{
                settingsUrl
                  ? t('Als je dit adres toestaat, kunnen alle OneSpace-gebruikers eruit importeren.')
                  : t('Vraag je Nextcloud-beheerder om dit YouTrack-adres toe te staan.')
              }}
            </p>
            <div class="pl-row">
              <button v-if="settingsUrl" ref="allowButton" class="pl-alt" type="button" @click="allowAddress">
                {{ t('Adres toestaan') }}
              </button>
              <a v-if="settingsUrl" class="pl-link" :href="settingsUrl" target="_blank" rel="noopener noreferrer">
                {{ t('YouTrack-instellingen openen') }}
              </a>
              <button ref="recheckButton" class="pl-link" type="button" @click="recheckAddress">
                {{ t('Adres opnieuw controleren') }}
              </button>
            </div>
          </template>
          <template v-else-if="addressError">
            <p :id="addressStatusId" class="pl-warning" role="alert">{{ addressError }}</p>
            <div class="pl-row">
              <button ref="recheckButton" type="button" class="pl-link" @click="recheckAddress">
                {{ t('Opnieuw proberen') }}
              </button>
            </div>
          </template>
          <p v-else-if="url.trim() && !validScheme" :id="addressStatusId" class="pl-muted">
            {{ t('Voer een YouTrack-adres in dat begint met https://.') }}
          </p>
          <p v-else :id="addressStatusId" class="pl-muted">
            {{ t('Gebruik je YouTrack Cloud-adres of een HTTPS-adres dat je beheerder heeft toegestaan.') }}
          </p>
        </div>
        <label>
          {{ t('Permanent YouTrack-token') }}
          <input ref="tokenField" v-model="token" type="password" autocomplete="off" required :readonly="!!pending" />
        </label>
        <p v-if="pending" role="status">{{ t('YouTrack-borden ophalen…') }}</p>
      </template>
      <template v-else-if="step === 'select'">
        <label v-if="boards.length">
          {{ t('YouTrack-bord') }}
          <select v-model="boardId" data-start>
            <option v-for="board in boards" :key="board.id" :value="board.id">{{ board.title }}</option>
          </select>
        </label>
        <p v-else data-start tabindex="-1">{{ t('Er zijn geen YouTrack-borden beschikbaar.') }}</p>
        <label v-if="sprints?.length">
          {{ t('Sprint') }}
          <select v-model="sprintId" :disabled="!!pending">
            <option value="" disabled>{{ t('Kies een sprint') }}</option>
            <option v-for="sprint in sprints" :key="sprint.id" :value="sprint.id">
              {{ sprint.title }}{{ sprint.archived ? ' · ' + t('gearchiveerd') : '' }}
            </option>
          </select>
        </label>
        <p v-else-if="sprints" class="pl-info">
          {{ t('Dit bord heeft geen sprints. Je importeert alleen de kolommen.') }}
        </p>
        <p v-if="pending" role="status">
          {{ sprints ? t('Voorbeeld maken…') : t('YouTrack-sprints ophalen…') }}
        </p>
        <div v-else-if="boardId && !sprints">
          <button type="button" class="pl-alt" @click="loadSprints">{{ t('Opnieuw proberen') }}</button>
        </div>
      </template>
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
        :disabled="!!pending || allowing || !approved || !token.trim()"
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
