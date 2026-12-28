<script setup>
import {
  CalendarClock,
  Workflow,
  ImagePlus,
  Presentation,
  ListChecks,
  PanelsTopLeft,
  ChevronDown,
  ExternalLink,
  FolderPlus,
  Plus,
} from '@lucide/vue'
import { navigate } from '../../shared/navigate.js'
import Popover from '../../shared/ActionPopover.vue'
import { kind } from '../files.js'
import FileIcon from '../FileIcon.vue'
import { home, navigation } from '../../shared/nextcloud.js'
import { t } from '../../shared/i18n.js'
const emit = defineEmits(['create'])
</script>

<template>
  <Popover class="wp-primary">
    <template #button><Plus />{{ t('Nieuw') }}<ChevronDown :size="15" /></template>
    <button @click="emit('create', 'folder', t('Nieuwe map'))"><FolderPlus />{{ t('Map') }}</button>
    <button
      v-for="creator in home.creators"
      :key="creator.extension"
      @click="emit('create', creator.extension, t('{type} maken', { type: creator.label }))"
    >
      <FileIcon :type="kind({ name: creator.extension })" />{{ creator.label }}
    </button>
    <button @click="navigate('tasks', 'nieuw')"><ListChecks />{{ t('Taak') }}</button>
    <button @click="navigate('planner', 'nieuw')"><PanelsTopLeft />{{ t('Bord') }}</button>
    <button v-if="navigation.links.calendar" @click="navigate('bookings', 'nieuw')">
      <CalendarClock />{{ t('Afspraaklink') }}
    </button>
    <template v-if="navigation.links.files">
      <button @click="navigate('diagrams', 'new')"><Workflow />{{ t('Diagram') }}</button>
      <button @click="navigate('whiteboards', 'new')"><Presentation />{{ t('Whiteboard') }}</button>
      <button @click="navigate('photoeditor')"><ImagePlus />{{ t('Foto bewerken') }}</button>
    </template>
    <a v-if="navigation.links.office" :href="navigation.links.office"><ExternalLink />{{ t('Meer in Office') }}</a>
  </Popover>
</template>
