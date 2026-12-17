<script setup>
import { computed } from 'vue'
import { Columns3, RotateCcw, Trash2 } from '@lucide/vue'
import { t, n } from '../../shared/i18n.js'
import { usePlan, active } from '../model.js'
import Mark from '../components/CardMark.vue'

const props = defineProps({ tab: { type: String, required: true } })
const p = usePlan()
const hidden = computed(() => {
  const match = (entry) => (props.tab === 'trash' ? entry.deleted : entry.archived && !entry.deleted)
  return [
    ...p.board.lists.filter(match).map((list) => ({ ...list, kind: 'list' })),
    ...p.board.cards.filter(match).map((c) => ({ ...c, kind: 'card' })),
  ]
})

function purge(item) {
  const column = item.kind === 'list'
  const count = column ? p.board.cards.filter((c) => c.list === item.id).length : 1
  const intro = column
    ? n(
        'De kolom ‘{name}’ en {count} kaart erin verdwijnen, inclusief backlog, archief en prullenbak.',
        'De kolom ‘{name}’ en alle {count} kaarten erin verdwijnen, inclusief backlog, archief en prullenbak.',
        count,
        { name: item.title },
      )
    : t('Kaart ‘{name}’ wordt definitief verwijderd.', { name: item.title })
  const description =
    intro +
    ' ' +
    t(
      'Bijlagen, reacties en verwijzingen verdwijnen ook. Overige onderliggende kaarten blijven zelfstandig bestaan. Afgeronde sprintresultaten behouden aantallen, punten en status zonder de kaarttitel.',
    )
  p.confirm(
    column ? t('Kolom definitief verwijderen?') : t('Kaart definitief verwijderen?'),
    description,
    t('Definitief verwijderen'),
    () => p.change(item.kind + '.purge', { id: item.id }, t('Definitief verwijderd')),
  )
}
function restore(item) {
  if (item.list && !active(p.listById(item.list))) {
    p.error = t('Zet eerst de kolom ‘{name}’ terug.', { name: p.listById(item.list)?.title })
    return
  }
  p.change(item.kind + '.update', { id: item.id, archived: false, deleted: false }, t('Teruggezet'))
}
</script>
<template>
  <section class="pl-form">
    <h3>{{ tab === 'archief' ? t('Gearchiveerde kolommen en kaarten') : t('Verwijderde kolommen en kaarten') }}</h3>
    <div v-for="entry in hidden" :key="entry.kind + entry.id" class="pl-line">
      <template v-if="entry.kind === 'list'"
        ><Columns3 /><strong>{{ entry.title }}</strong></template
      >
      <template v-else
        ><Mark :type="entry.type" /><button class="pl-link" type="button" @click="p.openCard(entry.id)">
          {{ entry.title }}
        </button></template
      >
      <span class="pl-flex"></span>
      <button v-if="p.edit" type="button" class="pl-alt" :disabled="p.busy" @click="restore(entry)">
        <RotateCcw />{{ t('Terugzetten') }}
      </button>
      <button
        v-if="p.owner && p.edit && tab === 'trash'"
        type="button"
        class="pl-icon pl-danger-text"
        :aria-label="t('{name} definitief verwijderen', { name: entry.title })"
        :disabled="p.busy"
        :title="t('Definitief verwijderen')"
        @click="purge(entry)"
      >
        <Trash2 />
      </button>
    </div>
    <p v-if="!hidden.length" class="pl-muted">
      {{ tab === 'archief' ? t('Het archief is leeg.') : t('De prullenbak is leeg.') }}
    </p>
  </section>
</template>
