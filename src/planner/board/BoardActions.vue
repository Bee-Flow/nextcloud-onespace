<script setup>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { computed } from 'vue'
import {
  Archive,
  Columns3,
  Copy,
  Ellipsis,
  FileDown,
  History,
  Link2,
  Plus,
  Settings2,
  Star,
  Tag,
  Trash2,
  UsersRound,
} from '@lucide/vue'
import { t } from '../../shared/i18n.js'
import { usePlan } from '../model.js'
import Avatar from '../components/UserAvatar.vue'
import Pop from '../components/PlannerPopover.vue'
import BoardPicker from './BoardPicker.vue'
import SprintShortcut from './SprintShortcut.vue'

defineProps({ filterable: Boolean })
const p = usePlan()
const b = computed(() => p.board)
</script>
<template>
  <div class="pl-project">
    <slot name="navigation" />
    <BoardPicker />
    <template v-if="b">
      <button
        type="button"
        class="pl-icon pl-star pl-project-star"
        :aria-pressed="p.favorites.has(b.id)"
        :title="t('Favoriet')"
        :aria-label="t('Favoriet bord')"
        @click="p.star(b.id)"
      >
        <Star />
      </button>
      <SprintShortcut v-if="p.activeSprint" :filterable="filterable" />
      <span class="pl-flex"></span>
      <span class="pl-faces" role="group" :aria-label="t('Teamleden')">
        <span class="pl-overlap">
          <Avatar v-for="member in b.people.slice(0, 4)" :key="member.id" :uid="member.id" :name="member.name" />
          <span v-if="b.people.length > 4" class="pl-face">+{{ b.people.length - 4 }}</span>
        </span>
      </span>
      <button
        type="button"
        class="pl-alt pl-share"
        :aria-label="p.manage ? t('Delen') : t('Toegang bekijken')"
        @click="p.open('settings', { tab: 'team' })"
      >
        <UsersRound /><span>{{ p.manage ? t('Delen') : t('Toegang') }}</span>
      </button>
      <Pop class="pl-icon pl-more" :label="t('Bordmenu')" :title="t('Bordmenu')">
        <template #trigger><Ellipsis /></template>
        <button type="button" @click="p.open('settings')"><Settings2 />{{ t('Bordinstellingen') }}</button>
        <SprintShortcut v-if="p.activeSprint" :filterable="filterable" in-menu />
        <button type="button" @click="p.open('settings', { tab: 'team' })">
          <UsersRound />{{ t('Team en toegang') }}
        </button>
        <button type="button" @click="p.open('settings', { tab: 'labels' })"><Tag />{{ t('Labels') }}</button>
        <button type="button" @click="p.open('settings', { tab: 'events' })"><History />{{ t('Activiteit') }}</button>
        <button type="button" @click="p.open('settings', { tab: 'archief' })"><Archive />{{ t('Archief') }}</button>
        <button type="button" @click="p.open('settings', { tab: 'trash' })"><Trash2 />{{ t('Prullenbak') }}</button>
        <hr />
        <button type="button" @click="p.copy(p.link())"><Link2 />{{ t('Link naar bord kopiëren') }}</button>
        <button type="button" v-if="p.edit" @click="p.open('list')"><Columns3 />{{ t('Kolom toevoegen') }}</button>
        <button type="button" @click="p.open('copy')"><Copy />{{ t('Bord kopiëren') }}</button>
        <button type="button" @click="p.open('new')"><Plus />{{ t('Bord maken') }}</button>
        <button type="button" @click="p.open('import')"><FileDown />{{ t('Uit Deck importeren') }}</button>
      </Pop>
      <button
        type="button"
        v-if="p.edit"
        class="pl-primary pl-new"
        :aria-label="p.lists.length ? t('Nieuwe kaart') : t('Kolom toevoegen')"
        @click="p.addCard()"
      >
        <Plus /><span>{{ p.lists.length ? t('Nieuwe kaart') : t('Kolom toevoegen') }}</span>
      </button>
    </template>
  </div>
</template>
