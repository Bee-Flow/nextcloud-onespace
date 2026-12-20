<script setup>
import { t } from '../shared/i18n.js'
import { ref, computed, watch, onBeforeUnmount, onMounted } from 'vue'
import { Check, X, Trash2, ListChecks, CornerDownRight, ExternalLink, LockKeyhole } from '@lucide/vue'
import { priorities, palette } from '../planner/tasks.js'
import { dateISO, addDays } from '../shared/dates.js'
import { showEditor } from '../shared/docked-dialog.js'
import { localFileUrl } from './dav.js'
import TaskFileLink from './TaskFileLink.vue'
import TaskChildren from './TaskChildren.vue'
import { taskEdits } from './editor-actions.js'

const props = defineProps({
  active: Boolean,
  item: Object,
  prefill: String,
  fileId: String,
  lists: Array,
  sourceKey: String,
  listEditor: Boolean,
  parent: Object,
  children: Array,
  error: String,
  busy: Boolean,
  defaults: Object,
  taskAccess: Function,
  saveTask: Function,
})
const emit = defineEmits(['close', 'save', 'remove', 'open', 'addChild', 'toggle'])
const dialog = ref(null)
const titleField = ref(null)
const row = props.item
const fileUrl = localFileUrl(row, props.fileId)
const linked = ref(!!fileUrl)
const originalTitle = (props.listEditor ? row?.name : row?.title) || ''
const title = ref(originalTitle || props.prefill || '')
const description = ref(row?.description || '')
const initialDue = row ? row.due || '' : props.defaults?.due || ''
const due = ref(initialDue)
const start = ref(row?.start || '')
const priority = ref(row?.priority || props.defaults?.priority || 'normal')
const labels = ref(row?.labels || [])
const tag = ref('')
const done = ref(row?.done || false)
const initialSource = row?.sourceKey || props.sourceKey
const source = ref(initialSource)
const selected = computed(() => props.lists.find((s) => s.key === source.value))
// A draft may outlive access to its list. Never silently send it to another one.
const missingList = computed(() => !row && !props.listEditor && !!source.value && !selected.value)
const color = ref(row?.color || palette[0])
const readOnly = !!row?.readOnly && !props.listEditor
const confirm = ref(false)
const warning = ref('')
const isNew = !row
const label = computed(() => {
  if (props.listEditor) return row ? t('Lijst bewerken') : t('Nieuwe lijst')
  if (row) return t('Taakdetails')
  return props.parent ? t('Nieuwe subtaak') : t('Nieuwe taak')
})

function addTag() {
  const input = tag.value.trim()
  if (input && !labels.value.includes(input)) labels.value = [...labels.value, input]
  tag.value = ''
}

function canSubmit(request, proposal) {
  if (!props.active || props.busy || readOnly || missingList.value || !title.value.trim()) return false
  return !request || (request.signal?.aborted === false && !props.listEditor && !confirm.value && !!proposal?.canSave)
}
function submit(request) {
  const proposal = request && actions?.status()
  if (!canSubmit(request, proposal)) return false
  warning.value = ''
  if (confirm.value) {
    emit('remove')
    return
  }
  if (props.listEditor) {
    emit('save', { name: title.value.trim(), color: color.value })
    return
  }
  if (!row?.timed && start.value && due.value && start.value > due.value) {
    warning.value = t('De einddatum ligt voor de startdatum.')
    return
  }
  addTag()
  const values = {
    title: title.value.trim(),
    description: description.value,
    priority: priority.value,
    labels: labels.value,
    due: due.value,
    start: start.value,
    done: done.value,
  }
  if (fileUrl && (!row || !linked.value)) values.fileUrl = linked.value ? fileUrl : ''
  if (!row && props.parent) values.parent = props.parent.id
  if (request) {
    // Leave unrelated fields, completed state and timed deadlines untouched.
    const patch = row ? Object.fromEntries(proposal.changed.map((key) => [key, values[key]])) : values
    return props.saveTask(patch, source.value, request)
  }
  emit('save', values, selected.value?.key)
}
const changed = computed(
  () =>
    !readOnly &&
    (linked.value !== !!fileUrl ||
      title.value !== originalTitle ||
      description.value !== (row?.description || '') ||
      tag.value ||
      JSON.stringify(labels.value) !== JSON.stringify(row?.labels || []) ||
      done.value !== !!row?.done ||
      priority.value !== (row?.priority || props.defaults?.priority || 'normal') ||
      due.value !== initialDue ||
      start.value !== (row?.start || '') ||
      source.value !== initialSource ||
      color.value !== (row?.color || palette[0])),
)
const actions =
  props.taskAccess && !props.listEditor && !readOnly && !props.prefill
    ? taskEdits(
        props,
        dialog,
        { title, description, priority, start, due, labels },
        { tag, done, confirm, source, addTag, submit, linked },
      )
    : null
