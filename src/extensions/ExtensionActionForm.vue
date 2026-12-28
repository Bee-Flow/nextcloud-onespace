<script setup>
import { ref } from 'vue'
import { ShieldCheck } from '@lucide/vue'
import { t } from './api.js'
import GroupPicker from './GroupPicker.vue'

defineProps({
  item: { type: Object, required: true },
  action: { type: String, required: true },
  version: { type: String, required: true },
  limited: Boolean,
  selectAccess: Boolean,
  busy: Boolean,
  invalid: Boolean,
  updating: Boolean,
})
const groups = defineModel('groups', { type: Array, required: true })
const audience = defineModel('audience', { type: String, required: true })
const emit = defineEmits(['cancel', 'submit'])
const heading = ref(null)
defineExpose({ focus: () => heading.value?.focus() })

const labels = {
  install: t('Extensie installeren'),
  update: t('Update installeren'),
  enable: t('Inschakelen'),
  access: t('Toegang opslaan'),
  disable: t('Uitschakelen'),
  remove: t('Extensie verwijderen'),
}
</script>

<template>
  <form class="osx-form osx-action-form" :aria-labelledby="item.id + '-action'" @submit.prevent="emit('submit')">
    <h4 :id="item.id + '-action'" ref="heading" tabindex="-1">
      {{ action === 'access' ? t('Toegang beheren') : labels[action] }}
    </h4>
    <fieldset :disabled="busy">
      <template v-if="version">
        <p class="osx-verification">
          <ShieldCheck :size="19" aria-hidden="true" />{{ t('Versie {version}', { version }) }}
        </p>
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
        <button class="osx-button" type="button" @click="emit('cancel')">{{ t('Annuleren') }}</button>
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
</template>
