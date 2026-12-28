<script setup>
import { computed, nextTick, ref } from 'vue'
import { generateUrl } from '@nextcloud/router'
import { ArrowUpRight, CircleCheck, Download, PanelsTopLeft, Shield } from '@lucide/vue'
import { t } from './api.js'
import ExtensionActionForm from './ExtensionActionForm.vue'
import { useExtensionAction } from './useExtensionAction.js'

const props = defineProps({ item: { type: Object, required: true }, busy: Boolean })
const emit = defineEmits(['busy', 'changed'])
const state = useExtensionAction(props, emit)
const { action, error, notice, version, limited, updating, checking, audience, groups, selectAccess, invalid } = state
const heading = ref(null)
const form = ref(null)
let trigger = null
const installed = computed(() => Boolean(props.item.version))
const availability = computed(() => {
  if (!installed.value) return t('Niet geïnstalleerd')
  return props.item.enabled ? t('Ingeschakeld') : t('Uitgeschakeld')
})

async function open(mode, event) {
  if (props.busy) return
  trigger = event.currentTarget
  await state.open(mode)
  const moveFocus = [trigger, document.body].includes(document.activeElement)
  await nextTick()
  if (moveFocus) form.value?.focus()
}

async function cancel() {
  state.reset()
  await nextTick()
  trigger?.focus()
}

async function submit() {
  if (!(await state.submit())) return
  await nextTick()
  heading.value?.focus()
}
</script>

<template>
  <article class="osx-extension" :aria-labelledby="item.id + '-title'">
    <header class="osx-summary">
      <span class="osx-mark" aria-hidden="true"><PanelsTopLeft :size="24" /></span>
      <div class="osx-identity">
        <h3 ref="heading" :id="item.id + '-title'" tabindex="-1">{{ item.name }}</h3>
        <div class="osx-meta">
          <span class="osx-status" :class="{ 'osx-enabled': item.enabled }">{{ availability }}</span>
          <span v-if="installed">{{ t('Versie {version}', { version: item.version }) }}</span>
        </div>
      </div>
    </header>
    <div class="osx-details">
      <p>
        {{
          t('Gebruik {service} naast je werk in OneSpace. Je kiest per gesprek wat je deelt.', {
            service: item.service,
          })
        }}
      </p>
      <p v-if="item.enabled" class="osx-access">
        <CircleCheck v-if="item.everyone || item.groups.length" :size="16" aria-hidden="true" />
        <Shield v-else :size="16" aria-hidden="true" />
        <span>
          {{
            item.everyone
              ? t('Iedereen met toegang tot OneSpace')
              : item.groups.length
                ? t('Toegang voor {groups}', { groups: item.groups.join(', ') })
                : t('Er is geen groep met toegang. Kies een groep om de extensie te gebruiken.')
          }}
        </span>
      </p>
      <p v-if="!item.writable && !installed" class="osx-hint">
        {{ t('Er is geen beschrijfbare appmap beschikbaar. Controleer de appmappen op de server.') }}
      </p>
      <p v-else-if="installed && !item.managed" class="osx-hint">
        {{
          t(
            'Deze installatie wordt buiten OneSpace beheerd. Werk de bestanden bij of verwijder ze via de oorspronkelijke installatieprocedure.',
          )
        }}
      </p>
      <div v-if="item.dependency !== 'listed'" class="osx-requirement">
        <p>
          {{
            item.dependency === 'app_api'
              ? t('Activeer AppAPI om de assistent te gebruiken.')
              : t('Controleer of de gekozen gebruikers via AppAPI toegang hebben tot de {service}-connector.', {
                  service: item.service,
                })
          }}
        </p>
        <a :href="generateUrl('/settings/apps')" target="_blank" rel="noopener noreferrer">
          {{ t('Apps beheren') }} <ArrowUpRight :size="14" aria-hidden="true" />
        </a>
      </div>
      <a
        class="osx-repository"
        :href="'https://github.com/' + item.repository"
        target="_blank"
        rel="noopener noreferrer"
      >
        {{ item.repository }}<ArrowUpRight :size="14" aria-hidden="true" />
      </a>
    </div>
    <div
      v-if="(item.writable && (!installed || item.managed)) || (installed && (item.enabled || item.managed))"
      v-show="!action || checking"
      class="osx-card-actions osx-actions"
    >
      <button
        v-if="installed && item.managed"
        type="button"
        class="osx-button osx-primary"
        :aria-disabled="busy"
        @click="open(item.enabled ? 'access' : 'enable', $event)"
      >
        {{ item.enabled ? t('Toegang beheren') : t('Inschakelen') }}
      </button>
      <button
        v-if="item.writable && (!installed || item.managed)"
        type="button"
        class="osx-button"
        :class="{ 'osx-primary': !installed }"
        :aria-disabled="busy"
        @click="open(installed ? 'update' : 'install', $event)"
      >
        <Download :size="16" aria-hidden="true" />{{ installed ? t('Op updates controleren') : t('Installeren') }}
      </button>
      <button
        v-if="installed && item.enabled"
        type="button"
        class="osx-button"
        :aria-disabled="busy"
        @click="open('disable', $event)"
      >
        {{ t('Uitschakelen') }}
      </button>
      <button
        v-if="installed && item.managed"
        type="button"
        class="osx-button osx-remove"
        :aria-disabled="busy"
        @click="open('remove', $event)"
      >
        {{ t('Extensie verwijderen') }}
      </button>
    </div>
    <p v-if="checking" class="osx-feedback" role="status">{{ t('Beschikbare versies op GitHub ophalen…') }}</p>
    <ExtensionActionForm
      v-else-if="action"
      ref="form"
      :item="item"
      :action="action"
      :version="version"
      :limited="limited"
      :select-access="selectAccess"
      :busy="busy"
      :invalid="invalid"
      :updating="updating"
      v-model:groups="groups"
      v-model:audience="audience"
      @cancel="cancel"
      @submit="submit"
    />
    <p v-if="notice" role="status" class="osx-feedback">{{ notice }}</p>
    <p v-if="error" role="alert" class="osx-feedback osx-error">{{ error }}</p>
  </article>
</template>
