<script setup>
import { computed, ref, nextTick } from 'vue'
import { generateUrl } from '@nextcloud/router'
import { ArrowUpRight, CircleCheck, Download, PanelRight, ShieldCheck, Sparkles } from '@lucide/vue'
import { checkRelease, changeExtension, failure, t } from './api.js'
import GroupPicker from './GroupPicker.vue'

const props = defineProps({ item: { type: Object, required: true }, busy: Boolean })
const emit = defineEmits(['busy', 'changed'])
const action = ref('')
const error = ref('')
const notice = ref('')
const version = ref('')
const limited = ref(false)
const updating = ref(false)
const checking = ref(false)
const audience = ref('groups')
const groups = ref([])
const heading = ref(null)
const installed = computed(() => Boolean(props.item.version))
const selectAccess = computed(() => ['install', 'enable', 'access'].includes(action.value))
const release = computed(() => ['install', 'update'].includes(action.value))
const labels = {
  install: t('Extensie installeren'),
  update: t('Update installeren'),
  enable: t('Inschakelen'),
  access: t('Toegang opslaan'),
  disable: t('Uitschakelen'),
  remove: t('Extensie verwijderen'),
}
const completed = {
  install: t('De extensie is geïnstalleerd.'),
  update: t('Bijgewerkt. De toegangsinstellingen zijn behouden.'),
  access: t('Toegang opgeslagen.'),
  enable: t('De extensie is ingeschakeld.'),
  disable: t('De extensie is uitgeschakeld. De bestanden blijven op de server.'),
  remove: t('De extensie is verwijderd.'),
}
const invalid = computed(
  () =>
    props.busy ||
    (release.value && !version.value) ||
    (selectAccess.value && audience.value === 'groups' && !groups.value.length),
)
const availability = computed(() => {
  if (!installed.value) return t('Niet geïnstalleerd')
  return props.item.enabled ? t('Ingeschakeld') : t('Uitgeschakeld')
})

async function open(mode) {
  error.value = ''
  notice.value = ''
  version.value = ''
  limited.value = false
  action.value = mode
  const item = props.item
  groups.value = [...(item.enabled ? item.groups : item.previousGroups.length ? item.previousGroups : item.suggested)]
  audience.value = item.enabled && item.everyone ? 'everyone' : 'groups'
  if (release.value) {
    checking.value = true
    emit('busy', true)
    try {
      const { version: latest, limited: quotaReached } = await checkRelease(item)
      limited.value = Boolean(quotaReached)
      if (!latest || latest === item.version) {
        notice.value = latest ? t('Je gebruikt de nieuwste versie.') : t('Er is nog geen stabiele versie gepubliceerd.')
        action.value = ''
      } else {
        version.value = latest
      }
    } catch (e) {
      error.value = failure(e)
      action.value = ''
    } finally {
      checking.value = false
      emit('busy', false)
    }
  }
  await nextTick()
  heading.value?.focus({ preventScroll: true })
}

async function submit() {
  if (!action.value || invalid.value) return
  const fields = {}
  if (release.value) fields.version = version.value
  if (selectAccess.value) {
    fields.audience = audience.value
    fields.groups = audience.value === 'groups' ? [...groups.value] : []
  }
  error.value = ''
  updating.value = true
  emit('busy', true)
  try {
    const result = await changeExtension(props.item, action.value, fields)
    if (!Array.isArray(result)) throw new Error('Invalid response')
    emit('changed', result)
    notice.value = completed[action.value]
    if (
      action.value === 'install' &&
      result.some((item) => item.id === props.item.id && item.dependency === 'listed')
    ) {
      notice.value += ' ' + t('Vernieuw open OneSpace-tabbladen om de extensie te gebruiken.')
    }
    action.value = ''
    await nextTick()
    heading.value?.focus({ preventScroll: true })
  } catch (e) {
    error.value = failure(e)
  } finally {
    updating.value = false
    emit('busy', false)
  }
}
</script>

