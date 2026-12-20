<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  UsersRound,
  Timer,
  Radio,
  Play,
  Pause,
  Square,
  MousePointer2,
  EyeOff,
  X,
  Eye,
  ScreenShare,
  ScreenShareOff,
} from '@lucide/vue'
import { t, n } from '../shared/i18n.js'
import { updateTimer } from './files.js'
import './styles/workshop.css'

const props = defineProps({
  session: { type: Object, required: true },
  file: { type: Object, required: true },
  active: Boolean,
})
const { peers, presenting, following, broadcast, showCursors, clock, available } = props.session
const root = ref(null)
const view = ref('')
const minutes = ref(5)
const updating = ref(false)
const warning = ref('')
const now = ref(Date.now())
const panelButton = ref(null)
const peopleButton = ref(null)
const notice = ref('')
const current = computed(() => peers.value.find((user) => user.id === following.value))
const count = computed(() => peers.value.length + 1)
const title = computed(() => n('Eén deelnemer', '{count} deelnemers', count.value))
const toggleText = computed(() => (broadcast.value ? t('Mijn cursor verbergen') : t('Mijn cursor tonen')))
const name = computed(() =>
  current.value
    ? t('Je volgt {name}', { name: current.value.name })
    : presenting.value
      ? t('Je presenteert')
      : title.value,
)
const clockTitle = t('Gezamenlijke timer')
const remaining = computed(() => {
  const value = clock.value
  if (!value) return 0
  const elapsed = value.running ? Math.max(0, Math.floor((now.value - value.received) / 1000)) : 0
  return Math.max(0, value.remaining - elapsed)
})
const display = computed(() =>
  [Math.floor(remaining.value / 60), remaining.value % 60].map((x) => String(x).padStart(2, '0')).join(':'),
)
const valid = computed(() => Number.isInteger(minutes.value) && minutes.value >= 1 && minutes.value <= 90)
const controller = new AbortController()
let ticker, reset
function tick() {
  now.value = Date.now()
  if (clock.value?.running && remaining.value === 0) {
    notice.value = t('De tijd is om')
    clearTimeout(reset)
    reset = setTimeout(() => {
      notice.value = ''
    }, 5000)
    clock.value = null
  }
}
watch(
  [clock, () => props.active],
  () => {
    clearInterval(ticker)
    if (!props.active) {
      close()
      return
    }
    tick()
    if (clock.value?.running) ticker = setInterval(tick, 500)
  },
  { immediate: true },
)
function close(restore = false) {
  if (restore) (view.value === 'timer' ? panelButton : peopleButton).value?.focus()
  view.value = ''
  warning.value = ''
}
function toggle(section) {
  warning.value = ''
  view.value = view.value === section ? '' : section
}
async function control(action) {
  if (updating.value || !props.active || !props.file.editable || (action === 'start' && !valid.value)) return
  warning.value = notice.value = ''
  updating.value = true
  try {
    const result = await updateTimer(
      props.file.id,
      action,
      action === 'start' ? minutes.value * 60 : 0,
      clock.value?.revision || '',
      controller.signal,
    )
    if (controller.signal.aborted) return
    clock.value = result ? { ...result, received: Date.now() } : null
    close(true)
  } catch (error) {
    if (controller.signal.aborted) return
    warning.value =
      error.cause === 409
        ? t('De timer is al gewijzigd. Controleer de nieuwe tijd.')
        : t('De timer kon niet worden bijgewerkt.')
  } finally {
    updating.value = false
    if (!controller.signal.aborted) void props.session.flush(true)
  }
}
function outside(event) {
  if (view.value && !root.value?.contains(event.target)) close()
}
function present() {
  props.session.present(!presenting.value)
  close(true)
}
function follow(peer) {
  props.session.follow(peer)
  close(true)
}
onMounted(() => {
  document.addEventListener('pointerdown', outside, true)
  document.addEventListener('focusin', outside)
})
onBeforeUnmount(() => {
  controller.abort()
  clearInterval(ticker)
  clearTimeout(reset)
  document.removeEventListener('pointerdown', outside, true)
  document.removeEventListener('focusin', outside)
})
</script>
<template>
  <div v-if="available" ref="root" class="oe-session" @keydown.esc.stop="close(true)">
    <button
      v-if="clock || file.editable"
      ref="panelButton"
      class="oe-btn oe-clock"
      :class="{ 'oe-running': clock }"
      :aria-label="clockTitle"
      :aria-expanded="view === 'timer'"
      :title="clockTitle"
      @click="toggle('timer')"
    >
      <Pause v-if="clock && !clock.running" /><Timer v-else />
      <span v-if="clock" role="timer">{{ display }}</span>
    </button>
    <span v-if="notice" role="status" class="oe-clock-notice">{{ notice }}</span>
    <button
      ref="peopleButton"
      class="oe-btn oe-people"
      :aria-expanded="view === 'members'"
      :aria-label="name"
      :title="name"
      @click="toggle('members')"
    >
      <template v-if="current || presenting"
        ><Radio /><span>{{ name }}</span></template
      >
      <span v-else-if="peers.length" class="oe-peers">
        <span v-for="peer in peers.slice(0, 3)" :key="peer.id" :style="{ '--peer': peer.color }" :title="peer.name">{{
          Array.from(peer.name)[0]?.toUpperCase()
        }}</span>
        <span v-if="peers.length > 3">+{{ peers.length - 3 }}</span>
        <Radio v-if="peers.some((p) => p.view)" />
      </span>
      <template v-else
        ><UsersRound /><span>{{ count }}</span></template
      >
    </button>
    <section v-if="view" class="oe-workshop" :aria-label="view === 'timer' ? clockTitle : title">
      <div class="oe-session-heading">
        <strong>{{ view === 'timer' ? clockTitle : title }}</strong>
        <button class="oe-btn oe-square" :aria-label="t('Sluiten')" @click="close(true)"><X /></button>
      </div>
      <template v-if="view === 'timer'">
        <template v-if="clock">
          <div class="oe-countdown" :style="{ '--fraction': (remaining / clock.duration) * 100 + '%' }">
            <span>{{ display }}</span>
          </div>
          <p>{{ t('Gestart door {name}', { name: clock.owner }) }}</p>
          <div v-if="file.editable" class="oe-actions">
            <button class="oe-btn oe-primary" :disabled="updating" @click="control(clock.running ? 'pause' : 'resume')">
              <Pause v-if="clock.running" /><Play v-else />{{ clock.running ? t('Pauzeren') : t('Hervatten') }}
            </button>
            <button class="oe-btn oe-secondary" :disabled="updating" @click="control('stop')">
              <Square />{{ t('Stoppen') }}
            </button>
          </div>
        </template>
        <form v-else-if="file.editable" @submit.prevent="control('start')">
          <p>{{ t('De tijd is zichtbaar voor iedereen op dit bord.') }}</p>
          <div class="oe-presets">
            <button
              v-for="value of [3, 5, 10, 15]"
              :key="value"
              class="oe-btn"
              type="button"
              :aria-pressed="minutes === value"
              @click="minutes = value"
            >
              {{ t('{minutes} min', { minutes: value }) }}
            </button>
          </div>
          <div class="oe-actions">
            <label
              ><input
                v-model.number="minutes"
                :aria-label="t('Minuten')"
                type="number"
                min="1"
                max="90"
                step="1"
                required
              />{{ t('Minuten') }}</label
            >
            <button class="oe-btn oe-primary" type="submit" :disabled="!valid || updating">
              <Play />{{ t('Timer starten') }}
            </button>
          </div>
        </form>
        <p v-else>{{ t('De timer is gestopt.') }}</p>
        <p v-if="warning" role="alert">{{ warning }}</p>
      </template>
      <template v-else>
        <button
          v-if="file.editable"
          class="oe-btn oe-session-action"
          :class="presenting ? 'oe-secondary' : 'oe-primary'"
          @click="present"
        >
          <ScreenShareOff v-if="presenting" /><ScreenShare v-else />{{
            presenting ? t('Presentatie stoppen') : t('Mijn bordweergave presenteren')
          }}
        </button>
        <p v-if="file.editable">{{ t('Anderen kunnen ervoor kiezen om jouw weergave van dit bord te volgen.') }}</p>
        <div v-if="peers.length" class="oe-guests">
          <div v-for="peer of peers" :key="peer.id" class="oe-guest">
            <div class="oe-peers">
              <span :style="{ '--peer': peer.color }">{{ Array.from(peer.name)[0]?.toUpperCase() }}</span>
            </div>
            <div>
              <strong>{{ peer.name }}</strong><span>{{
                peer.view ? t('Presenteert') : peer.editable ? t('Kan bewerken') : t('Kan bekijken')
              }}</span>
            </div>
            <button v-if="peer.view" class="oe-btn oe-secondary" @click="follow(peer.id === following ? null : peer)">
              <Eye />{{ peer.id === following ? t('Niet meer volgen') : t('Volgen') }}
            </button>
          </div>
        </div>
        <p v-else>{{ t('Deel het whiteboard om samen te werken.') }}</p>
        <button type="button" class="oe-btn oe-session-action" @click="broadcast = !broadcast">
          <EyeOff v-if="broadcast" /><MousePointer2 v-else />{{ toggleText }}
        </button>
        <button type="button" class="oe-btn oe-session-action" @click="showCursors = !showCursors">
          <EyeOff v-if="showCursors" /><Eye v-else />
          {{ showCursors ? t('Cursors van anderen verbergen') : t('Cursors van anderen tonen') }}
        </button>
      </template>
    </section>
  </div>
</template>
