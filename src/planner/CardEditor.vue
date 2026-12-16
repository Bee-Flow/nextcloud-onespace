<script setup>
import {panelEntry} from '../workspace-panel'
import {navigation} from '../files'
import {bindCard} from './cardActions'
import { t } from '../i18n.js'
import {computed,ref,reactive,nextTick,watch} from 'vue'
import {Archive, Trash2, Check, Plus, Link2, AlignLeft, Pencil, Eye, ListChecks, CornerDownRight, Network, TriangleAlert, X, GalleryHorizontalEnd, RotateCcw, CircleAlert, Copy, GripVertical, ArrowDown, ArrowUp, ChevronDown} from '@lucide/vue'
import {usePlan,types,priorities,states,clone,diff,doneChecks,isDone,active,allowedParent,time,percent} from './model'
import {vSort} from './sortable'
import Dialog from './Dialog.vue'
import Markdown from './Markdown.vue'
import Mark from './Mark.vue'
import Colors from './Colors.vue'
import Pop from './Pop.vue'
import SelectMany from './SelectMany.vue'
import CardDiscussion from './CardDiscussion.vue'

const props=defineProps({params:Object})
const p=usePlan()
const existing=Boolean(props.params.id)
const current=computed(()=>existing?p.cardById(props.params.id):undefined)
const edit=computed(()=>p.edit&&(!existing||active(current.value)&&active(p.listById(current.value.list))))
const f=p.filters
const defaults={
  title:'',description:'',type:f.type||'task',priority:f.priority||'normal',list:p.lists[0]?.id||'',
  status:'todo',points:null,backlog:p.view==='backlog',sprint:'',labels:f.label?[f.label]:[],
  assignees:f.mine?[p.uid]:f.assignee&&f.assignee!=='-'?[f.assignee]:[],depends:[],
  checks:[],parent:'',start:'',due:f.due==='today'?p.today:'',color:'',
}
if(!existing){
  if(p.openSprints.some(s=>s.id===f.sprint)){defaults.sprint=f.sprint;defaults.backlog=false}
  if(f.parent&&types[defaults.type].parents.includes('epic'))defaults.parent=f.parent
  Object.assign(defaults,props.params.data)
  if(defaults.sprint&&p.sprintById(defaults.sprint)?.status==='closed')defaults.sprint=''
  if(defaults.sprint)defaults.backlog=false
  if(p.listById(defaults.list)?.done)defaults.status='done'
  else if(defaults.list!==p.lists[0]?.id)defaults.status='busy'
}
const fields={title:t('Titel'),description:t('Beschrijving'),type:t('Type'),priority:t('Prioriteit'),list:t('Kolom'),status:t('Status'),points:t('Story points'),backlog:t('Backlog'),sprint:t('Sprint'),labels:t('Labels'),assignees:t('Toegewezen aan'),depends:t('Afhankelijkheden'),checks:t('Checklist'),parent:t('Bovenliggende kaart'),start:t('Startdatum'),due:t('Deadline'),color:t('Kleur')}
const project=card=>clone(Object.fromEntries(Object.keys(defaults).map(key=>[key,card[key]??defaults[key]])))
const original=ref(project(current.value||defaults))
const data=reactive(clone(original.value))
const editing=ref(!existing||!data.description)
const conflicts=ref([])
const step=ref('')
const form=ref(), discussion=ref(), textarea=ref(),listInput=ref(), local=ref('')
const changes=computed(()=>diff(original.value,data))
const dirty=computed(()=>Boolean(Object.keys(changes.value).length||step.value.trim()))
const options=computed(()=>p.cards.filter(c=>c.id!==props.params.id))
const parents=computed(()=>options.value.filter(c=>allowedParent(data.type,c)))
const links=computed(()=>options.value.map(c=>({id:c.id,title:c.title,key:p.key(c),type:c.type})))
const children=computed(()=>existing?p.childCards(current.value||{}):[])
const progress=computed(()=>percent(doneChecks(data),data.checks.length))
const location=computed({
  get:()=>data.backlog?'-':data.sprint||'',
  set:id=>{data.backlog=id==='-';data.sprint=data.backlog?'':id},
})
// Keep unsaved field edits while applying other people's changes to untouched fields.
watch(current,value=>{
  if(!value)return
  const latest=project(value)
  const changed=diff(original.value,latest)
  const mine=changes.value
  for(const key in changed){
    if(key in mine&&JSON.stringify(mine[key])!==JSON.stringify(changed[key]))continue
    data[key]=clone(latest[key])
    original.value[key]=latest[key]
  }
  conflicts.value=Object.keys(diff(original.value,latest))
})
function acceptLatest(key,keepMine=false) {
  const latest=project(current.value)
  if(!keepMine)data[key]=clone(latest[key])
  original.value[key]=latest[key]
  conflicts.value=conflicts.value.filter(k=>k!==key)
}
function setStatus(){
  if(data.status==='done'){
    const target=p.lists.find(l=>l.done)
    if(target&&!p.listById(data.list)?.done)data.list=target.id
    return
  }
  const open=p.lists.filter(l=>!l.done)
  if(!open.length){data.status='done';return}
  if(data.status==='todo')data.list=open[0].id
  else if(!open.slice(1).some(l=>l.id===data.list))data.list=(open[1]||open[0]).id
}
function typeChanged(){
  if(data.parent&&!parents.value.some(c=>c.id===data.parent))data.parent=''
}
function setList(){
  const list=p.listById(data.list)
  if(list?.done)data.status='done'
  else data.status=list?.id===p.lists.find(l=>!l.done)?.id?'todo':'busy'
}
function preview(){
  editing.value=!editing.value
  if(editing.value)nextTick(()=>textarea.value?.focus())
}
function addStep(){
  if(!step.value.trim())return
  data.checks.push({text:step.value.trim(),done:false})
  step.value=''
  listInput.value?.focus()
}
function orderStep({oldIndex,newIndex}){
  data.checks.splice(newIndex,0,data.checks.splice(oldIndex,1)[0])
}
function close(){
  if(!dirty.value&&!discussion.value?.dirty){p.close();return}
  p.confirm(t('Wijzigingen weggooien?'),t('Niet-opgeslagen wijzigingen op deze kaart gaan verloren.'),t('Weggooien'),()=>{
    p.close()
    p.close()
    return false
  })
}
async function save(){
  if(!edit.value||p.busy||conflicts.value.length||!form.value?.reportValidity())return
  if(discussion.value?.dirty){
    local.value=t('Plaats je reactie of rond het uploaden af voordat je de kaart sluit.')
    discussion.value.focusDraft()
    return
  }
  if(!data.title.trim()){local.value=t('Geef de kaart een titel.');return}
  if(data.start&&data.due&&data.due<data.start){local.value=t('De deadline valt voor de startdatum.');return}
  data.title=data.title.trim()
  if(data.points==='')data.points=null
  addStep()
  if(data.checks.some(c=>!c.text.trim())){local.value=t('Verwijder lege stappen uit de checklist of geef ze een naam.');return}
  if(existing&&!dirty.value){p.close();return}
  local.value=''
  const result=await p.change(existing?'card.update':'card.create',existing?{id:current.value.id,...changes.value}:clone(data),existing?t('Kaart opgeslagen'):t('Kaart gemaakt'))
  if(!result)return
  const stored=p.cardById(result.id)
  p.close()
  if(!p.visible.some(c=>c.id===result.id)&&p.filterCount)p.notify(t('Kaart opgeslagen. Wis de filters om de kaart te zien.'))
  else if(data.backlog&&p.view==='bord')p.notify(t('Kaart opgeslagen in de backlog'))
  return !!stored&&stored.title===data.title
}
function addChild(){
  p.addCard({parent:current.value.id,type:data.type==='epic'?'story':data.type==='story'?'task':'subtask',sprint:data.sprint,backlog:data.backlog,list:data.list})
}
function openRelated(id){
  if(dirty.value||discussion.value?.dirty){local.value=t('Sla je wijzigingen eerst op.');return}
  p.openCard(id)
}
async function duplicate(){
  const result=await p.change('card.copy',{id:current.value.id},t('Kaart gekopieerd'))
  if(result?.id)p.openCard(result.id)
}
function retire(remove){
  const c=current.value
  p.confirm(remove?t('Kaart verwijderen?'):t('Kaart archiveren?'),remove?t('Je kunt deze kaart terugzetten vanuit de prullenbak.'):t('Je kunt deze kaart terugzetten vanuit het archief.'),remove?t('Verwijderen'):t('Archiveren'),async()=>{
    const result=await p.change('card.update',{id:c.id,[remove?'deleted':'archived']:true},remove?t('Kaart verwijderd'):t('Kaart gearchiveerd'))
    if(result){p.close();p.close()}
    return false
  },remove)
}
const cardCommands=panelEntry(navigation)?bindCard({p,form,existing,current,data,changes,edit,discussion,step,conflicts,editing,
  local,fields,parents,children,links,location,setStatus,setList,save,addChild}):null
