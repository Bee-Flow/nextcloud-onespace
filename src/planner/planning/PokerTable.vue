<script setup>
import { computed } from 'vue'
import { Coffee, Check, LockKeyhole, Eye, PartyPopper } from '@lucide/vue'
import { t, n } from '../../shared/i18n.js'
import { usePlan, unique, fmtPoints } from '../model.js'
import Avatar from '../components/UserAvatar.vue'
const props = defineProps({
  round: { type: Object, required: true },
  voting: Boolean,
  moderator: Boolean,
  totals: Object,
})
const emit = defineEmits(['reveal'])
const p = usePlan()
const votes = computed(() => new Map(props.round.votes.filter((v) => v.user).map((v) => [v.user, v.value]) || []))
const participants = computed(() => {
  const ids = p.board.people
    .filter((person) => (person.role || p.roleOf(person.id)) !== 'viewer')
    .map((person) => person.id)
  return unique([...ids, ...votes.value.keys()])
})
</script>
<template>
  <div class="pl-table-center">
    <div class="pl-voters">
      <div v-for="id in participants" :key="id" class="pl-voter" :title="p.nameOf(id)">
        <div
          class="pl-ballot"
          :class="{ 'pl-concealed': voting && votes.has(id), 'pl-revealed': !voting && votes.has(id) }"
        >
          <template v-if="votes.has(id)">
            <Check v-if="voting" :aria-label="t('Gestemd')" />
            <Coffee v-else-if="votes.get(id) === 'coffee'" :aria-label="t('Pauze')" />
            <span v-else>{{ votes.get(id) === '?' ? '?' : fmtPoints(Number(votes.get(id))) }}</span>
          </template>
          <span v-else class="pl-wait">···</span>
        </div>
        <span class="pl-name"
          ><Avatar :uid="id" /><span class="pl-truncate">{{ id === p.uid ? t('Jij') : p.nameOf(id) }}</span></span
        >
      </div>
    </div>
    <div v-if="voting" class="pl-table-actions">
      <span role="status"><LockKeyhole />{{ n('{count} stem binnen', '{count} stemmen binnen', votes.size) }}</span>
      <button
        v-if="moderator"
        type="button"
        class="pl-primary"
        @click="emit('reveal')"
        :disabled="!votes.size || p.busy"
      >
        <Eye />{{ t('Stemmen onthullen') }}
      </button>
      <span v-else>{{ t('De rondeleider kan de stemmen onthullen.') }}</span>
    </div>
    <div v-else class="pl-scores" role="status">
      <template v-if="totals">
        <strong v-if="totals.same && totals.count > 1"
          ><PartyPopper />{{ n('Iedereen kiest {count} punt', 'Iedereen kiest {count} punten', totals.low) }}</strong
        >
        <span
          >{{ t('Gemiddelde') }} <b>{{ fmtPoints(totals.avg) }}</b></span
        >
        <span
          >{{ t('Mediaan') }} <b>{{ fmtPoints(totals.median) }}</b></span
        >
        <span
          >{{ t('Spreiding') }} <b>{{ fmtPoints(totals.low) }} – {{ fmtPoints(totals.high) }}</b></span
        >
      </template>
      <span v-else>{{ t('Nog geen punten gekozen. Bespreek de kaart of stem opnieuw.') }}</span>
    </div>
  </div>
</template>
