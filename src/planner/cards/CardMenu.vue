<script setup>
import WorkspaceAction from '../../shared/WorkspaceAction.vue'
import { t } from '../../shared/i18n.js'
import {
  Ellipsis,
  Copy,
  Archive,
  Trash2,
  MoveRight,
  CornerDownRight,
  GalleryHorizontalEnd,
  Link2,
  ListChecks,
  BookOpen,
  Pencil,
} from '@lucide/vue'
import Pop from '../components/PlannerPopover.vue'
import { usePlan } from '../model.js'
const props = defineProps({ card: Object })
const p = usePlan()
function remove() {
  p.confirm(
    t('Kaart verwijderen?'),
    t('‘{name}’ gaat naar de prullenbak. In het bordmenu kun je de kaart terugzetten.', { name: props.card.title }),
    t('Verwijderen'),
    () => p.change('card.update', { id: props.card.id, deleted: true }, t('Kaart naar prullenbak verplaatst')),
  )
}
async function duplicate() {
  const result = await p.change('card.copy', { id: props.card.id }, t('Kaart gekopieerd'))
  if (result?.id) p.openCard(result.id)
}
</script>
<template>
  <Pop
    class="pl-icon pl-card-trigger"
    :label="t('Meer opties voor {name}', { name: card.title })"
    :title="t('Meer opties')"
  >
    <template #trigger><Ellipsis /></template>
    <button @click="p.openCard(card.id)"><Pencil />{{ t('Kaart openen') }}</button>
    <button @click="p.copy(p.link('kaart', card.id))"><Link2 />{{ t('Link kopiëren') }}</button>
    <WorkspaceAction kind="card" :name="card.title" :href="p.link('kaart', card.id)" />
    <template v-if="p.edit">
      <button @click="p.open('move', { card })"><MoveRight />{{ t('Verplaatsen…') }}</button>
      <button
        v-if="!card.backlog"
        @click="p.change('card.update', { id: card.id, backlog: true, sprint: '' }, t('Verplaatst naar backlog'))"
      >
        <ListChecks />{{ t('Naar backlog') }}
      </button>
      <button v-else @click="p.change('card.update', { id: card.id, backlog: false }, t('Op het bord geplaatst'))">
        <BookOpen />{{ t('Op bord plaatsen') }}
      </button>
      <button @click="duplicate"><Copy />{{ t('Kopiëren') }}</button>
      <button
        v-if="card.type !== 'subtask'"
        @click="
          p.addCard({
            parent: card.id,
            type: card.type === 'epic' ? 'story' : 'subtask',
            sprint: card.sprint,
            backlog: card.backlog,
          })
        "
      >
        <CornerDownRight />{{ t('Onderliggende kaart') }}
      </button>
      <button @click="p.poker(card)"><GalleryHorizontalEnd />{{ t('Punten schatten') }}</button>
      <hr />
      <button @click="p.change('card.update', { id: card.id, archived: true }, t('Kaart gearchiveerd'))">
        <Archive />{{ t('Archiveren') }}
      </button>
      <button class="pl-danger-text" @click="remove"><Trash2 />{{ t('Verwijderen') }}</button>
    </template>
  </Pop>
</template>
