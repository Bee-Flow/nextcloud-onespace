<script setup>
import {panelEntry} from '../workspace-panel'
import {navigation} from '../files'
import { t, n } from '../i18n.js'
import {ref,computed,nextTick,onMounted,onBeforeUnmount,watch} from 'vue'
import {Plus, Ellipsis, Archive, Pencil, ArrowLeft, ArrowRight, Check, Trash2, TriangleAlert, ListChecks, MessageSquare, Paperclip, Network, ChevronRight, ChevronLeft, ChevronDown, X, CircleCheckBig} from '@lucide/vue'
import {usePlan,types,doneChecks,isDone,fmtPoints} from './model'
import {vSort} from './sortable'
import {useBatches,vAutoLoad} from './batches'
import Pop from './Pop.vue'
import CardMenu from './CardMenu.vue'
import Avatar from './Avatar.vue'
import Mark from './Mark.vue'
import Deadline from './Deadline.vue'
const p=usePlan()
// Load the next cards as each column approaches its own scroll boundary.
const batch=useBatches(p,16)
const area=ref(),draft=ref(''),creating=ref(''),kind=ref('task')
const editing=ref(false)
// A direct create must never inherit hidden filters or overwrite a draft.
const connected=!!panelEntry(navigation)
const canAddByTitle=computed(()=>connected&&p.active&&p.edit&&!p.busy&&!p.current&&!p.dragging&&!p.offline&&!p.filterCount&&!editing.value&&!creating.value)
const lanes=computed(()=>{
  const map=new Map(p.lists.map(l=>[l.id,{...l,cards:[],total:0}]))
  for(const c of p.cards)if(!c.backlog&&map.has(c.list))map.get(c.list).total++
  for(const c of p.visible)if(!c.backlog&&map.has(c.list))map.get(c.list).cards.push(c)
  return [...map.values()]
})
// Only show column navigation when actual lanes extend beyond the board.
// The optional trailing add button does not count as a column.
const clipped=ref(false),first=ref(0),last=ref(0)
const position=computed(()=>lanes.value[first.value]?lanes.value[first.value].title+' ('+(first.value+1)+'/'+lanes.value.length+')':'')
let observer,origin,step=0,space=0
function scrolled(){
  if(!clipped.value||!area.value||!step)return
  const x=area.value.scrollLeft
  const end=lanes.value.length-1
  const left=Math.ceil((x-2)/step),right=Math.floor((x+space+2)/step)
  // Halfway through a swipe there may be no column fully in view.
  first.value=Math.max(0,Math.min(end,left>right?Math.round(x/step):left))
  last.value=Math.max(first.value,Math.min(end,right))
}
function measure(){
  const board=area.value
  const count=lanes.value.length
  if(!board?.clientWidth||count<2){clipped.value=false;origin=undefined;return}
  const start=board.children[0],end=board.children[count-1]
  const inset=start.offsetLeft
  const width=board.clientWidth-inset*2
  clipped.value=end.offsetLeft+end.offsetWidth-inset>width+2
  if(!clipped.value){origin=undefined;return}
  // Use the full span to avoid accumulating rounded pixel offsets on wide boards.
  step=(end.offsetLeft-inset)/(count-1)
  space=width-start.offsetWidth
  scrolled()
  // Opening a side panel may hide a result that was visible before.
  showMatch()
}
function jump(index,focus=true){
  const lane=area.value?.children[index]
  if(!lane)return
  if(focus)lane.focus({preventScroll:true})
  lane.scrollIntoView({block:'nearest',inline:'start'})
}
function showMatch(){
  if(!clipped.value||p.dragging)return
  if(p.filterCount===Number(!!p.filters.sort)){
    if(origin!==undefined)jump(origin,false)
    origin=undefined
    return
  }
  if(lanes.value.slice(first.value,last.value+1).some(lane=>lane.cards.length))return
  const match=lanes.value.findIndex(lane=>lane.cards.length)
  if(match<0)return
  // Reveal the result without taking the keyboard away from the search box.
  origin??=first.value
  jump(match,false)
}
onMounted(()=>{
  observer=new ResizeObserver(measure)
  // Showing the navigation changes the board's height, not its parent's width.
  observer.observe(area.value.parentElement)
  measure()
})
onBeforeUnmount(()=>observer?.disconnect())
watch(()=>p.lists.length,measure,{flush:'post'})
watch(p.filters,showMatch,{flush:'post'})
const drag=value=>{p.dragging=value}
function reorderList({item,to,before,newIndex}) {
  p.change('list.update',{id:item.dataset.listId,index:newIndex})
}
function move({to,item,before}) {
  const id=item.dataset.card
  const list=to.dataset.column
  if(!id||!list||id===before)return
  p.change('card.move',{id,list,before:before||to.dataset.next||''})
}
function start(id){
  if(editing.value)return
  if(!creating.value)kind.value=p.filters.type||'task'
  creating.value=id
  nextTick(()=>{
    const input=area.value?.querySelector('.pl-quick-add input')
    input?.focus({preventScroll:true})
    input?.scrollIntoView({block:'nearest',inline:'nearest'})
  })
}
function cancelQuick(){
  if(editing.value)return
  area.value?.querySelector('.pl-lane:has(.pl-quick-add) .pl-lane-add')?.focus({preventScroll:true})
  creating.value=''
  draft.value=''
}
function addByTitle(lane,title,session){
  if(!canAddByTitle.value||lane.done||!p.lists.some(list=>list.id===lane.id&&!list.done))return false
  if(typeof title!=='string'||title.length>255)return false
  return create(lane,title,session)
}
async function create(lane,approvedTitle,session){
  const quickEntry=approvedTitle===undefined
  const title=(quickEntry?draft.value:approvedTitle).trim()
  if(!title||editing.value||p.busy)return false
  editing.value=true
  const f=p.filters
  const data={title,type:quickEntry?kind.value:'task',list:lane.id}
  if(f.mine)data.assignees=[p.uid]
  else if(f.assignee&&f.assignee!=='-')data.assignees=[f.assignee]
  if(f.sprint&&f.sprint!=='-'&&p.sprintById(f.sprint)?.status!=='closed')data.sprint=f.sprint
  if(f.priority)data.priority=f.priority
  if(f.parent&&types[data.type].parents.includes('epic'))data.parent=f.parent
  if(f.label)data.labels=[f.label]
  if(f.due==='today')data.due=p.today
  const result=await p.change('card.create',data)
  editing.value=false
  if(result){
    if(!p.visible.some(c=>c.id===result.id))p.notify(t('Kaart gemaakt. Wis de filters om de kaart te zien.'))
    else if(batch.next(lane)&&!f.sort)p.notify(t('Kaart toegevoegd aan het einde van de kolom.'))
    else if(quickEntry)p.notify(t('Kaart gemaakt'))
    if(!quickEntry){
      const card=p.cardById(result.id)
      if(session?.flow&&!session.signal?.aborted&&p.active&&!p.current&&card?.title===title&&card.list===lane.id)p.openCard(card.id)
      return true
    }
    draft.value=''
    await nextTick()
    const input=area.value?.querySelector('.pl-quick-add input')
    input?.focus()
    input?.scrollIntoView({block:'nearest',inline:'nearest'})
  }
  return !!result
}
function remove(list) {
  p.confirm(t('Kolom verwijderen?'), t('De kolom ‘{name}’ en de kaarten erin gaan naar de prullenbak.',{name:list.title}), t('Verwijderen'),()=>p.change('list.update',{id:list.id,deleted:true},t('Kolom verwijderd')))
}
function reveal(card,e){
  if(e.target.closest('button,a,input,select,[popover]'))return
  if(!p.dragging)p.openCard(card.id)
}
const children=c=>p.childCards(c)
const parent=c=>p.cardById(c.parent)
</script>
<template>
  <div ref="area" class="pl-board" @scroll.passive="scrolled" role="region" :aria-label="t('Kanbanbord')" v-sort="{draggable:'.pl-lane',handle:'.pl-lane-title',direction:'horizontal',lock:!p.edit||p.busy,drag,change:reorderList}">
    <section v-for="(lane,i) in lanes" :key="lane.id" class="pl-lane" tabindex="-1" :data-list-id="lane.id" :style="{'--pl-lane-color':lane.color}" :aria-label="lane.title">
      <div class="pl-lane-head">
        <h2 class="pl-lane-title" :class="{'pl-grab':p.edit}" :title="lane.title">
          <CircleCheckBig v-if="lane.done" :size="17" class="pl-lane-done"/><span v-else class="pl-lane-dot"/>
          <span class="pl-truncate">{{ lane.title }}</span>
          <span class="pl-count" :class="{'pl-at-limit':lane.limit&&lane.total>=lane.limit}" :title="lane.limit?n('Maximaal {count} kaart','Maximaal {count} kaarten',lane.limit):''">{{ lane.cards.length }}<template v-if="lane.limit">/{{ lane.limit }}</template></span>
        </h2>
        <template v-if="p.edit">
          <button type="button" class="pl-icon pl-lane-add" :onespaceAction.prop="canAddByTitle&&!lane.done?(title,session)=>addByTitle(lane,title,session):null"
            :title="t('Kaart toevoegen aan {name}',{name:lane.title})" :aria-label="t('Kaart toevoegen aan {name}',{name:lane.title})" @click="start(lane.id)"><Plus/></button>
          <Pop class="pl-icon" :label="t('Acties voor {name}',{name:lane.title})" :title="t('Kolomacties')">
            <template #trigger><Ellipsis/></template>
            <button @click="p.open('list',{list:lane})"><Pencil/>{{t('Kolom bewerken')}}</button>
            <button @click="p.addCard({list:lane.id})"><Plus/>{{t('Nieuwe kaart')}}</button>
            <button :disabled="i===0" @click="p.change('list.update',{id:lane.id,index:i-1})"><ArrowLeft/>{{t('Naar links')}}</button>
            <button :disabled="i===lanes.length-1" @click="p.change('list.update',{id:lane.id,index:i+1})"><ArrowRight/>{{t('Naar rechts')}}</button>
            <hr>
            <button @click="p.change('list.update',{id:lane.id,archived:true},t('Kolom gearchiveerd'))"><Archive/>{{t('Archiveren')}}</button>
            <button class="pl-danger-text" @click="remove(lane)"><Trash2/>{{t('Verwijderen')}}</button>
          </Pop>
        </template>
      </div>
      <form v-if="creating===lane.id&&p.edit" class="pl-quick-add" @submit.prevent="create(lane)" @keydown.esc.stop.prevent="cancelQuick">
        <input :readonly="editing" required maxlength="255" v-model="draft" :placeholder="t('Titel van de kaart')" :aria-label="t('Titel van de kaart')">
        <div class="pl-row">
          <select v-model="kind" :disabled="editing" :aria-label="t('Kaarttype')"><option v-for="(entry,key) in types" :key="key" :value="key">{{entry.label}}</option></select>
          <button type="submit" class="pl-primary" :disabled="editing||p.busy||!draft.trim()"><Check/>{{t('Toevoegen')}}</button>
          <button type="button" class="pl-icon" :title="t('Annuleren')" :disabled="editing" @click="cancelQuick"><X/></button>
        </div>
      </form>
      <div class="pl-lane-scroll">
        <div class="pl-stack" :data-column="lane.id" :data-next="batch.next(lane)" v-sort="{group:'wp-planner-cards',draggable:'.pl-card',direction:'vertical',drag,change:move,lock:!p.edit||p.busy||!!p.filters.sort}">
          <article v-for="card in batch.items(lane)" :key="card.id" class="pl-card" :class="{'pl-complete':isDone(card),'pl-grab':p.edit&&!p.filters.sort}" :data-card="card.id" :aria-label="card.title" @click="reveal(card,$event)">
            <span v-if="card.color" class="pl-strip" :style="{background:card.color}"></span>
            <div class="pl-card-id"><Mark :type="card.type"/><span>{{ p.key(card) }}</span>
              <span v-if="parent(card)" class="pl-parent" :title="parent(card).title"><ChevronRight :size="12"/>{{ parent(card).title }}</span>
              <span class="pl-flex"></span>
              <Mark v-if="card.priority!=='normal'" :priority="card.priority"/>
              <CardMenu :card="card"/>
            </div>
            <div class="pl-card-title">
              <button type="button" class="pl-simple" @click="p.openCard(card.id)">{{card.title}}</button>
            </div>
            <div v-if="card.labels.length||p.blocked(card)||card.checks.length||card.comments.length||card.attachments.length||children(card).length" class="pl-tags">
              <span v-if="p.blocked(card)" class="pl-chip pl-blocked"><TriangleAlert :size="13"/>{{t('Geblokkeerd')}}</span>
              <span v-for="l in p.labelList(card)" :key="l.id" class="pl-chip" :style="{'--pl-color':l.color}">{{ l.title }}</span>
              <span v-if="card.checks.length||card.comments.length||card.attachments.length||children(card).length" class="pl-card-stats">
                <span v-if="card.checks.length" :title="n('{done} van {count} stap klaar','{done} van {count} stappen klaar',card.checks.length,{done:doneChecks(card)})" :class="{'pl-green':doneChecks(card)===card.checks.length}"><ListChecks/>{{doneChecks(card)}}/{{card.checks.length}}</span>
                <span v-if="children(card).length" :title="t('Onderliggende kaarten')"><Network/>{{children(card).filter(isDone).length}}/{{children(card).length}}</span>
                <span v-if="card.comments.length" :title="t('Reacties')"><MessageSquare/>{{card.comments.length}}</span>
                <span v-if="card.attachments.length" :title="t('Bijlagen')"><Paperclip/>{{card.attachments.length}}</span>
              </span>
            </div>
            <div class="pl-card-foot">
              <button class="pl-icon pl-toggle" type="button" :disabled="!p.edit||p.busy" :aria-label="isDone(card)?t('Heropenen {name}',{name:card.title}):t('Afronden {name}',{name:card.title})" :title="isDone(card)?t('Heropenen'):t('Afronden')" @click="p.toggleDone(card)"><Mark :state="card.status"/></button>
              <Deadline v-if="card.due" :card="card"/>
              <span class="pl-flex"/>
              <span v-if="card.points!=null" class="pl-points" :title="n('{count} story point','{count} story points',card.points)">{{fmtPoints(card.points)}}</span>
              <span v-if="card.assignees.length" class="pl-overlap">
                <Avatar v-for="person in card.assignees.slice(0,2)" :key="person" :uid="person"/>
                <span v-if="card.assignees.length>2" class="pl-face" :title="card.assignees.slice(2).map(p.nameOf).join(', ')">+{{card.assignees.length-2}}</span>
              </span>
            </div>
          </article>
          <div v-if="!lane.cards.length&&!p.dragging&&!p.edit" class="pl-lane-empty">{{lane.total?t('Geen kaarten binnen de filters'):t('Geen kaarten')}}</div>
        </div>
        <button type="button" class="pl-add-card" v-if="batch.next(lane)" v-auto-load="()=>batch.more(lane)" @click="batch.more(lane)">{{t('Meer kaarten ({count})',{count:batch.remaining(lane)})}}</button>
        <button v-if="creating!==lane.id&&p.edit" class="pl-add-card" type="button" @click="start(lane.id)"><Plus/>{{t('Kaart toevoegen')}}</button>
      </div>
    </section>
    <button v-if="p.edit&&!clipped" type="button" class="pl-new-lane" @click="p.open('list')"><Plus/>{{t('Kolom toevoegen')}}</button>
    <p v-else-if="!lanes.length" class="pl-muted">{{t('Dit bord heeft nog geen actieve kolommen.')}}</p>
  </div>
  <nav v-if="clipped" class="pl-lane-nav" :aria-label="t('Kolommen')">
    <button type="button" class="pl-icon" :disabled="!first" :aria-label="t('Vorige kolom')" @click="jump(first-1)"><ChevronLeft/></button>
    <Pop class="pl-lane-picker" :label="t('Ga naar kolom')+' · '+position">
      <template #trigger><span class="pl-truncate">{{position}}</span><ChevronDown/></template>
      <button v-for="(lane,i) in lanes" :key="lane.id" type="button" :aria-current="first===i?true:undefined" @click="jump(i)">
        <span class="pl-dot" :style="{background:lane.color}"/>{{lane.title}}<span class="pl-count pl-end">{{lane.cards.length}}</span>
      </button>
    </Pop>
    <button type="button" class="pl-icon" :disabled="last>=lanes.length-1" :aria-label="t('Volgende kolom')" @click="jump(Math.min(first+1,lanes.length-1))"><ChevronRight/></button>
    <button v-if="p.edit" type="button" class="pl-icon pl-new-lane" :title="t('Kolom toevoegen')" :aria-label="t('Kolom toevoegen')" @click="p.open('list')"><Plus/></button>
  </nav>
</template>
