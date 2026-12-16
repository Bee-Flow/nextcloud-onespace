<script setup>
import {computed} from 'vue'
import {CalendarDays,CalendarClock} from '@lucide/vue'
import {t} from '../i18n.js'
import {usePlan,day,dueText,isDone} from './model'
const props=defineProps({card:Object})
const p=usePlan()
const late=computed(()=>!!props.card.due&&!isDone(props.card)&&props.card.due<p.today)
</script>
<template>
  <span class="pl-date" :class="{'pl-late':late,'pl-due-today':!isDone(card)&&card.due===p.today}" :title="card.due?t('Deadline {date}',{date:day(card.due,true)}):undefined">
    <template v-if="card.due">
      <CalendarClock v-if="late" role="img" :aria-label="t('Te laat')"/><CalendarDays v-else/>
      <time :datetime="card.due">{{dueText(card.due,p.today)}}</time>
    </template>
  </span>
</template>
