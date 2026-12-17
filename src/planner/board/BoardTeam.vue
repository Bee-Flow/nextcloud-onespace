<script setup>
import { t } from '../../shared/i18n.js'
import { computed, ref, watch } from 'vue'
import { UsersRound, Search, UserRoundPlus, Link2, X, Trash2 } from '@lucide/vue'
import { usePlan, roles, active } from '../model.js'
import { call } from '../api.js'
import Avatar from '../components/UserAvatar.vue'
const p = usePlan()
const query = ref(''),
  selected = ref(),
  found = ref([]),
  waiting = ref(false),
  role = ref('editor'),
  error = ref('')
const canGrant = computed(() => p.manage && active(p.board))
const grants = computed(() => (p.owner ? ['editor', 'viewer', 'manager'] : ['editor', 'viewer']))
const allowed = (m) => p.manage && !p.board.deleted && m.role !== 'owner' && (p.owner || m.role !== 'manager')
watch(query, (value, old, clear) => {
  found.value = []
  selected.value = null
  error.value = ''
  const text = value.trim()
  waiting.value = text.length >= 2
  if (!waiting.value) return
  const controller = new AbortController()
  const timer = setTimeout(async () => {
    try {
      const data = await call('people?q=' + encodeURIComponent(text), undefined, { signal: controller.signal })
      found.value = data.people.filter(
        (person) => !p.board.members.some((m) => m.id === person.id && m.kind === person.kind),
      )
    } catch (e) {
      if (!controller.signal.aborted) error.value = e.message
    } finally {
      if (!controller.signal.aborted) waiting.value = false
    }
  }, 250)
  clear(() => {
    clearTimeout(timer)
    controller.abort()
  })
})
async function share({ id, kind }, value) {
  if (await p.change('member.set', { id, kind, role: value }, t('Toegang bijgewerkt'))) {
    query.value = ''
    selected.value = null
  }
}
function change(member, event) {
  const next = event.target.value
  event.target.value = member.role
  return share(member, next)
}
function remove(m) {
  p.confirm(
    t('Toegang intrekken?'),
    t('{name} verliest deze toegang. Toegang via andere groepen blijft bestaan.', { name: m.name }),
    t('Intrekken'),
    () => p.change('member.remove', { id: m.id, kind: m.kind }, t('Toegang ingetrokken')),
  )
}
</script>
<template>
  <div class="pl-form">
    <div class="pl-line">
      <h3>{{ t('Toegang tot dit bord') }}</h3>
      <button class="pl-alt" type="button" @click="p.copy(p.link('bord'))"><Link2 />{{ t('Link kopiëren') }}</button>
    </div>
    <p class="pl-muted">
      {{
        t(
          'Iedereen met toegang kan de kaarten, reacties en bijlagen bekijken. Bewerkers kunnen ook kaarten aanpassen, sprints organiseren en stemmen. Beheerders kunnen het bord delen en beheren.',
        )
      }}
    </p>
    <div v-if="canGrant" class="pl-invite">
      <div class="pl-line">
        <div v-if="!selected" class="pl-find">
          <Search /><input
            type="search"
            v-model="query"
            data-start
            :aria-label="t('Persoon of groep zoeken')"
            :placeholder="t('Zoek een persoon of groep')"
          />
        </div>
        <span v-else class="pl-value">
          <UsersRound v-if="selected.kind === 'group'" /><Avatar v-else :uid="selected.id" :name="selected.name" />
          <span class="pl-truncate">{{ selected.name }}</span>
          <button type="button" class="pl-icon" :aria-label="t('Andere persoon kiezen')" @click="selected = null">
            <X />
          </button>
        </span>
        <select v-model="role" :aria-label="t('Toegangsniveau')">
          <option v-for="r in grants" :key="r" :value="r">{{ roles[r] }}</option>
        </select>
        <button type="button" class="pl-primary" :disabled="!selected || p.busy" @click="share(selected, role)">
          <UserRoundPlus />{{ t('Toevoegen') }}
        </button>
      </div>
      <div v-if="!selected && query.trim().length >= 2" class="pl-choices">
        <p v-if="error" class="pl-danger-text">{{ error }}</p>
        <p v-else-if="waiting" class="pl-muted" role="status">{{ t('Zoeken…') }}</p>
        <p v-else-if="!found.length" class="pl-muted">{{ t('Geen nieuwe personen of groepen gevonden.') }}</p>
        <button v-for="m in found" :key="m.kind + m.id" type="button" @click="selected = m">
          <UsersRound v-if="m.kind === 'group'" /><Avatar v-else :uid="m.id" :name="m.name" />{{ m.name
          }}<span class="pl-muted">{{ m.kind === 'group' ? t('Groep · {id}', { id: m.id }) : m.id }}</span>
        </button>
      </div>
    </div>
    <div class="pl-member-list">
      <div class="pl-member" v-for="person in p.board.members" :key="person.kind + person.id">
        <UsersRound v-if="person.kind === 'group'" /><Avatar v-else :uid="person.id" :name="person.name" />
        <div>
          <strong>{{ person.name }}</strong><span class="pl-muted">{{
            person.kind === 'group'
              ? t('Groep · {id}', { id: person.id })
              : person.kind === 'user' && person.id === p.uid
                ? t('{id} (jij)', { id: person.id })
                : person.id
          }}</span>
        </div>
        <select
          v-if="canGrant && allowed(person)"
          :value="person.role"
          :aria-label="t('Rol van {name}', { name: person.name })"
          :disabled="p.busy"
          @change="change(person, $event)"
        >
          <option v-for="r in grants" :key="r" :value="r">{{ roles[r] }}</option>
        </select>
        <span v-else>{{ roles[person.role] }}</span>
        <button
          v-if="allowed(person)"
          type="button"
          class="pl-icon"
          :aria-label="t('Toegang intrekken van {name}', { name: person.name })"
          :disabled="p.busy"
          :title="t('Toegang intrekken')"
          @click="remove(person)"
        >
          <Trash2 />
        </button>
        <span v-else></span>
      </div>
    </div>
  </div>
</template>
