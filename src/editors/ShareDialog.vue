<script setup>
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, useId, watch } from 'vue'
import { generateUrl } from '@nextcloud/router'
import { Link, ExternalLink, UserRoundPlus, X } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { displayName } from './documents.js'
import { documentLink, invite } from './sharing.js'
import { editorIcons } from './library/icons.js'
import EditorDialog from './EditorDialog.vue'
import RecipientIdentity from './sharing/RecipientIdentity.vue'
import RecipientSearch from './sharing/RecipientSearch.vue'

const props = defineProps({ kind: { type: String, required: true }, file: { type: Object, required: true } })
defineEmits(['close'])
const page = computed(() => documentLink(props.kind, props.file.id))
const manage = computed(() => generateUrl('/f/{id}', { id: props.file.id }) + '?openfile=false&opendetails=true')
const identity = useId()
const search = ref(null)
const permissions = ref(null)
const link = ref(null)
const busy = ref(false)
const notice = ref('')
const warning = ref('')
const edit = ref(false)
const recipient = shallowRef(null)
const manual = ref(false)
const sending = new AbortController()

onBeforeUnmount(() => sending.abort())
watch(
  () => props.file.editable,
  () => {
    edit.value = false
  },
)
function clear() {
  notice.value = warning.value = ''
  manual.value = false
}
function select(user) {
  clear()
  recipient.value = user
  edit.value = false
  nextTick(() => {
    if (user) permissions.value?.focus()
    else search.value?.focus()
  })
}
async function send() {
  if (!recipient.value || busy.value || !props.file.shareable) return
  busy.value = true
  const { uid, label } = recipient.value
  clear()
  try {
    await invite(props.file, uid, props.file.editable && edit.value, sending.signal)
    select(null)
    notice.value = t('Gedeeld met {name}.', { name: label })
  } catch {
    warning.value = t('Delen is niet gelukt. Controleer in Bestanden of deze persoon al toegang heeft.')
    nextTick(() => permissions.value?.focus())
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
    await nextTick()
    link.value?.focus()
  }
}
</script>
<template>
  <EditorDialog :title="t('Delen')" :busy="busy" @close="$emit('close')">
    <div class="oe-share-document">
      <component :is="editorIcons[kind]" aria-hidden="true" />
      <bdi>{{ displayName(file.name) }}</bdi>
    </div>
    <template v-if="file.shareable">
      <RecipientSearch v-if="!recipient" ref="search" @change="clear" @select="select" />
      <form v-else class="oe-recipient" @submit.prevent="send">
        <div class="oe-selected-person">
          <RecipientIdentity :id="identity" :user="recipient" />
          <button
            type="button"
            class="oe-btn oe-square"
            :disabled="busy"
            :aria-label="t('Andere persoon kiezen')"
            :title="t('Andere persoon kiezen')"
            @click="select(null)"
          >
            <X />
          </button>
        </div>
        <div class="oe-permissions">
          <select
            ref="permissions"
            v-model="edit"
            :aria-label="t('Rechten')"
            :aria-describedby="identity"
            :disabled="busy"
          >
            <option :value="false">{{ t('Kan bekijken') }}</option>
            <option v-if="file.editable" :value="true">{{ t('Kan bewerken') }}</option>
          </select>
          <button class="oe-btn oe-primary" type="submit" :disabled="busy"><UserRoundPlus />{{ t('Delen') }}</button>
        </div>
      </form>
    </template>
    <p v-if="warning" role="alert">{{ warning }}</p>
    <p v-if="notice" role="status">{{ notice }}</p>
    <div class="oe-share-link">
      <p>{{ t('De link werkt alleen voor mensen die al toegang hebben.') }}</p>
      <input
        v-if="manual"
        ref="link"
        readonly
        :value="page"
        :aria-label="t('Link')"
        @focus="$event.target.select()"
        @click="$event.target.select()"
      />
      <footer>
        <a class="oe-btn" :href="manage" target="_blank" rel="noopener noreferrer">
          {{ t('Rechten beheren') }}<ExternalLink />
        </a>
        <button class="oe-btn oe-secondary" :disabled="busy" type="button" @click="copy">
          <Link />{{ t('Link kopiëren') }}
        </button>
      </footer>
    </div>
  </EditorDialog>
</template>
