<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later

import { computed } from 'vue'
import {
  ClipboardCopy,
  Clock3,
  CopyPlus,
  ExternalLink,
  Link2,
  MapPin,
  MoreHorizontal,
  Pencil,
  Trash2,
  Video,
} from '@lucide/vue'
import { t } from '../shared/i18n.js'
import { navigation } from '../shared/nextcloud.js'
import { shareUrl } from './api.js'
import { lengthText } from './dates.js'
import { asDraft } from './draft.js'
import Popover from '../shared/ActionPopover.vue'
import BookingInvitation from './BookingInvitation.vue'
import Preview from './BookingPreview.vue'
import RuleSummary from './RuleSummary.vue'

const props = defineProps({
  selected: Object,
  sources: Array,
  loading: Boolean,
  canCreate: Boolean,
  active: Boolean,
  standardText: String,
})
const emit = defineEmits(['edit', 'revoke', 'copy'])
const tab = defineModel('tab', { type: String, required: true })
const invitation = defineModel('invitation', { type: String, required: true })
const draft = computed(() => asDraft(props.selected))
const url = computed(() => shareUrl(props.selected))
const hasMail = Boolean(navigation.links.onespace_mail || navigation.links.beeflow_mail || navigation.links.mail)
</script>
<template>
  <article class="bk-card bk-detail" :aria-label="selected.name">
    <header class="bk-intro">
      <div>
        <h2>{{ selected.name }}</h2>
        <div class="bk-tags">
          <span class="bk-meta"><Clock3 />{{ lengthText(selected.length / 60) }}</span>
          <span v-if="selected.createTalkRoom" class="bk-meta"><Video />Talk</span>
          <span v-if="selected.location" class="bk-meta"><MapPin />{{ selected.location }}</span>
        </div>
      </div>
      <div class="bk-actions">
        <button class="bk-primary" :disabled="loading" @click="emit('copy', url)">
          <Link2 />{{ t('Link kopiëren') }}
        </button>
        <button :disabled="loading" @click="emit('edit', 'edit')"><Pencil />{{ t('Bewerken') }}</button>
        <Popover class="bk-icon" :aria-label="t('Meer opties')" :title="t('Meer opties')">
          <template #button><MoreHorizontal /></template>
          <button :disabled="loading || !invitation.trim()" @click="emit('copy', invitation, false)">
            <ClipboardCopy />{{ t('Uitnodiging kopiëren') }}
          </button>
          <button :disabled="!canCreate || loading" @click="emit('edit', 'copy')">
            <CopyPlus />{{ t('Link dupliceren') }}
          </button>
          <button class="bk-danger" :disabled="loading" @click="emit('revoke')">
            <Trash2 />{{ t('Link intrekken') }}
          </button>
        </Popover>
      </div>
      <p v-if="selected.description">{{ selected.description }}</p>
    </header>
    <div class="bk-tabs">
      <div class="bk-inline">
        <button :aria-pressed="tab === 'hours'" @click="tab = 'hours'">{{ t('Beschikbaarheid') }}</button>
        <button :aria-pressed="tab === 'invite'" @click="tab = 'invite'">{{ t('Uitnodiging') }}</button>
      </div>
      <a
        :href="url"
        target="_blank"
        rel="noopener noreferrer"
        :aria-label="t('Open als bezoeker')"
        :title="t('Open als bezoeker')"
      >
        <span>{{ t('Open als bezoeker') }}</span><ExternalLink />
      </a>
    </div>
    <Preview v-show="tab === 'hours'" :config="selected" :active="active && !loading && tab === 'hours'" />
    <BookingInvitation
      v-if="tab === 'invite'"
      v-model="invitation"
      :url="url"
      :standard-text="standardText"
      :loading="loading"
      :mail-available="hasMail"
      @copy="(text, openMail) => emit('copy', text, false, openMail)"
    />
    <RuleSummary :draft="draft" :calendars="sources" />
  </article>
</template>
