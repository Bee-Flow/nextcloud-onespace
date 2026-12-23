<script setup>
import { nextTick, onMounted, ref } from 'vue'
import { FileDown } from '@lucide/vue'
import {
  addressesAnchor,
  changeYouTrackAddress,
  listYouTrackAddresses,
  youTrackAddressError,
} from '../shared/youtrack-addresses.js'
import { t } from './api.js'

const props = defineProps({ busy: Boolean })
const emit = defineEmits(['busy'])
const addresses = ref(null)
const url = ref('')
const error = ref('')
const notice = ref('')
const loading = ref(false)
const heading = ref()
const field = ref()

async function load() {
  loading.value = true
  error.value = ''
  try {
    addresses.value = await listYouTrackAddresses()
  } catch {
    error.value = t('De YouTrack-adressen konden niet worden geladen.')
  } finally {
    loading.value = false
  }
}

async function change(address, allow, trigger) {
  if (!address || props.busy || loading.value) return
  emit('busy', true)
  error.value = ''
  notice.value = ''
  let changed = false
  try {
    const result = await changeYouTrackAddress(address, allow)
    if (!result) return
    addresses.value = result.addresses
    if (allow) url.value = ''
    notice.value = allow
      ? t('YouTrack-adres toegestaan.')
      : result.approved
        ? t('Lokale toestemming verwijderd. De serverconfiguratie staat dit adres nog toe.')
        : t('YouTrack-adres verwijderd.')
    changed = true
  } catch (e) {
    error.value = youTrackAddressError(e, t, t('De YouTrack-adressen konden niet worden bijgewerkt.'))
  } finally {
    emit('busy', false)
    await nextTick()
    const focusTarget = changed ? field.value : trigger
    focusTarget?.focus()
  }
}

onMounted(() => {
  void load()
  if (window.location.hash === addressesAnchor) {
    heading.value?.focus({ preventScroll: true })
    heading.value?.scrollIntoView()
  }
})
</script>

<template>
  <section :id="addressesAnchor.slice(1)" class="osx-extension" aria-labelledby="onespace-youtrack-title">
    <div class="osx-summary">
      <span class="osx-mark osx-youtrack-mark" aria-hidden="true"><FileDown :size="24" /></span>
      <h3 id="onespace-youtrack-title" ref="heading" class="osx-identity" tabindex="-1">
        {{ t('YouTrack-adressen') }}
      </h3>
    </div>
    <div class="osx-details">
      <p>{{ t('Iedereen kan vanuit deze adressen importeren in Planner. YouTrack Cloud is al toegestaan.') }}</p>
      <p v-if="loading" role="status">{{ t('YouTrack-adressen laden…') }}</p>
      <ul v-else-if="addresses?.length" class="osx-addresses" role="list">
        <li v-for="address in addresses" :key="address.url">
          <span
            >{{ address.url }}<small v-if="address.configured"> · {{ t('Serverconfiguratie') }}</small></span
          >
          <button
            v-if="address.managed"
            type="button"
            class="osx-button"
            :aria-label="
              address.configured
                ? t('Lokale toestemming verwijderen ({url})', { url: address.url })
                : t('Adres verwijderen ({url})', { url: address.url })
            "
            :disabled="busy"
            @click="change(address.url, false, $event.currentTarget)"
          >
            {{ address.configured ? t('Lokale toestemming verwijderen') : t('Adres verwijderen') }}
          </button>
          <span v-else class="osx-address-source">{{ t('Serverconfiguratie') }}</span>
        </li>
      </ul>
      <p v-else-if="addresses" class="osx-hint">{{ t('Er zijn geen extra YouTrack-adressen toegestaan.') }}</p>
      <button v-else class="osx-link" type="button" :disabled="busy" @click="load">
        {{ t('Opnieuw proberen') }}
      </button>
    </div>
    <form class="osx-form osx-address-form" @submit.prevent="change(url.trim(), true, field)">
      <p v-if="error" class="osx-error" role="alert">{{ error }}</p>
      <p v-if="notice" role="status">{{ notice }}</p>
      <label>
        {{ t('YouTrack-adres') }}
        <input ref="field" v-model="url" type="url" required :readonly="loading || busy" />
      </label>
      <button class="osx-button osx-primary" type="submit" :disabled="loading || busy || !url.trim()">
        {{ t('Adres toestaan') }}
      </button>
    </form>
  </section>
</template>
