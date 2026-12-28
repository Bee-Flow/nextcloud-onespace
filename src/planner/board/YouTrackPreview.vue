<script setup>
import { computed } from 'vue'
import { t, n } from '../../shared/i18n.js'

const props = defineProps({ snapshot: { type: Object, required: true } })
const seed = computed(() => props.snapshot.seed)
const assignees = computed(() => props.snapshot.assignees || [])
</script>

<template>
  <p class="pl-info">
    <span>
      {{ n('{count} kolom', '{count} kolommen', seed.lists.length) }} ·
      {{ n('{count} kaart', '{count} kaarten', seed.cards.length) }} ·
      {{ n('{count} label', '{count} labels', seed.labels.length) }}
      <template v-if="seed.lists.length"><br />{{ seed.lists.map((list) => list.title).join(' · ') }}</template>
    </span>
  </p>
  <p v-if="snapshot.unmapped" class="pl-warning">
    {{
      n(
        '{count} kaart zonder overeenkomstige YouTrack-kolom komt in een aparte kolom.',
        '{count} kaarten zonder overeenkomstige YouTrack-kolom komen in een aparte kolom.',
        snapshot.unmapped,
      )
    }}
  </p>
  <p v-if="snapshot.shortened?.length" class="pl-warning">
    {{
      t('De volgende beschrijvingen worden ingekort. De volledige tekst blijft beschikbaar via de bronlink. {issues}', {
        issues: snapshot.shortened.join(', '),
      })
    }}
  </p>
  <p v-if="snapshot.convertedTypes?.length" class="pl-warning">
    {{
      t(
        'Extra of onbekende typen blijven in de beschrijving staan. Zonder herkend type wordt de kaart een taak. {types}',
        {
          types: snapshot.convertedTypes.join(', '),
        },
      )
    }}
  </p>
  <p>
    {{
      t(
        'Je krijgt een eenmalige kopie op een nieuw privébord. Elke kaart bevat een link naar het oorspronkelijke issue.',
      )
    }}
  </p>
  <details v-if="assignees.length || snapshot.assigneeSearchLimited" class="pl-inline-form">
    <summary>{{ t('YouTrack-toewijzingen') }}</summary>
    <div class="pl-prose">
      <p>
        {{
          t(
            'Alleen je eigen account wordt toegewezen als er één exacte match is. De namen uit YouTrack blijven in de kaartbeschrijvingen staan.',
          )
        }}
      </p>
      <ul v-if="assignees.length">
        <li v-for="assignee in assignees" :key="assignee.source">
          <strong>{{ assignee.source }}</strong> ·
          <template v-if="assignee.assignedToSelf">
            {{ t('Toegewezen aan jou ({name})', { name: assignee.matches[0]?.name }) }}
          </template>
          <template v-else-if="assignee.matches.length > 1">
            {{
              t('Meerdere overeenkomende accounts ({names})', {
                names: assignee.matches.map((match) => match.name).join(', '),
              })
            }}
          </template>
          <template v-else-if="assignee.matches.length">
            {{ t('Overeenkomend account ({name})', { name: assignee.matches[0].name }) }}
          </template>
          <template v-else>{{ t('Geen overeenkomend account') }}</template>
        </li>
      </ul>
      <p v-if="snapshot.assigneeSearchLimited">
        {{ t('Voor sommige YouTrack-namen is niet naar een bijbehorend account gezocht.') }}
      </p>
    </div>
  </details>
  <p class="pl-muted">
    {{ t('Reacties, bijlagen, de sprint zelf en de sprintgeschiedenis worden niet gekopieerd.') }}
  </p>
</template>
