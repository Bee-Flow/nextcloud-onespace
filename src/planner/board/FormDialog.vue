<script setup>
import { t, n } from '../../shared/i18n.js'
import { computed, ref, reactive } from 'vue'
import { Columns3, Goal, LayoutDashboard } from '@lucide/vue'
import { palette, usePlan, isDone, sum, fmtPoints } from '../model.js'
import { addDays, day } from '../../shared/dates.js'
import Dialog from '../components/PlannerDialog.vue'
import Colors from '../components/ColorPicker.vue'
const props = defineProps({ name: String, params: Object })
const p = usePlan()
const { list, sprint, card } = props.params
const isNew = props.name === 'new'
const title = computed(
  () =>
    ({
      new: t('Nieuw bord'),
      copy: t('Bord kopiëren'),
      list: list ? t('Kolom bewerken') : t('Kolom toevoegen'),
      move: t('Kaart verplaatsen'),
      sprint: sprint ? t('Sprint bewerken') : t('Sprint maken'),
      'close-sprint': t('Sprint afronden'),
      link: t('Interne link'),
      confirm: props.params.title,
    })[props.name],
)
const ok = computed(
  () =>
    ({
      new: t('Bord maken'),
      copy: t('Kopiëren'),
      list: list ? t('Opslaan') : t('Kolom toevoegen'),
      move: t('Verplaatsen'),
      sprint: sprint ? t('Opslaan') : t('Sprint maken'),
      'close-sprint': t('Sprint afronden'),
      link: t('Sluiten'),
      confirm: props.params.ok,
    })[props.name],
)
const templates = [
  { id: 'kanban', title: t('Kanban'), hint: t('Begin met een werkstroom'), icon: Columns3 },
  { id: 'scrum', title: t('Scrum'), hint: t('Werk in korte sprints'), icon: Goal },
  { id: 'empty', title: t('Leeg'), hint: t('Bepaal zelf de indeling'), icon: LayoutDashboard },
]
const data = reactive({
  title:
    list?.title ||
    sprint?.title ||
    (props.name === 'copy' ? t('{name} (kopie)', { name: p.board.title.slice(0, 109) }) : ''),
  color: list?.color || palette[(isNew ? p.summaryList.length : p.lists.length) % palette.length],
  template: 'kanban',
  description: '',
  limit: list?.limit || 0,
  done: !!list?.done,
  withCards: true,
  goal: sprint?.goal || '',
  start: sprint?.start || p.today,
  end: sprint?.end || addDays(p.today, 13),
  target: 'backlog',
  list: card?.list || '',
  before: '',
  location: card?.backlog ? '-' : card?.sprint || '',
})
const sprintCards = computed(() => p.cards.filter((c) => c.sprint === sprint?.id))
const remaining = computed(() => sprintCards.value.filter((c) => !isDone(c)))
const serverError = ref('')
const form = ref()

async function saveBoardItem(name, trimmed) {
  const { color, goal, start, end, limit, done } = data
  let result
  if (name === 'list')
    result = await p.change(
      list ? 'list.update' : 'list.create',
      { ...(list && { id: list.id }), title: trimmed, color, limit: limit || 0, done },
      list ? t('Kolom opgeslagen') : t('Kolom toegevoegd'),
    )
  if (name === 'sprint') {
    if (end < start) {
      serverError.value = t('De einddatum valt voor de begindatum.')
      return
    }
    result = await p.change(
      sprint ? 'sprint.update' : 'sprint.create',
      { ...(sprint && { id: sprint.id }), title: trimmed, goal, start, end },
      sprint ? t('Sprint opgeslagen') : t('Sprint gemaakt'),
    )
  }
  if (name === 'close-sprint')
    result = await p.change('sprint.close', { id: sprint.id, target: data.target }, t('Sprint afgerond'))
  if (name === 'move')
    result = await p.change(
      'card.update',
      {
        id: card.id,
        list: data.list,
        before: data.before,
        sprint: data.location === '-' ? '' : data.location,
        backlog: data.location === '-',
      },
      t('Kaart verplaatst'),
    )
  if (result) p.close()
}

