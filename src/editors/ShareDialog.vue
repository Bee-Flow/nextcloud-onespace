<script setup>
import { displayName } from './documents.js'
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { generateUrl } from '@nextcloud/router'
import { Link, ExternalLink, UserRoundPlus, Search, UserRound, X } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import EditorDialog from './EditorDialog.vue'
import { documentLink, searchUsers, invite } from './sharing.js'

const props = defineProps({ kind: { type: String, required: true }, file: { type: Object, required: true } })
defineEmits(['close'])
const page = computed(() => documentLink(props.kind, props.file.id))
const manage = computed(() => generateUrl('/f/{id}', { id: props.file.id }) + '?openfile=false&opendetails=true')
const query = ref('')
const busy = ref(false)
const notice = ref('')
const warning = ref('')
const edit = ref(false)
const found = shallowRef([])
const recipient = shallowRef(null)
const loading = ref(false)
const manual = ref(false)
const sending = new AbortController()
watch(query, (text, _, cleanup) => {
  const lookup = new AbortController()
  loading.value = false
  found.value = []
  if (text.trim().length < 2 || recipient.value) return
  loading.value = true
  const timeout = setTimeout(async () => {
    try {
      const users = await searchUsers(text.trim(), lookup.signal)
      if (!lookup.signal.aborted) found.value = users
    } catch {
      if (!lookup.signal.aborted) warning.value = t('Kan geen personen zoeken. Probeer het opnieuw.')
    } finally {
      if (!lookup.signal.aborted) loading.value = false
    }
  }, 280)
  cleanup(() => {
    clearTimeout(timeout)
    lookup.abort()
  })
})
onBeforeUnmount(() => sending.abort())
function clear() {
  notice.value = warning.value = ''
  manual.value = false
}
function select(user) {
  clear()
  recipient.value = user
  query.value = ''
  edit.value = false
}
async function send() {
  if (!recipient.value || busy.value || !props.file.shareable) return
  busy.value = true
  const { uid, label } = recipient.value
  clear()
  try {
    await invite(props.file, uid, edit.value, sending.signal)
    select(null)
    notice.value = t('Gedeeld met {name}.', { name: label })
  } catch {
    warning.value = t('Delen is niet gelukt. Controleer in Bestanden of deze persoon al toegang heeft.')
  } finally {
    busy.value = false
  }
}
async function copy() {
  clear()
  try {
    await navigator.clipboard.writeText(page.value)
    notice.value = t('Link gekopieerd')
  } catch {
    manual.value = true
  }
}
</script>
<template>
  <EditorDialog :title="t('Delen')" :busy="busy" @close="$emit('close')">
    <p class="oe-filetitle">{{ displayName(file.name) }}</p>
    <form v-if="file.shareable" @submit.prevent="send">
      <div v-if="!recipient" class="oe-invite">
        <label class="oe-filter"
          ><Search /><input
            v-model="query"
            type="search"
            :aria-label="t('Zoek een persoon')"
            :placeholder="t('Zoek een persoon')"
            autocomplete="off"
            autofocus
            maxlength="125"
            @input="clear"
        /></label>
        <div v-if="query.trim().length >= 2" class="oe-results">
          <p v-if="loading" role="status">{{ t('Zoeken…') }}</p>
          <p v-else-if="!found.length && !warning">{{ t('Geen personen gevonden.') }}</p>
          <button v-for="user of found" :key="user.uid" class="oe-btn" type="button" @click="select(user)">
            <UserRound /><span>{{ user.label }}</span> <small v-if="user.label !== user.uid">{{ user.uid }}</small>
          </button>
        </div>
      </div>
      <div v-else class="oe-recipient">
        <div>
          <span>{{ recipient.label }}</span><button
            type="button"
            class="oe-btn oe-square"
            :disabled="busy"
            :aria-label="t('Andere persoon kiezen')"
            @click="select(null)"
          >
            <X />
          </button>
        </div>
        <select v-model="edit" :aria-label="t('Rechten')" :disabled="busy">
          <option :value="false">{{ t('Kan bekijken') }}</option>
          <option v-if="file.editable" :value="true">{{ t('Kan bewerken') }}</option>
        </select>
        <button class="oe-btn oe-primary" type="submit" :disabled="busy"><UserRoundPlus />{{ t('Delen') }}</button>
      </div>
    </form>
    <p v-if="warning" role="alert">{{ warning }}</p>
    <p v-if="notice" role="status">{{ notice }}</p>
    <p>{{ t('De link werkt alleen voor mensen die al toegang hebben.') }}</p>
    <input
      v-if="manual"
      readonly
      :value="page"
      :aria-label="t('Link')"
      @focus="$event.target.select()"
      @click="$event.target.select()"
    />
    <footer>
      <a class="oe-btn" :href="manage" target="_blank" rel="noopener noreferrer"
        >{{ t('Rechten beheren') }}<ExternalLink
      /></a>
      <button class="oe-btn oe-secondary" :disabled="busy" type="button" @click="copy">
        <Link />{{ t('Link kopiëren') }}
      </button>
    </footer>
  </EditorDialog>
</template>
