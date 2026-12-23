<script setup>
import { CornerDownRight, TriangleAlert } from '@lucide/vue'
import { t } from '../../shared/i18n.js'
import { usePlan, priorities } from '../model.js'
import { time } from '../../shared/dates.js'
import Colors from '../components/ColorPicker.vue'
import SelectMany from '../components/SelectMany.vue'

defineProps({ edit: Boolean, current: Object, parents: Array, links: Array, type: String, status: String })
const emit = defineEmits(['open'])
const p = usePlan()
const priority = defineModel('priority', { type: String })
const points = defineModel('points', { type: [Number, String], default: null })
const location = defineModel('location', { type: String })
const labels = defineModel('labels', { type: Array })
const parent = defineModel('parent', { type: String })
const depends = defineModel('depends', { type: Array })
const color = defineModel('color', { type: String })
</script>
<template>
  <aside class="pl-right" tabindex="-1" data-section="properties" :aria-label="t('Eigenschappen')">
    <div class="pl-fields">
      <label
        >{{ t('Prioriteit')
        }}<select data-pl-field="priority" v-model="priority" :disabled="!edit">
          <option v-for="(cfg, key) in priorities" :key="key" :value="key">{{ cfg.label }}</option>
        </select></label
      >
      <label
        >{{ t('Story points')
        }}<input
          data-pl-field="points"
          v-model.number="points"
          type="number"
          step="any"
          min="0"
          max="10000"
          :disabled="!edit"
          placeholder="–"
      /></label>
    </div>
    <label
      >{{ t('Planning')
      }}<select data-pl-field="sprint" v-model="location" :disabled="!edit">
        <option value="">{{ t('Bord zonder sprint') }}</option>
        <option value="-">{{ t('Backlog') }}</option>
        <option v-for="s in p.openSprints" :key="s.id" :value="s.id">{{ s.title }}</option>
        <option
          v-if="location && location !== '-' && p.sprintById(location)?.status === 'closed'"
          :value="location"
          disabled
        >
          {{ t('{name} · afgerond', { name: p.sprintById(location)?.title }) }}
        </option>
      </select></label
    >
    <SelectMany
      data-pl-field="labels"
      v-model="labels"
      :label="t('Labels')"
      kind="label"
      :items="p.board.labels"
      :disabled="!edit"
    />
    <button type="button" v-if="edit" class="pl-link" @click="p.open('settings', { tab: 'labels' })">
      {{ t('Labels beheren') }}
    </button>
    <label v-if="type !== 'epic'"
      >{{ t('Bovenliggende kaart')
      }}<select data-pl-field="parent" v-model="parent" :disabled="!edit">
        <option value="">{{ t('Geen') }}</option>
        <option v-for="c in parents" :key="c.id" :value="c.id">{{ p.key(c) }} · {{ c.title }}</option>
        <option v-if="parent && !parents.some((c) => c.id === parent)" :value="parent" disabled>
          {{ p.cardById(parent)?.title || t('Onbekend') }}
        </option>
      </select></label
    >
    <button v-if="parent && p.cardById(parent)" type="button" class="pl-link" @click="emit('open', parent)">
      <CornerDownRight />{{ t('Open {key}', { key: p.key(p.cardById(parent)) }) }}
    </button>
    <SelectMany
      data-pl-field="depends"
      v-model="depends"
      :label="t('Afhankelijk van')"
      kind="card"
      :items="links"
      :disabled="!edit"
    />
    <div v-if="p.blocked({ depends, status })" class="pl-blockers">
      <strong><TriangleAlert :size="15" /> {{ t('Wacht op') }}</strong>
      <button
        v-for="item in p.blockers({ depends })"
        :key="item.id"
        type="button"
        class="pl-simple"
        @click="emit('open', item.id)"
      >
        {{ p.key(item) }} · {{ item.title }}
      </button>
    </div>
    <div v-if="edit" class="pl-field">
      {{ t('Kaartkleur') }}<Colors data-pl-field="color" v-model="color" optional />
    </div>
    <p v-if="current" class="pl-muted">
      {{ t('Gemaakt door {name} op {date}.', { name: p.nameOf(current.creator), date: time(current.created) })
      }}<br />{{ t('Laatst bijgewerkt op {date}.', { date: time(current.updated) }) }}
    </p>
  </aside>
</template>
