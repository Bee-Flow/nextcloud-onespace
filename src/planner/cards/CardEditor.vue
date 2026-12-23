<script setup>
import { panelEntry } from '../../shared/workspace-panel.js'
import { navigation } from '../../shared/nextcloud.js'
import { bindCard } from './card-actions.js'
import { t } from '../../shared/i18n.js'

import { ref, nextTick } from 'vue'
import {
  Archive,
  Trash2,
  Check,
  Plus,
  Link2,
  AlignLeft,
  ListChecks,
  SlidersHorizontal,
  Paperclip,
  MessageSquare,
  Pencil,
  Eye,
  CornerDownRight,
  Network,
  GalleryHorizontalEnd,
  RotateCcw,
  CircleAlert,
  Copy,
  ChevronDown,
} from '@lucide/vue'
import { usePlan, types, states, isDone, active } from '../model.js'
import { useCardDraft, fields } from './useCardDraft.js'
import { useCardCommands } from './useCardCommands.js'
import CardChecklist from './CardChecklist.vue'
import CardProperties from './CardProperties.vue'
import Dialog from '../components/PlannerDialog.vue'
import Markdown from '../components/MarkdownText.vue'
import Mark from '../components/CardMark.vue'
import Pop from '../components/PlannerPopover.vue'
import SelectMany from '../components/SelectMany.vue'
import CardDiscussion from './CardDiscussion.vue'

const props = defineProps({ params: Object })
const p = usePlan()

const draft = useCardDraft(p, props.params)
const {
  existing,
  current,
  edit,
  data,
  editing,
  conflicts,
  step,
  dirty,
  parents,
  links,
  children,
  location,
  acceptLatest,
  setStatus,
  typeChanged,
  setList,
  addStep,
} = draft
const commands = useCardCommands(p, draft)
const { form, discussion, local, close, save, addChild, openRelated, duplicate, retire } = commands
const textarea = ref(null)
function jump(section) {
  const target = form.value?.querySelector('[data-section="' + section + '"]')
  target?.focus({ preventScroll: true })
  target?.scrollIntoView({ block: 'start', inline: 'nearest' })
}
function preview() {
  editing.value = !editing.value
  if (editing.value) nextTick(() => textarea.value?.focus())
}

