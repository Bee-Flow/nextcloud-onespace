<script setup>
import { computed, ref } from 'vue'
import { Check, ChevronDown, FileDown, FolderKanban, Plus, Search, Star, X } from '@lucide/vue'
import { t, language } from '../../shared/i18n.js'
import { usePlan, active as usable, roles, percent } from '../model.js'
import Pop from '../components/PlannerPopover.vue'

const p = usePlan()
const boardSearch = ref()
const search = ref('')
const section = ref('active')
const b = computed(() => p.board)
const boardNames = { active: t('Mijn borden'), archived: t('Archief'), deleted: t('Prullenbak') }
const visibleBoards = computed(() =>
  p.summaryList.filter(
    (item) =>
      (section.value === 'active'
        ? usable(item)
        : section.value === 'deleted'
          ? item.deleted
          : item.archived && !item.deleted) &&
      item.title.toLocaleLowerCase(language).includes(search.value.trim().toLocaleLowerCase(language)),
  ),
)

function clearSearch() {
  search.value = ''
  boardSearch.value.focus()
}
function choose(id, close) {
  p.gotoBoard(id)
  close(true)
}
function openDialog(kind, close) {
  close(kind === 'youtrack')
  p.open(kind)
}
function chooseOnlyBoard(close) {
  if (search.value.trim() && visibleBoards.value.length === 1) choose(visibleBoards.value[0].id, close)
}
function selector() {
  section.value = b.value?.deleted ? 'deleted' : b.value?.archived ? 'archived' : 'active'
  search.value = ''
  p.poll(true)
}
</script>
<template>
  <h1>
    <Pop
      wide
      class="pl-title"
      align="left"
      :label="t('Bord kiezen, {name}', { name: b?.title || t('Planner') })"
      :title="t('Bord kiezen')"
      stay
      quick
      @opened="selector"
    >
      <template #trigger>
        <span class="pl-project-icon" :style="{ '--pl-color': b?.color || 'var(--wp-base)' }"><FolderKanban /></span>
        <span class="pl-truncate">{{ b?.title || t('Planner') }}</span>
        <ChevronDown />
      </template>
      <template #default="{ close }">
        <div class="pl-find">
          <Search /><input
            ref="boardSearch"
            type="search"
            v-model="search"
            :aria-label="t('Borden zoeken')"
            :placeholder="t('Borden zoeken')"
            @keydown.enter.prevent="chooseOnlyBoard(close)"
          />
          <button v-if="search" type="button" class="pl-icon" :title="t('Zoekveld wissen')" @click="clearSearch">
            <X />
          </button>
        </div>
        <div class="pl-switch pl-tiny" role="group" :aria-label="t('Bordoverzicht')">
          <button
            type="button"
            v-for="(label, id) in boardNames"
            :key="id"
            :aria-pressed="section === id"
            @click="section = id"
          >
            {{ label }}
          </button>
        </div>
        <div class="pl-board-choices">
          <div
            v-for="item in visibleBoards"
            :key="item.id"
            class="pl-board-link"
            :class="{ 'pl-current': item.id === b?.id }"
          >
            <button type="button" :aria-current="item.id === b?.id ? true : undefined" @click="choose(item.id, close)">
              <span class="pl-project-icon" :style="{ '--pl-color': item.color }"><FolderKanban /></span>
              <span class="pl-board-summary">
                <strong>{{ item.title }} <Check v-if="item.id === b?.id" aria-hidden="true" /></strong>
                <span class="pl-muted"
                  >{{ roles[item.role] }} ·
                  {{ t('{done} van {total} klaar', { done: item.done, total: item.count }) }}</span
                >
                <span v-if="item.count" class="pl-meter" aria-hidden="true"
                  ><span :style="{ width: percent(item.done, item.count) + '%' }"
                /></span>
              </span>
            </button>
            <button
              type="button"
              class="pl-icon pl-star"
              :aria-pressed="p.favorites.has(item.id)"
              :aria-label="t('Favoriet {name}', { name: item.title })"
              @click="p.star(item.id)"
            >
              <Star />
            </button>
          </div>
          <p class="pl-muted" v-if="!visibleBoards.length">
            {{ search ? t('Geen borden gevonden') : t('Geen borden') }}
          </p>
        </div>
        <hr />
        <button type="button" @click="openDialog('new', close)"><Plus />{{ t('Bord maken') }}</button>
        <button type="button" @click="openDialog('import', close)"><FileDown />{{ t('Uit Deck importeren') }}</button>
        <button type="button" @click="openDialog('youtrack', close)">
          <FileDown />{{ t('Uit YouTrack importeren') }}
        </button>
      </template>
    </Pop>
  </h1>
</template>
