<script setup>
import { Download, Ellipsis, ExternalLink, FolderOpen, Info, Link2, ListPlus } from '@lucide/vue'
import { navigate } from '../shared/navigate.js'
import { editorAction, editorFor } from '../shared/editor-types.js'
import { computed } from 'vue'
import { t } from '../shared/i18n.js'
import { startFileTask } from '../shared/task-draft.js'
import WorkspaceAction from '../shared/WorkspaceAction.vue'
import Popover from '../shared/ActionPopover.vue'
import { davUrl, openFile, openFolder } from './files.js'

const props = defineProps({ file: Object, preview: Boolean })
const editor = computed(() => !props.file.folder && editorFor(props.file.name))
defineEmits(['copy'])
</script>
<template>
  <Popover
    class="wp-file-options"
    :aria-label="
      preview
        ? t('Opties voor voorbeeld van {name}', { name: file.name })
        : t('Meer opties voor {name}', { name: file.name })
    "
    :title="t('Meer opties')"
  >
    <template #button><Ellipsis /></template>
    <button v-if="editor" @click="navigate(editor, String(file.id))"><ExternalLink />{{ editorAction(editor) }}</button>
    <a :href="openFile(file.id)" target="_blank" rel="noopener"><ExternalLink />{{ t('Openen in nieuw tabblad') }}</a>
    <a :href="openFolder(file)"><FolderOpen />{{ t('Bestandslocatie openen') }}</a>
    <button @click="$emit('copy', file)"><Link2 />{{ t('Interne link kopiëren') }}</button>
    <button @click="startFileTask(file.name, file.id)"><ListPlus />{{ t('Taak maken') }}</button>
    <WorkspaceAction v-if="!file.folder" kind="file" :name="file.name" :href="openFile(file.id)" />
    <a :href="openFile(file.id) + '?openfile=false&opendetails=true'"><Info />{{ t('Details en delen') }}</a>
    <a v-if="!file.folder" :href="davUrl(file.path)" :download="file.name"><Download />{{ t('Downloaden') }}</a>
  </Popover>
</template>
