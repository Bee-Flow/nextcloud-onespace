<script setup>
import { t, n } from '../../shared/i18n.js'
import { computed, ref, shallowRef, onMounted, watch } from 'vue'
import { Database, FileDown, Check, CircleAlert } from '@lucide/vue'
import { usePlan } from '../model.js'
import { listDeck, loadDeck, prepareDeck, transferFiles } from './deck.js'
import Dialog from '../components/PlannerDialog.vue'
const p = usePlan()
const source = shallowRef([]),
  loading = ref(true),
  selected = ref(''),
  archive = ref(true),
  comments = ref(true),
  files = ref(true)
const snapshot = shallowRef(null),
  title = ref('')
const progress = ref(''),
  running = ref(false),
  created = shallowRef(null),
  notices = ref([])
const seed = computed(() => snapshot.value?.seed)
async function init() {
  loading.value = true
  p.error = ''
  try {
    source.value = await listDeck()
    if (source.value.length) selected.value = source.value[0].id
    else loading.value = false
  } catch {
    loading.value = false
    p.error = t('Deck kon niet worden geopend. Controleer of Deck beschikbaar is voor je account.')
  }
}
watch([selected, archive], async ([id], [previous], clear) => {
  if (!id) return
  let stale = false
  clear(() => {
    stale = true
  })
  p.error = ''
  snapshot.value = null
  loading.value = true
  try {
    const data = await loadDeck(id, archive.value)
    if (stale) return
    snapshot.value = data
    if (id !== previous || !title.value) title.value = t('{name} (Deck)', { name: data.title.slice(0, 111) })
  } catch {
    if (!stale) p.error = t('De inhoud van dit Deck-bord kon niet worden gelezen.')
  } finally {
    if (!stale) loading.value = false
  }
})
onMounted(init)
function close() {
  if (running.value) return
  if (created.value) p.showCreated(created.value, t('Deck-bord geïmporteerd'))
  else p.close()
}
async function submit() {
  if (!seed.value || running.value || p.busy || !title.value.trim()) return
  if (created.value) {
    close()
    return
  }
  running.value = true
  const update = (value) => {
    progress.value = value
  }
  try {
    const data = await prepareDeck(snapshot.value, comments.value, files.value, update)
    update(t('Privékopie maken…'))
    const result = await p.create({ title: title.value.trim(), color: snapshot.value.color, seed: data.seed })
    if (!result) return
    created.value = result.board
    created.value = await transferFiles(created.value, data.files, data.notices, update)
    notices.value = data.notices
  } catch (e) {
    p.report(e)
  } finally {
    running.value = false
  }
}
</script>
<template>
  <Dialog :title="t('Uit Deck importeren')" :busy="running" @cancel="close" @submit="submit">
    <div class="pl-form">
      <template v-if="running"
        ><p class="pl-info" role="status">{{ progress }}</p>
        <p>{{ t('Laat dit venster open tot het kopiëren klaar is.') }}</p></template
      >
      <template v-else-if="created">
        <h3><Check />{{ t('Bord geïmporteerd') }}</h3>
        <p>
          {{
            t('{columns}, {cards} en {labels} gekopieerd.', {
              columns: n('{count} kolom', '{count} kolommen', created.lists.length),
              cards: n('{count} kaart', '{count} kaarten', created.cards.length),
              labels: n('{count} label', '{count} labels', created.labels.length),
            })
          }}
        </p>
        <div v-if="notices.length" class="pl-warning"><CircleAlert />{{ t('Aandachtspunten bij de import') }}</div>
        <p v-for="(notice, i) in notices" :key="i">{{ notice }}</p>
      </template>
      <template v-else>
        <p>
          {{
            t(
              'Maak een privékopie. Je Deck-bord blijft ongewijzigd. Andere deelnemers krijgen geen toegang tot de kopie.',
            )
          }}
        </p>
        <label v-if="source.length"
          >{{ t('Deck-bord')
          }}<select v-model="selected" data-start>
            <option v-for="b in source" :key="b.id" :value="b.id">
              {{ b.title }}{{ b.archived ? ' · ' + t('gearchiveerd') : '' }}
            </option>
          </select></label
        >
        <p v-if="loading" role="status">{{ t('Deck-bord lezen…') }}</p>
        <template v-if="seed">
          <div class="pl-info">
            <Database />{{ n('{count} kolom', '{count} kolommen', seed.lists.length) }} ·
            {{ n('{count} kaart', '{count} kaarten', seed.cards.length) }} ·
            {{ n('{count} label', '{count} labels', seed.labels.length) }}
          </div>
          <label>{{ t('Nieuwe bordnaam') }}<input v-model="title" maxlength="120" required /></label>
          <label class="pl-check"
            ><input type="checkbox" v-model="archive" />{{ t('Gearchiveerde kaarten meenemen') }}</label
          >
          <label class="pl-check"><input type="checkbox" v-model="comments" />{{ t('Reacties meenemen') }}</label>
          <label class="pl-check"
            ><input type="checkbox" v-model="files" />{{ t('Beschikbare bijlagen tot 20 MB kopiëren') }}</label
          >
          <p class="pl-muted">
            {{
              t(
                'Je eigen toewijzingen blijven behouden. Andere namen komen in de beschrijving. Controleer de inhoud voordat je het bord deelt. Nieuwe wijzigingen in Deck worden niet gesynchroniseerd.',
              )
            }}
          </p>
          <p v-if="snapshot.notices.length" class="pl-warning">
            {{
              n(
                'Bij {count} onderdeel kan niet alles worden overgenomen. Je krijgt na het kopiëren een overzicht.',
                'Bij {count} onderdelen kan niet alles worden overgenomen. Je krijgt na het kopiëren een overzicht.',
                snapshot.notices.length,
              )
            }}
          </p>
        </template>
        <p v-else-if="!loading && !source.length && !p.error">{{ t('Er zijn geen Deck-borden beschikbaar.') }}</p>
      </template>
    </div>
    <template #footer>
      <button type="button" class="pl-alt" :disabled="running" @click="close">
        {{ created ? t('Bord openen') : t('Annuleren') }}
      </button>
      <button
        type="button"
        v-if="!created"
        class="pl-primary"
        @click="submit"
        :disabled="!seed || !title.trim() || loading || running"
      >
        <FileDown />{{ t('Privékopie maken') }}
      </button>
    </template>
  </Dialog>
</template>
