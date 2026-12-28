<script setup>
import { onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { CornerDownRight, ExternalLink, ListChecks, LockKeyhole, Trash2, X } from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { showEditor } from '../shared/docked-dialog.js'
import TaskFileLink from './TaskFileLink.vue'
import TaskChildren from './editor/TaskChildren.vue'
import TaskDetails from './editor/TaskDetails.vue'
import TaskSchedule from './editor/TaskSchedule.vue'
import ListFields from './editor/ListFields.vue'
import { useTaskDraft } from './editor/useTaskDraft.js'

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
const cancelButton = ref(null)
const removeButton = ref(null)
const titleId = useId()
const confirmId = useId()
const {
  actions,
  addTag,
  changed,
  color,
  confirm,
  description,
  done,
  due,
  fileUrl,
  invalidDates,
  isNew,
  label,
  labels,
  linked,
  missingList,
  priority,
  readOnly,
  selected,
  source,
  start,
  submit,
  tag,
  title,
} = useTaskDraft(props, emit, dialog)

function close() {
  if (props.busy) return
  if (confirm.value) {
    confirm.value = false
    return
  }
  if (!changed.value || window.confirm(t('Wil je sluiten zonder je wijzigingen op te slaan?'))) emit('close')
}
function outside(event) {
  if (event.target !== dialog.value) return
  const { bottom, left, right, top } = dialog.value.getBoundingClientRect()
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) close()
}
function show() {
  if (!props.active) return
  showEditor(dialog.value)
  if (confirm.value) cancelButton.value?.focus()
  else if (isNew) titleField()?.focus()
}
function titleField() {
  return dialog.value?.querySelector('[data-wt-field="title"], [data-wt-field="list-title"]')
}
onMounted(() => {
  show()
  if (props.active && props.fileId && isNew) titleField()?.select()
})
watch(
  confirm,
  (confirming) => {
    if (confirming) cancelButton.value?.focus()
    else removeButton.value?.focus()
  },
  { flush: 'post' },
)
// A hidden editor can still hold unsaved values or wait for a write.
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
    :aria-labelledby="titleId"
    :aria-describedby="confirm ? confirmId : undefined"
    @cancel.prevent="close"
    @keydown.esc.stop.prevent="close"
    @click="outside"
  >
    <form :aria-busy="busy || undefined" @submit.prevent="submit()">
      <header>
        <h2 :id="titleId">{{ confirm ? t('Taak verwijderen?') : label }}</h2>
        <button type="button" class="wt-icon" :aria-label="t('Sluiten')" :disabled="busy" @click="close"><X /></button>
      </header>
      <div v-if="confirm" class="wt-fields">
        <p :id="confirmId" class="wt-confirm">
          {{ t('Je verwijdert ‘{title}’ uit {source}.', { title: item.title, source: item.source }) }}
        </p>
      </div>
      <div v-else-if="listEditor" class="wt-fields" :inert="busy">
        <ListFields v-model:title="title" v-model:color="color" />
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
        <label>
          {{ t('Taak') }}
          <input
            v-model="title"
            data-wt-field="title"
            :readonly="readOnly"
            :placeholder="t('Wat wil je doen?')"
            maxlength="512"
            required
          />
        </label>
        <label v-if="isNew && !parent && lists.length">
          {{ t('Lijst') }}
          <select v-model="source" class="wt-list">
            <option v-for="list in lists" :key="list.key" :value="list.key">{{ list.name }}</option>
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
        <TaskSchedule
          v-model:start="start"
          v-model:due="due"
          :read-only="readOnly"
          :timed="item?.timed"
          :invalid="invalidDates"
        />
        <TaskDetails
          v-model:description="description"
          v-model:priority="priority"
          v-model:labels="labels"
          v-model:tag="tag"
          :read-only="readOnly"
          @add-tag="addTag"
        />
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
          <label class="wt-done">
            <input v-model="done" type="checkbox" :disabled="readOnly" />{{ t('Voltooid') }}
          </label>
          <a v-if="item.original" :href="item.original" target="_blank" rel="noopener">
            {{ t('Openen in de app Taken') }} <ExternalLink />
          </a>
        </template>
      </div>
      <p v-if="error || missingList" role="alert" class="wt-form-error">
        {{ error || t('De taak of lijst bestaat niet meer. Vernieuw het overzicht.') }}
      </p>
      <footer>
        <button
          v-if="item?.removable && !children.length && !readOnly && !listEditor && !confirm"
          ref="removeButton"
          type="button"
          class="wt-remove wt-icon"
          :disabled="busy"
          :aria-label="t('Taak verwijderen')"
          :title="t('Taak verwijderen')"
          @click="confirm = true"
        >
          <Trash2 />
        </button>
        <button ref="cancelButton" type="button" :disabled="busy" @click="close">
          {{ readOnly ? t('Sluiten') : t('Annuleren') }}
        </button>
        <button
          v-if="!readOnly"
          :data-wt-field="confirm || listEditor ? null : 'save'"
          type="submit"
          :class="confirm ? 'wt-danger' : 'wt-primary'"
          :disabled="busy || (!confirm && (missingList || !title.trim()))"
        >
          {{ busy ? t('Bezig…') : confirm ? t('Verwijderen') : isNew ? t('Toevoegen') : t('Opslaan') }}
        </button>
      </footer>
    </form>
  </dialog>
</template>