const cardCommands = panelEntry(navigation) ? bindCard({ p, fields, ...draft, ...commands }) : null
</script>
<template>
  <Dialog side :busy="discussion?.uploading" @cancel="close" @submit="save">
    <template #title>
      <Mark :type="data.type" text /><span v-if="existing && current" class="pl-card-key">{{ p.key(current) }}</span
      ><span v-else>{{ t('Nieuwe kaart') }}</span>
    </template>
    <template v-if="current" #actions>
      <button
        type="button"
        class="pl-icon"
        :title="t('Link naar kaart kopiëren')"
        :aria-label="t('Link naar kaart kopiëren')"
        @click="p.copy(p.link('kaart', current.id))"
      >
        <Link2 />
      </button>
      <Pop v-if="edit" :label="t('Acties voor deze kaart')" class="pl-alt pl-compact">
        <template #trigger>{{ t('Acties') }}<ChevronDown /></template>
        <p v-if="dirty || discussion?.dirty" class="pl-muted">{{ t('Sla eerst je wijzigingen op.') }}</p>
        <template v-else>
          <button type="button" @click="duplicate"><Copy />{{ t('Kopiëren') }}</button>
          <button type="button" @click="p.poker(current)"><GalleryHorizontalEnd />{{ t('Punten schatten') }}</button>
          <button type="button" @click="retire(false)"><Archive />{{ t('Archiveren') }}</button>
          <button type="button" class="pl-danger-text" @click="retire(true)"><Trash2 />{{ t('Verwijderen') }}</button>
        </template>
      </Pop>
    </template>
    <template #navigation v-if="current">
      <nav class="pl-card-sections" :aria-label="t('Kaartonderdelen')">
        <button type="button" @click="jump('details')"><AlignLeft />{{ t('Details') }}</button>
        <button v-if="edit || data.checks.length" type="button" @click="jump('checks')">
          <ListChecks />{{ t('Checklist') }}
        </button>
        <button type="button" @click="jump('properties')"><SlidersHorizontal />{{ t('Eigenschappen') }}</button>
        <button type="button" @click="jump('files')"><Paperclip />{{ t('Bijlagen') }}</button>
        <button type="button" @click="jump('comments')"><MessageSquare />{{ t('Reacties') }}</button>
      </nav>
    </template>
    <p v-if="existing && !current">{{ t('Deze kaart is niet meer beschikbaar.') }}</p>
    <template v-else>
      <div v-if="existing && !edit && !active(current)" class="pl-info">
        {{ current.deleted ? t('Deze kaart staat in de prullenbak.') : t('Deze kaart staat in het archief.') }}
        <button
          v-if="p.edit"
          type="button"
          class="pl-link"
          @click="p.change('card.update', { id: current.id, archived: false, deleted: false }, t('Kaart teruggezet'))"
        >
          <RotateCcw />{{ t('Terugzetten') }}
        </button>
      </div>
      <form
        ref="form"
        :onespaceCard.prop="cardCommands"
        class="pl-card-editor"
        @submit.prevent="save"
        @input="local = ''"
      >
        <textarea
          v-if="edit"
          data-pl-field="title"
          data-section="details"
          v-model="data.title"
          rows="2"
          required
          maxlength="255"
          class="pl-edit-title"
          :data-start="!existing ? '' : null"
          :aria-label="t('Kaarttitel')"
          :placeholder="t('Geef je kaart een titel')"
          @keydown.enter.exact.prevent="!$event.isComposing && save()"
        />
        <h2 v-else tabindex="-1" data-section="details" class="pl-read-title">{{ data.title }}</h2>
        <div class="pl-title-fields">
          <label
            >{{ t('Kaarttype')
            }}<select :disabled="!edit" data-pl-field="type" v-model="data.type" @change="typeChanged">
              <option
                v-for="(cfg, key) in types"
                :key="key"
                :value="key"
                :disabled="children.some((c) => !types[c.type].parents.includes(key))"
              >
                {{ cfg.label }}
              </option>
            </select></label
          >
          <label
            >{{ t('Kolom')
            }}<select :disabled="!edit" data-pl-field="list" v-model="data.list" @change="setList">
              <option v-for="l in p.lists" :key="l.id" :value="l.id">{{ l.title }}</option>
              <option v-if="!p.lists.some((l) => l.id === data.list)" :value="data.list" disabled>
                {{ p.listById(data.list)?.title || t('Onbekend') }}
              </option>
            </select></label
          >
          <label
            >{{ t('Status')
            }}<select :disabled="!edit" data-pl-field="status" v-model="data.status" @change="setStatus">
              <option v-for="(cfg, key) in states" :key="key" :value="key">{{ cfg.label }}</option>
            </select></label
          >
        </div>
        <div class="pl-schedule-fields">
          <SelectMany
            data-pl-field="assignees"
            v-model="data.assignees"
            :label="t('Toegewezen aan')"
            kind="person"
            :items="p.board.people"
            :disabled="!edit"
            :self="p.uid"
          />
          <label
            >{{ t('Startdatum')
            }}<input
              type="date"
              data-pl-field="start"
              v-model="data.start"
              :disabled="!edit"
              :max="data.due || undefined"
          /></label>
          <label
            >{{ t('Deadline')
            }}<input
              type="date"
              data-pl-field="due"
              v-model="data.due"
              :disabled="!edit"
              :min="data.start || undefined"
          /></label>
        </div>
        <div class="pl-editor-grid">
          <div class="pl-left">
            <section class="pl-section">
              <div class="pl-line">
                <h3><AlignLeft />{{ t('Beschrijving') }}</h3>
                <button v-if="edit" type="button" class="pl-link" data-pl-field="description" @click="preview">
                  <Eye v-if="editing" /><Pencil v-else />{{ editing ? t('Voorbeeld') : t('Bewerken') }}
                </button>
              </div>
              <textarea
                v-if="editing && edit"
                ref="textarea"
                data-pl-field="description"
                v-model="data.description"
                rows="4"
                maxlength="65535"
                :aria-label="t('Beschrijving')"
                :placeholder="t('Voeg details of acceptatiecriteria toe. Je kunt Markdown gebruiken.')"
              />
              <Markdown v-else-if="data.description" :text="data.description" />
              <p v-else class="pl-muted">{{ t('Geen beschrijving') }}</p>
            </section>

            <CardChecklist v-model="data.checks" v-model:step="step" :edit="edit" @add="addStep" />
            <section v-if="existing && data.type !== 'subtask' && (edit || children.length)" class="pl-section">
              <div class="pl-line">
                <h3>
                  <Network />{{ t('Onderliggende kaarten')
                  }}<span class="pl-count">{{ children.filter(isDone).length }}/{{ children.length }}</span>
                </h3>
                <button
                  v-if="edit"
                  type="button"
                  class="pl-link"
                  :disabled="data.type !== current.type"
                  data-pl-field="child"
                  @click="addChild"
                >
                  <Plus />{{ t('Toevoegen') }}
                </button>
              </div>
              <button type="button" class="pl-tree" v-for="c in children" :key="c.id" @click="openRelated(c.id)">
                <CornerDownRight /><Mark :type="c.type" /><span>{{ c.title }}</span
                ><Mark :state="c.status" />
              </button>
            </section>
          </div>

          <CardProperties
            :edit="edit"
            :current="current"
            :parents="parents"
            :links="links"
            :type="data.type"
            :status="data.status"
            v-model:priority="data.priority"
            v-model:points="data.points"
            v-model:location="location"
            v-model:labels="data.labels"
            v-model:parent="data.parent"
            v-model:depends="data.depends"
            v-model:color="data.color"
            @open="openRelated"
          />
          <div class="pl-discussion">
            <CardDiscussion v-if="current" ref="discussion" :card="current" :can-edit="edit" />
            <p v-else class="pl-muted">
              {{ t('Na het aanmaken kun je bijlagen, reacties en onderliggende kaarten toevoegen.') }}
            </p>
          </div>
        </div>
      </form>
    </template>
    <template #footer>
      <div v-if="conflicts.length" class="pl-conflict" role="alert">
        <span>{{ t('Ook gewijzigd door iemand anders\u2009—\u2009{field}', { field: fields[conflicts[0]] }) }}</span>
        <button type="button" class="pl-link" @click="acceptLatest(conflicts[0], false)">
          {{ t('Hun versie gebruiken') }}
        </button>
        <button type="button" class="pl-link" @click="acceptLatest(conflicts[0], true)">
          {{ t('Mijn versie behouden') }}
        </button>
      </div>
      <p v-if="local" role="alert" class="pl-danger-text"><CircleAlert />{{ local }}</p>
      <span class="pl-flex pl-muted" v-if="dirty">{{ t('Niet opgeslagen') }}</span>
      <button type="button" class="pl-alt" @click="close" :disabled="p.busy || discussion?.uploading">
        {{ edit ? t('Annuleren') : t('Sluiten') }}
      </button>
      <button
        type="button"
        class="pl-primary"
        v-if="edit"
        :disabled="p.busy || discussion?.uploading || !!conflicts.length"
        :title="t('Ctrl + Enter')"
        data-pl-field="save"
        aria-keyshortcuts="Control+Enter Meta+Enter"
        @click="save"
      >
        <Check />{{ existing ? t('Opslaan') : t('Kaart maken') }}
      </button>
    </template>
  </Dialog>
</template>