function close() {
  if (props.busy) return
  if (confirm.value) {
    confirm.value = false
    return
  }
  if (!changed.value || window.confirm(t('Wil je sluiten zonder je wijzigingen op te slaan?'))) emit('close')
}
function outside(e) {
  if (e.target !== dialog.value) return
  const r = e.target.getBoundingClientRect()
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close()
}
function show() {
  if (!props.active) return
  showEditor(dialog.value)
  if (isNew) titleField.value?.focus()
}
onMounted(() => {
  show()
  if (props.active && props.fileId && isNew) titleField.value?.select()
})
// Close the native modal when switching surfaces. Keep unsaved values in
// this mounted editor only, including when a write fails in the background.
watch(
  () => props.active,
  (active) => {
    if (active) return show()
    dialog.value?.close()
    if (!props.busy && !changed.value) emit('close')
  },
  { flush: 'post' },
)
onBeforeUnmount(() => dialog.value?.close())
</script>
<template>
  <dialog
    ref="dialog"
    :onespaceTask.prop="actions"
    class="wt-editor"
    aria-labelledby="wt-editor-title"
    @cancel.prevent="close"
    @keydown.esc.stop.prevent="close"
    @click="outside"
  >
    <form @submit.prevent="submit()">
      <header>
        <h2 id="wt-editor-title">{{ confirm ? t('Taak verwijderen?') : label }}</h2>
        <button type="button" class="wt-icon" :aria-label="t('Sluiten')" :disabled="busy" @click="close"><X /></button>
      </header>
      <div v-if="confirm" class="wt-fields">
        <p>{{ t('Je verwijdert ‘{title}’ uit {source}.', { title: item.title, source: item.source }) }}</p>
      </div>
      <div v-else-if="listEditor" class="wt-fields" :inert="busy">
        <label
          >{{ t('Naam van de lijst')
          }}<input
            ref="titleField"
            v-model="title"
            :placeholder="t('Bijvoorbeeld Teamoverleg')"
            maxlength="150"
            required
        /></label>
        <div class="wt-colors" role="group" :aria-label="t('Kleur van lijst')">
          <button
            type="button"
            v-for="hue in palette"
            :key="hue"
            :aria-label="t('Kleur {value}', { value: hue })"
            :aria-pressed="color === hue"
            :style="{ '--tint': hue }"
            @click="color = hue"
          >
            <Check v-if="color === hue" />
          </button>
        </div>
      </div>
      <div v-else class="wt-fields" :inert="busy">
        <div v-if="parent" class="wt-parent"><CornerDownRight />{{ parent.title }}</div>
        <p v-if="readOnly" class="wt-readonly">
          <LockKeyhole />{{
            item.recurring
              ? t('Terugkerende taak. Bewerk de reeks in Taken.')
              : item.invited
                ? t('Gedeelde opdracht met deelnemers. Bewerk deze in Taken.')
                : item.cancelled
                  ? t('Deze taak is geannuleerd.')
                  : t('Je kunt deze taak alleen bekijken.')
          }}
        </p>
        <label
          >{{ t('Taak')
          }}<input
            ref="titleField"
            data-wt-field="title"
            v-model="title"
            :readonly="readOnly"
            :placeholder="t('Wat wil je doen?')"
            maxlength="512"
            required
        /></label>
        <label v-if="isNew && !parent && lists.length"
          >{{ t('Lijst') }}
          <select class="wt-list" v-model="source">
            <option v-for="list in lists" :value="list.key" :key="list.key">{{ list.name }}</option>
          </select>
        </label>
        <p v-else class="wt-source"><ListChecks />{{ item?.source || selected?.name || t('Taken') }}</p>
        <TaskFileLink
          v-if="fileUrl"
          :href="fileUrl"
          :name="prefill"
          :read-only="readOnly"
          :attached="linked"
          @toggle="linked = !linked"
        />
        <p v-else-if="prefill" class="wt-small">{{ t('Mensen op de gekozen lijst zien de taaktitel.') }}</p>
        <div class="wt-columns">
          <label
            >{{ t('Startdatum')
            }}<input data-wt-field="start" v-model="start" type="date" :disabled="readOnly || item?.timed"
          /></label>
          <label
            >{{ t('Einddatum')
            }}<input data-wt-field="due" v-model="due" type="date" :disabled="readOnly || item?.timed"
          /></label>
        </div>
        <p v-if="item?.timed" class="wt-small">
          {{ t('Deze taak heeft een tijdstip of duur. Pas dat in Taken aan.') }}
        </p>
        <div v-else-if="!readOnly" class="wt-presets">
          <button type="button" @click="due = dateISO()">{{ t('Vandaag') }}</button>
          <button type="button" @click="due = addDays(dateISO(), 1)">{{ t('Morgen') }}</button>
          <button type="button" @click="due = addDays(dateISO(), 7)">{{ t('Over een week') }}</button>
          <button v-if="due" type="button" @click="due = ''">{{ t('Wissen') }}</button>
        </div>
        <label
          >{{ t('Prioriteit')
          }}<select data-wt-field="priority" v-model="priority" :disabled="readOnly">
            <option v-for="(opt, key) in priorities" :key="key" :value="key">{{ opt.label }}</option>
          </select></label
        >
        <label
          >{{ t('Notities')
          }}<textarea
            data-wt-field="description"
            :readonly="readOnly"
            v-model="description"
            rows="4"
            :placeholder="t('Voeg een notitie toe')"
          ></textarea>
        </label>
        <div class="wt-labels">
          <label v-if="!readOnly"
            >{{ t('Labels')
            }}<input
              data-wt-field="labels"
              v-model="tag"
              :placeholder="t('Typ een label en druk op Enter')"
              maxlength="80"
              @keydown.enter.prevent="addTag"
              @blur="addTag"
          /></label>
          <template v-for="(tagName, i) in labels" :key="i">
            <span v-if="readOnly">{{ tagName }}</span>
            <button
              type="button"
              v-else
              @click="labels = labels.filter((_, idx) => idx !== i)"
              :aria-label="t('Label verwijderen · {name}', { name: tagName })"
            >
              {{ tagName }}<X />
            </button>
          </template>
        </div>
        <template v-if="item">
          <TaskChildren
            :children="children"
            :read-only="readOnly"
            :busy="busy"
            :changed="changed"
            @toggle="emit('toggle', $event)"
            @open="emit('open', $event)"
            @add-child="emit('addChild')"
          />
          <label class="wt-done"
            ><input type="checkbox" v-model="done" :disabled="readOnly" />{{ t('Voltooid') }}</label
          >
          <a v-if="item.original" :href="item.original" target="_blank" rel="noopener"
            >{{ t('Openen in Nextcloud Taken') }} <ExternalLink
          /></a>
        </template>
      </div>
      <p v-if="warning || error || missingList" role="alert" class="wt-form-error">
        {{ warning || error || t('De taak of lijst bestaat niet meer. Vernieuw het overzicht.') }}
      </p>
      <footer>
        <button
          v-if="item?.removable && !children.length && !readOnly && !listEditor && !confirm"
          type="button"
          class="wt-remove wt-icon"
          :disabled="busy"
          :aria-label="t('Taak verwijderen')"
          :title="t('Taak verwijderen')"
          @click="confirm = true"
        >
          <Trash2 />
        </button>
        <button type="button" :disabled="busy" @click="close">{{ readOnly ? t('Sluiten') : t('Annuleren') }}</button>
        <button
          v-if="!readOnly"
          :data-wt-field="confirm || listEditor ? null : 'save'"
          type="submit"
          :class="confirm ? 'wt-danger' : 'wt-primary'"
          :disabled="busy || missingList || !title.trim()"
        >
          {{ busy ? t('Bezig…') : confirm ? t('Verwijderen') : isNew ? t('Toevoegen') : t('Opslaan') }}
        </button>
      </footer>
    </form>
  </dialog>
</template>