</script>
<template>
  <Dialog side :busy="discussion?.uploading" @cancel="close" @submit="save">
    <template #title>
      <Mark :type="data.type" text/><span v-if="existing&&current" class="pl-card-key">{{p.key(current)}}</span><span v-else>{{t('Nieuwe kaart')}}</span>
    </template>
    <template v-if="current" #actions>
      <button type="button" class="pl-icon" :title="t('Link naar kaart kopiëren')" :aria-label="t('Link naar kaart kopiëren')" @click="p.copy(p.link('kaart',current.id))"><Link2/></button>
      <Pop v-if="edit" :label="t('Acties voor deze kaart')" class="pl-alt pl-compact">
        <template #trigger>{{t('Acties')}}<ChevronDown/></template>
        <p v-if="dirty||discussion?.dirty" class="pl-muted">{{t('Sla eerst je wijzigingen op.')}}</p>
        <template v-else>
          <button type="button" @click="duplicate"><Copy/>{{t('Kopiëren')}}</button>
          <button type="button" @click="p.poker(current)"><GalleryHorizontalEnd/>{{t('Punten schatten')}}</button>
          <button type="button" @click="retire(false)"><Archive/>{{t('Archiveren')}}</button>
          <button type="button" class="pl-danger-text" @click="retire(true)"><Trash2/>{{t('Verwijderen')}}</button>
        </template>
      </Pop>
    </template>
    <p v-if="existing&&!current">{{t('Deze kaart is niet meer beschikbaar.')}}</p>
    <template v-else>
      <div v-if="existing&&!edit&&!active(current)" class="pl-info">
        {{current.deleted?t('Deze kaart staat in de prullenbak.'):t('Deze kaart staat in het archief.')}}
        <button v-if="p.edit" type="button" class="pl-link" @click="p.change('card.update',{id:current.id,archived:false,deleted:false},t('Kaart teruggezet'))"><RotateCcw/>{{t('Terugzetten')}}</button>
      </div>
      <form ref="form" :onespaceCard.prop="cardCommands" class="pl-card-editor" @submit.prevent="save" @input="local=''">
        <textarea v-if="edit" data-pl-field="title" v-model="data.title" rows="2" required maxlength="255" class="pl-edit-title" :data-start="!existing?'':null" :aria-label="t('Kaarttitel')" :placeholder="t('Geef je kaart een titel')" @keydown.enter.exact.prevent="!$event.isComposing&&save()"/>
        <h2 v-else class="pl-read-title">{{data.title}}</h2>
        <div class="pl-title-fields">
          <label>{{t('Kaarttype')}}<select :disabled="!edit" data-pl-field="type" v-model="data.type" @change="typeChanged">
            <option v-for="(cfg,key) in types" :key="key" :value="key" :disabled="children.some(c=>!types[c.type].parents.includes(key))">{{cfg.label}}</option>
          </select></label>
          <label>{{t('Kolom')}}<select :disabled="!edit" data-pl-field="list" v-model="data.list" @change="setList">
            <option v-for="l in p.lists" :key="l.id" :value="l.id">{{l.title}}</option>
            <option v-if="!p.lists.some(l=>l.id===data.list)" :value="data.list" disabled>{{p.listById(data.list)?.title||t('Onbekend')}}</option>
          </select></label>
          <label>{{t('Status')}}<select :disabled="!edit" data-pl-field="status" v-model="data.status" @change="setStatus">
            <option v-for="(cfg,key) in states" :key="key" :value="key">{{cfg.label}}</option>
          </select></label>
        </div>
        <div class="pl-schedule-fields">
          <SelectMany data-pl-field="assignees" v-model="data.assignees" :label="t('Toegewezen aan')" kind="person" :items="p.board.people" :disabled="!edit" :self="p.uid"/>
          <label>{{t('Startdatum')}}<input type="date" data-pl-field="start" v-model="data.start" :disabled="!edit" :max="data.due||undefined"></label>
          <label>{{t('Deadline')}}<input type="date" data-pl-field="due" v-model="data.due" :disabled="!edit" :min="data.start||undefined"></label>
        </div>
        <div class="pl-editor-grid">
          <div class="pl-left">
            <section class="pl-section">
              <div class="pl-line">
                <h3><AlignLeft/>{{t('Beschrijving')}}</h3>
                <button v-if="edit" type="button" class="pl-link" data-pl-field="description" @click="preview"><Eye v-if="editing"/><Pencil v-else/>{{editing?t('Voorbeeld'):t('Bewerken')}}</button>
              </div>
              <textarea v-if="editing&&edit" ref="textarea" data-pl-field="description" v-model="data.description" rows="4" maxlength="65535" :aria-label="t('Beschrijving')" :placeholder="t('Voeg details of acceptatiecriteria toe. Je kunt Markdown gebruiken.')"/>
              <Markdown v-else-if="data.description" :text="data.description"/>
              <p v-else class="pl-muted">{{t('Geen beschrijving')}}</p>
            </section>
            <section v-if="edit||data.checks.length" class="pl-section">
              <h3><ListChecks/>{{t('Checklist')}}<span v-if="data.checks.length" class="pl-count">{{doneChecks(data)}}/{{data.checks.length}}</span></h3>
              <div class="pl-meter" v-if="data.checks.length"><span :style="{width:progress+'%'}"></span></div>
              <div class="pl-steps" v-sort="{handle:'.pl-step-handle',draggable:'.pl-step',lock:!edit,change:orderStep}">
                <div v-for="(item,i) in data.checks" :key="item.id||i" class="pl-step" :class="{'pl-step-done':item.done}">
                  <GripVertical v-if="edit" class="pl-grab pl-step-handle" :size="15" aria-hidden="true"/>
                  <input type="checkbox" v-model="item.done" :disabled="!edit" :aria-label="t('Stap {step} klaar',{step:i+1})">
                  <input v-if="edit" :aria-label="t('Stap {step}',{step:i+1})" type="text" v-model="item.text" maxlength="500" required @keydown.enter.exact.prevent="listInput.focus()">
                  <span v-else>{{item.text}}</span>
                  <template v-if="edit">
                    <button class="pl-icon pl-order" v-if="i>0" type="button" :title="t('Stap omhoog')" @click="orderStep({oldIndex:i,newIndex:i-1})"><ArrowUp/></button>
                    <button class="pl-icon pl-order" v-if="i<data.checks.length-1" type="button" :title="t('Stap omlaag')" @click="orderStep({oldIndex:i,newIndex:i+1})"><ArrowDown/></button>
                    <button class="pl-icon" type="button" :aria-label="t('Stap {step} verwijderen',{step:i+1})" @click="data.checks.splice(i,1)"><X/></button>
                  </template>
                </div>
              </div>
              <div v-if="edit" class="pl-line">
                <input data-pl-field="checks" ref="listInput" type="text" v-model="step" maxlength="500" :aria-label="t('Nieuwe stap')" :placeholder="t('Voeg een stap toe')" @keydown.enter.exact.prevent="addStep">
                <button type="button" class="pl-alt" :disabled="!step.trim()" :aria-label="t('Stap toevoegen')" @click="addStep"><Plus/></button>
              </div>
            </section>
            <section v-if="existing&&data.type!=='subtask'&&(edit||children.length)" class="pl-section">
              <div class="pl-line">
                <h3><Network/>{{t('Onderliggende kaarten')}}<span class="pl-count">{{children.filter(isDone).length}}/{{children.length}}</span></h3>
                <button v-if="edit" type="button" class="pl-link" :disabled="data.type!==current.type" data-pl-field="child" @click="addChild"><Plus/>{{t('Toevoegen')}}</button>
              </div>
              <button type="button" class="pl-tree" v-for="c in children" :key="c.id" @click="openRelated(c.id)"><CornerDownRight/><Mark :type="c.type"/><span>{{c.title}}</span><Mark :state="c.status"/></button>
            </section>
          </div>
          <aside class="pl-right">
            <div class="pl-fields">
              <label>{{t('Prioriteit')}}<select data-pl-field="priority" v-model="data.priority" :disabled="!edit"><option v-for="(cfg,key) in priorities" :key="key" :value="key">{{cfg.label}}</option></select></label>
              <label>{{t('Story points')}}<input data-pl-field="points" v-model.number="data.points" type="number" step="any" min="0" max="10000" :disabled="!edit" placeholder="–"></label>
            </div>
            <label>{{t('Planning')}}<select data-pl-field="sprint" v-model="location" :disabled="!edit">
              <option value="">{{t('Bord zonder sprint')}}</option><option value="-">{{t('Backlog')}}</option>
              <option v-for="s in p.openSprints" :key="s.id" :value="s.id">{{s.title}}</option>
              <option v-if="data.sprint&&p.sprintById(data.sprint)?.status==='closed'" :value="data.sprint" disabled>{{t('{name} · afgerond',{name:p.sprintById(data.sprint)?.title})}}</option>
            </select></label>
            <SelectMany data-pl-field="labels" v-model="data.labels" :label="t('Labels')" kind="label" :items="p.board.labels" :disabled="!edit"/>
            <button type="button" v-if="edit" class="pl-link" @click="p.open('settings',{tab:'labels'})">{{t('Labels beheren')}}</button>
            <label v-if="data.type!=='epic'">{{t('Bovenliggende kaart')}}<select data-pl-field="parent" v-model="data.parent" :disabled="!edit">
              <option value="">{{t('Geen')}}</option>
              <option v-for="c in parents" :key="c.id" :value="c.id">{{p.key(c)}} · {{c.title}}</option>
              <option v-if="data.parent&&!parents.some(c=>c.id===data.parent)" :value="data.parent" disabled>{{p.cardById(data.parent)?.title||t('Onbekend')}}</option>
            </select></label>
            <button v-if="data.parent&&p.cardById(data.parent)" type="button" class="pl-link" @click="openRelated(data.parent)"><CornerDownRight/>{{t('Open {key}',{key:p.key(p.cardById(data.parent))})}}</button>
            <SelectMany data-pl-field="depends" v-model="data.depends" :label="t('Afhankelijk van')" kind="card" :items="links" :disabled="!edit"/>
            <div v-if="p.blocked(data)" class="pl-warning"><TriangleAlert/>{{t('Een gekoppelde kaart staat nog open.')}}</div>
            <div v-if="edit" class="pl-field">{{t('Kaartkleur')}}<Colors data-pl-field="color" v-model="data.color" optional/></div>
            <p v-if="current" class="pl-muted">{{t('Gemaakt door {name} op {date}.',{name:p.nameOf(current.creator),date:time(current.created)})}}<br>{{t('Laatst bijgewerkt op {date}.',{date:time(current.updated)})}}</p>
          </aside>
          <div class="pl-discussion">
            <CardDiscussion v-if="current" ref="discussion" :card="current" :can-edit="edit"/>
            <p v-else class="pl-muted">{{t('Na het aanmaken kun je bijlagen, reacties en onderliggende kaarten toevoegen.')}}</p>
          </div>
        </div>
      </form>
    </template>
    <template #footer>
      <div v-if="conflicts.length" class="pl-conflict" role="alert">
        <span>{{t('Ook gewijzigd door iemand anders — {field}',{field:fields[conflicts[0]]})}}</span>
        <button type="button" class="pl-link" @click="acceptLatest(conflicts[0],false)">{{t('Hun versie gebruiken')}}</button>
        <button type="button" class="pl-link" @click="acceptLatest(conflicts[0],true)">{{t('Mijn versie behouden')}}</button>
      </div>
      <p v-if="local" role="alert" class="pl-danger-text"><CircleAlert/>{{local}}</p>
      <span class="pl-flex pl-muted" v-if="dirty">{{t('Niet opgeslagen')}}</span>
      <button type="button" class="pl-alt" @click="close" :disabled="p.busy||discussion?.uploading">{{edit?t('Annuleren'):t('Sluiten')}}</button>
      <button type="button" class="pl-primary" v-if="edit" :disabled="p.busy||discussion?.uploading||!!conflicts.length" :title="t('Ctrl + Enter')" data-pl-field="save" aria-keyshortcuts="Control+Enter Meta+Enter" @click="save"><Check/>{{existing?t('Opslaan'):t('Kaart maken')}}</button>
    </template>
  </Dialog>
</template>