async function submit() {
  if (p.busy) return
  if (form.value && !form.value.reportValidity()) return
  const name = props.name

  const { color, template, description, withCards } = data
  const trimmed = data.title.trim()
  if (['new', 'copy', 'sprint', 'list'].includes(name) && !trimmed) {
    serverError.value = t('Vul een naam in.')
    return
  }
  if (name === 'link') {
    p.close()
    return
  }
  if (name === 'confirm') {
    const result = await props.params.run()
    if (result && p.current?.name === 'confirm') p.close()
    return
  }
  if (isNew || name === 'copy') {
    const r = await p.create(
      isNew ? { title: trimmed, color, description, template } : { title: trimmed, copyFrom: p.board.id, withCards },
    )
    if (r?.board) p.showCreated(r.board, isNew ? t('Bord gemaakt') : t('Privékopie gemaakt'))
    return
  }

  return saveBoardItem(name, trimmed)
}
</script>
<template>
  <Dialog :title="title" :compact="['confirm', 'link'].includes(name)" @cancel="p.close" @submit="submit">
    <form ref="form" class="pl-form" @submit.prevent="submit">
      <template v-if="name === 'confirm'"
        ><p>{{ params.description }}</p></template
      >
      <template v-else-if="name === 'link'"
        ><label
          >{{ t('Alleen zichtbaar voor mensen met toegang')
          }}<input readonly data-start :value="params.text" @focus="$event.target.select()" /></label
      ></template>
      <template v-else-if="name === 'move'">
        <p>{{ card.title }}</p>
        <label
          >{{ t('Kolom')
          }}<select data-start v-model="data.list" @change="data.before = ''">
            <option v-for="l in p.lists" :key="l.id" :value="l.id">{{ l.title }}</option>
          </select></label
        >
        <label
          >{{ t('Plaats')
          }}<select v-model="data.before">
            <option value="">{{ t('Onderaan') }}</option>
            <option
              v-for="c in p.cards.filter((c) => c.id !== card.id && c.list === data.list && !c.backlog)"
              :key="c.id"
              :value="c.id"
            >
              {{ t('Voor {name}', { name: c.title }) }}
            </option>
          </select></label
        >
        <label
          >{{ t('Planning')
          }}<select v-model="data.location">
            <option value="">{{ t('Bord zonder sprint') }}</option>
            <option value="-">{{ t('Backlog') }}</option>
            <option v-for="s in p.openSprints" :key="s.id" :value="s.id">{{ s.title }}</option>
          </select></label
        >
      </template>
      <template v-else-if="name === 'close-sprint'">
        <p>
          <strong>{{ sprint.title }}</strong> · {{ day(sprint.start) }} – {{ day(sprint.end) }}
        </p>
        <p>
          {{
            t('Je rondt {cards} af met {points}. De resultaten blijven bewaard bij Sprints.', {
              cards: n('{done} van de {count} kaart', '{done} van de {count} kaarten', sprintCards.length, {
                done: sprintCards.length - remaining.length,
              }),
              points: n('{done} van de {count} punt', '{done} van de {count} punten', sum(sprintCards), {
                done: fmtPoints(sum(sprintCards.filter(isDone))),
              }),
            })
          }}
        </p>
        <label v-if="remaining.length"
          >{{ n('Zet {count} openstaande kaart in', 'Zet {count} openstaande kaarten in', remaining.length)
          }}<select v-model="data.target">
            <option value="backlog">{{ t('Backlog') }}</option>
            <option v-for="s in p.openSprints.filter((s) => s.id !== sprint.id)" :key="s.id" :value="s.id">
              {{ s.title }}
            </option>
          </select></label
        >
      </template>
      <template v-else>
        <label
          >{{ name === 'list' ? t('Kolomnaam') : name === 'sprint' ? t('Sprintnaam') : t('Bordnaam')
          }}<input
            required
            data-start
            v-model="data.title"
            maxlength="120"
            :placeholder="
              name === 'list'
                ? t('Bijvoorbeeld In review')
                : name === 'sprint'
                  ? t('Bijvoorbeeld Sprint 4')
                  : t('Bijvoorbeeld Project Atlas')
            "
        /></label>
        <template v-if="name === 'new'">
          <div class="pl-field">
            {{ t('Indeling') }}
            <div class="pl-template-choice">
              <button
                type="button"
                v-for="option in templates"
                :key="option.id"
                :aria-pressed="data.template === option.id"
                @click="data.template = option.id"
              >
                <component :is="option.icon" :size="22" /><strong>{{ option.title }}</strong
                ><span>{{ option.hint }}</span>
              </button>
            </div>
          </div>
          <label
            >{{ t('Beschrijving')
            }}<textarea
              v-model="data.description"
              rows="2"
              maxlength="4000"
              :placeholder="t('Waar werkt je team aan?')"
            />
          </label>
        </template>
        <template v-if="name === 'copy'">
          <label class="pl-check"><input type="checkbox" v-model="data.withCards" />{{ t('Kaarten meenemen') }}</label>
          <p class="pl-muted">
            {{ t('De kopie is privé. Leden, toewijzingen, reacties, bijlagen en sprints worden niet meegenomen.') }}
          </p>
        </template>
        <div v-if="name === 'new' || name === 'list'" class="pl-field">
          {{ t('Kleur') }}<Colors v-model="data.color" />
        </div>
        <template v-if="name === 'list'">
          <label
            >{{ t('Maximum aantal kaarten')
            }}<input type="number" v-model.number="data.limit" min="0" max="1000" step="1"
          /></label>
          <p class="pl-muted">{{ t('Kies 0 als je geen limiet wilt.') }}</p>
          <label class="pl-check"
            ><input type="checkbox" v-model="data.done" />{{ t('Kaarten in deze kolom automatisch afronden') }}</label
          >
        </template>
        <template v-if="name === 'sprint'">
          <label
            >{{ t('Sprintdoel')
            }}<textarea
              v-model="data.goal"
              maxlength="4000"
              rows="3"
              :placeholder="t('Wat wil je deze sprint bereiken?')"
            />
          </label>
          <div class="pl-fields">
            <label>{{ t('Begindatum') }}<input type="date" v-model="data.start" required /></label>
            <label>{{ t('Einddatum') }}<input type="date" v-model="data.end" required :min="data.start" /></label>
          </div>
          <div class="pl-row">
            <button
              type="button"
              class="pl-alt"
              v-for="w in [1, 2, 3, 4]"
              :key="w"
              :disabled="!data.start"
              @click="data.end = addDays(data.start, w * 7 - 1)"
            >
              {{ n('{count} week', '{count} weken', w) }}
            </button>
          </div>
        </template>
        <button type="submit" class="pl-visually-hidden" tabindex="-1">{{ t('Opslaan') }}</button>
      </template>
      <p v-if="serverError" class="pl-alert" role="alert">{{ serverError }}</p>
    </form>
    <template #footer>
      <button v-if="name !== 'link'" type="button" class="pl-alt" @click="p.close" :disabled="p.busy">
        {{ t('Annuleren') }}
      </button>
      <button
        type="button"
        :class="name === 'confirm' && params.danger ? 'pl-danger' : 'pl-primary'"
        :disabled="p.busy"
        @click="submit"
      >
        {{ ok }}
      </button>
    </template>
  </Dialog>
</template>