<template>
  <article class="osx-extension" :aria-labelledby="item.id + '-title'">
    <div class="osx-summary">
      <span class="osx-mark" aria-hidden="true"><PanelRight :size="27" /><Sparkles :size="16" /></span>
      <div class="osx-identity">
        <h3 ref="heading" :id="item.id + '-title'" tabindex="-1">{{ item.name }}</h3>
        <div class="osx-status" :class="{ 'osx-enabled': item.enabled }">
          <span>{{ availability }}</span><span v-if="installed">
            · {{ t('Versie {version}', { version: item.version }) }}</span
          >
        </div>
      </div>
      <div v-if="!action && item.writable && (!installed || item.managed)" class="osx-actions">
        <button
          type="button"
          class="osx-button"
          :class="{ 'osx-primary': !installed }"
          :disabled="busy"
          @click="open(installed ? 'update' : 'install')"
        >
          <Download :size="16" />{{ installed ? t('Op updates controleren') : t('Installeren') }}
        </button>
      </div>
    </div>
    <div class="osx-details">
      <p>
        {{
          t('Gebruik {service} naast je werk in OneSpace. Je kiest per gesprek wat je deelt.', {
            service: item.service,
          })
        }}
      </p>
      <p v-if="item.enabled" class="osx-access">
        <CircleCheck :size="16" />{{
          item.everyone
            ? t('Iedereen met toegang tot OneSpace')
            : item.groups.length
              ? t('Toegang voor {groups}', { groups: item.groups.join(', ') })
              : t('Er is geen groep met toegang. Kies een groep om de extensie te gebruiken.')
        }}
      </p>
      <p v-if="!item.writable && !installed" class="osx-hint">
        {{ t('Er is geen beschrijfbare appmap beschikbaar. Controleer de appmappen in Nextcloud.') }}
      </p>
      <p v-else-if="installed && !item.managed" class="osx-hint">
        {{
          t(
            'Deze installatie wordt buiten OneSpace beheerd. Werk de bestanden bij of verwijder ze via de oorspronkelijke installatieprocedure.',
          )
        }}
      </p>
      <p v-if="item.dependency !== 'listed'" class="osx-hint">
        {{
          item.dependency === 'app_api'
            ? t('Activeer AppAPI om de assistent te gebruiken.')
            : t('Controleer of de gekozen gebruikers via AppAPI toegang hebben tot de {service}-connector.', {
                service: item.service,
              })
        }}
        <a :href="generateUrl('/settings/apps')" target="_blank" rel="noopener noreferrer"
          >{{ t('Apps beheren') }} <ArrowUpRight :size="14"
        /></a>
      </p>
      <div class="osx-links">
        <a :href="'https://github.com/' + item.repository" target="_blank" rel="noopener noreferrer"
          >{{ item.repository }}<ArrowUpRight :size="14"
        /></a>
        <template v-if="installed && !action">
          <button
            v-if="item.managed"
            type="button"
            class="osx-link"
            :disabled="busy"
            @click="open(item.enabled ? 'access' : 'enable')"
          >
            {{ item.enabled ? t('Toegang beheren') : t('Inschakelen') }}
          </button>
          <button v-if="item.enabled" type="button" class="osx-link" :disabled="busy" @click="open('disable')">
            {{ t('Uitschakelen') }}
          </button>
          <button v-if="item.managed" type="button" class="osx-link" :disabled="busy" @click="open('remove')">
            {{ labels.remove }}
          </button>
        </template>
      </div>
    </div>
    <p v-if="checking" class="osx-feedback" role="status">{{ t('Beschikbare versies op GitHub ophalen…') }}</p>
    <form v-else-if="action" class="osx-form" @submit.prevent="submit">
      <fieldset :disabled="busy">
        <template v-if="release">
          <p class="osx-verification"><ShieldCheck :size="19" />{{ t('Versie {version}', { version }) }}</p>
          <p v-if="limited" class="osx-hint" role="status">
            {{
              t(
                'GitHub beperkt tijdelijk de versiecontrole. Je kunt deze versie uit de OneSpace-catalogus nu installeren en later op updates controleren.',
              )
            }}
          </p>
          <p>
            {{
              t(
                'OneSpace haalt het pakket op bij GitHub en controleert de digitale handtekening voordat de code op deze server wordt geïnstalleerd.',
              )
            }}
          </p>
          <p v-if="action === 'update'">{{ t('De huidige toegang blijft ongewijzigd.') }}</p>
        </template>
        <GroupPicker v-if="selectAccess" :item="item" v-model:groups="groups" v-model:audience="audience" />
        <p v-else-if="action === 'disable'">
          {{ t('De assistent verdwijnt voor alle gebruikers. Je kunt de extensie later weer inschakelen.') }}
        </p>
        <p v-else-if="action === 'remove'">
          {{
            t(
              'Dit verwijdert de extensie voor alle gebruikers van deze server. De gekoppelde dienst en je gesprekken blijven bestaan.',
            )
          }}
        </p>
        <div class="osx-actions">
          <button class="osx-button" type="button" @click="open('')">{{ t('Annuleren') }}</button>
          <button
            class="osx-button osx-primary"
            :class="{ 'osx-danger': action === 'remove' }"
            type="submit"
            :disabled="invalid"
          >
            {{ updating ? t('Bezig…') : labels[action] }}
          </button>
        </div>
      </fieldset>
    </form>
    <p v-if="notice" role="status" class="osx-feedback">{{ notice }}</p>
    <p v-if="error" role="alert" class="osx-feedback osx-error">{{ error }}</p>
  </article>
</template>
