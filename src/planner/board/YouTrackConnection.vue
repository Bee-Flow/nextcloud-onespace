<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { nextTick, ref, useId } from 'vue'
import { CircleAlert, ExternalLink, KeyRound, Link2, RefreshCw, ShieldCheck } from '@lucide/vue'
import { t } from '../../shared/i18n.js'

const props = defineProps({ address: { type: Object, required: true }, pending: Boolean })
const url = defineModel('url', { type: String, required: true })
const token = defineModel('token', { type: String, required: true })
const addressStatusId = useId()
const tokenField = ref()
const allowButton = ref()
const recheckButton = ref()

async function recheck() {
  if (!(await props.address.refresh())) return
  await nextTick()
  const field = props.address.approved ? tokenField.value : recheckButton.value
  field?.focus()
}

async function allow() {
  if (!(await props.address.allow())) return
  const field = props.address.approved ? tokenField.value : allowButton.value
  field?.focus()
}
</script>

<template>
  <div class="pl-youtrack-address">
    <label>
      <span><Link2 />{{ t('YouTrack-adres') }}</span>
      <input
        v-model="url"
        type="url"
        autocomplete="off"
        spellcheck="false"
        data-start
        required
        :readonly="pending || address.allowing"
        :aria-invalid="address.invalid"
        :aria-describedby="addressStatusId"
      />
    </label>
    <p v-if="address.checking" :id="addressStatusId" class="pl-muted" role="status">
      {{ t('YouTrack-adres controleren…') }}
    </p>
    <p v-else-if="address.approved" :id="addressStatusId" class="pl-success" role="status">
      <ShieldCheck />{{ t('YouTrack-adres toegestaan.') }}
    </p>
    <template v-else-if="address.needsApproval || address.error">
      <p :id="addressStatusId" class="pl-warning" :role="address.error ? 'alert' : 'status'">
        <CircleAlert />
        <span>{{
          address.error ||
          (address.settingsUrl
            ? t('Als je dit adres toestaat, kunnen alle OneSpace-gebruikers eruit importeren.')
            : t('Vraag je beheerder om dit YouTrack-adres toe te staan.'))
        }}</span>
      </p>
      <div class="pl-row">
        <button v-if="address.settingsUrl" ref="allowButton" class="pl-alt" type="button" @click="allow">
          {{ t('Adres toestaan') }}
        </button>
        <a
          v-if="address.settingsUrl"
          class="pl-link"
          :href="address.settingsUrl"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ t('YouTrack-instellingen openen') }}<ExternalLink />
        </a>
        <button ref="recheckButton" class="pl-link" type="button" @click="recheck">
          <RefreshCw />{{ address.error ? t('Opnieuw proberen') : t('Adres opnieuw controleren') }}
        </button>
      </div>
    </template>
    <p v-else-if="address.invalid" :id="addressStatusId" class="pl-warning" role="status">
      <CircleAlert /><span>{{ t('Voer een YouTrack-adres in dat begint met https://.') }}</span>
    </p>
    <p v-else :id="addressStatusId" class="pl-muted">
      {{ t('Gebruik je YouTrack Cloud-adres of een HTTPS-adres dat je beheerder heeft toegestaan.') }}
    </p>
  </div>
  <label>
    <span><KeyRound />{{ t('Permanent YouTrack-token') }}</span>
    <input ref="tokenField" v-model="token" type="password" autocomplete="off" required :readonly="pending" />
  </label>
  <p v-if="pending" role="status">{{ t('YouTrack-borden ophalen…') }}</p>
</template>
