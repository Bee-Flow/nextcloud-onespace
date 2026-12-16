<script setup>
import { t, n } from '../i18n.js'
import {ref,reactive,computed,watch} from 'vue'
import {Check, Copy, Archive, Trash2, Plus, Pencil, RotateCcw, Download, FolderKanban, Tag, History, UsersRound, Columns3} from '@lucide/vue'
import {usePlan,categories,palette,time,active,diff,clone} from './model'
import {exportBoard} from './export'
import Dialog from './Dialog.vue'
import Team from './Team.vue'
import Avatar from './Avatar.vue'
import Colors from './Colors.vue'
import Mark from './Mark.vue'
const props=defineProps({params:Object})
const p=usePlan()
const tab=ref(props.params.tab||'board')
const icons={board:FolderKanban,team:UsersRound,labels:Tag,archief:Archive,trash:Trash2,events:History}
const nested=p.modals.some(d=>d.name==='card')
const initialBoard=()=>({title:p.board.title,color:p.board.color,description:p.board.description})
const initial=ref(initialBoard())
const draft=reactive(clone(initial.value))
const label=ref(null)
const changed=computed(()=>diff(initial.value,draft))
const conflict=computed(()=>Object.keys(changed.value).some(k=>initial.value[k]!==p.board[k]))
const hidden=computed(()=>{
  const match=entry=>tab.value==='trash'?entry.deleted:entry.archived&&!entry.deleted
  return [...p.board.lists.filter(match).map(list=>({...list,kind:'list'})),...p.board.cards.filter(match).map(c=>({...c,kind:'card'}))]
})
function reload(){
  label.value=null
  initial.value=initialBoard()
  Object.assign(draft,initial.value)
}
watch(()=>p.board.version,()=>{
  const latest=initialBoard()
  for(const field in draft){
    if(draft[field]===initial.value[field])initial.value[field]=draft[field]=latest[field]
  }
})
async function update(){
  if(!p.manage||!draft.title.trim()||conflict.value||!Object.keys(changed.value).length)return
  if(await p.change('board.update',changed.value,t('Bord opgeslagen')))reload()
}
function retire(key){
  const archive=key==='archived', purge=key==='purge'
  const title=archive?t('Bord archiveren?'):purge?t('Bord definitief verwijderen?'):t('Bord verwijderen?')
  const info=archive?t('Dit bord blijft zichtbaar voor de leden. Je kunt later het bord weer activeren.'):purge?t('Je verwijdert alle kaarten, reacties en bijlagen van ‘{name}’ voorgoed. Dit kan niet worden teruggedraaid.',{name:p.board.title}):t('Het bord verdwijnt voor lezers en bewerkers. Beheerders kunnen het terugzetten vanuit de prullenbak.')
  p.confirm(title,info,archive?t('Archiveren'):purge?t('Definitief verwijderen'):t('Verwijderen'),async()=>{
    if(purge)return p.change('board.purge',{},t('Bord definitief verwijderd'))
    const result=await p.change('board.update',{[key]:true},archive?t('Bord gearchiveerd'):t('Bord verwijderd'))
    if(result){p.close();p.close()}
    return false
  },!archive)
}
async function restoreBoard(){
  if(await p.change('board.update',{deleted:false,archived:false},t('Bord teruggezet')))p.close()
}
function editLabel(old){
  label.value=old?{...old}:{title:'',color:palette[p.board.labels.length%palette.length]}
}
async function saveLabel(){
  if(!p.edit||!label.value?.title.trim())return
  const data={...label.value,title:label.value.title.trim()}
  if(await p.change(data.id?'label.update':'label.create',data,t('Label opgeslagen')))label.value=null
}
function deleteLabel(l){
  p.confirm(t('Label verwijderen?'),t('Het label ‘{name}’ wordt van alle kaarten gehaald.',{name:l.title}), t('Verwijderen'),async()=>{
    const result=await p.change('label.delete',{id:l.id},t('Label verwijderd'))
    if(result&&label.value?.id===l.id)label.value=null
    if(result&&p.filters.label===l.id)p.filters.label=''
    return result
  })
}
function purge(item){
  const column=item.kind==='list'
  const count=column?p.board.cards.filter(c=>c.list===item.id).length:1
  const intro=column
    ?n('De kolom ‘{name}’ en {count} kaart erin verdwijnen, inclusief backlog, archief en prullenbak.',
      'De kolom ‘{name}’ en alle {count} kaarten erin verdwijnen, inclusief backlog, archief en prullenbak.',count,{name:item.title})
    :t('Kaart ‘{name}’ wordt definitief verwijderd.',{name:item.title})
  const description=intro+' '+t('Bijlagen, reacties en verwijzingen verdwijnen ook. Overige onderliggende kaarten blijven zelfstandig bestaan. Afgeronde sprintresultaten behouden aantallen, punten en status zonder de kaarttitel.')
  p.confirm(column?t('Kolom definitief verwijderen?'):t('Kaart definitief verwijderen?'),description,t('Definitief verwijderen'),()=>p.change(item.kind+'.purge',{id:item.id},t('Definitief verwijderd')))
}
function restore(item){
  if(item.list&&!active(p.listById(item.list))){
    p.error=t('Zet eerst de kolom ‘{name}’ terug.',{name:p.listById(item.list)?.title})
    return
  }
  p.change(item.kind+'.update',{id:item.id,archived:false,deleted:false},t('Teruggezet'))
}
function submit(){
  if(tab.value==='board')update()
  if(tab.value==='labels')saveLabel()
}
function close(){
  if((changed.value&&Object.keys(changed.value).length)||label.value?.title?.trim()){
    p.confirm(t('Wijzigingen weggooien?'),t('Niet-opgeslagen wijzigingen gaan verloren.'),t('Weggooien'),()=>{p.close();p.close();return false})
  }else p.close()
}
</script>
<template>
  <Dialog :wide="!nested" :title="nested?t('Labels beheren'):t('Bordinstellingen')" @cancel="close" @submit="submit">
    <div v-if="!nested" class="pl-switch">
      <button v-for="(v,k) in categories" :key="k" type="button" :aria-pressed="tab===k" @click="tab=k;p.error=''"><component :is="icons[k]"/>{{v}}</button>
    </div>
    <div v-if="tab==='board'" class="pl-form">
      <label>{{t('Bordnaam')}}<input v-model="draft.title" maxlength="120" :disabled="!p.manage||!active(p.board)"></label>
      <label>{{t('Beschrijving')}}<textarea v-model="draft.description" maxlength="4000" rows="3" :disabled="!p.manage||!active(p.board)" :placeholder="t('Voeg een beschrijving toe')"/></label>
      <template v-if="p.manage&&active(p.board)">
        <div class="pl-field">{{t('Kleur')}}<Colors v-model="draft.color"/></div>
        <div v-if="conflict" class="pl-alert">{{t('De bordgegevens zijn gewijzigd.')}}<button type="button" class="pl-link" @click="reload">{{t('Opnieuw laden')}}</button></div>
        <div class="pl-row"><button type="button" class="pl-primary" @click="update" :disabled="p.busy||!draft.title.trim()||conflict||!Object.keys(changed).length"><Check/>{{t('Opslaan')}}</button></div>
      </template>
      <hr>
      <h3>{{t('Kopiëren en exporteren')}}</h3>
      <div class="pl-row">
        <button type="button" class="pl-alt" @click="p.open('copy')"><Copy/>{{t('Privékopie maken')}}</button>
        <button type="button" class="pl-alt" @click="exportBoard(p,'csv')"><Download/>{{t('Kaarten als CSV')}}</button>
        <button type="button" class="pl-alt" @click="exportBoard(p,'json')"><Download/>{{t('Bord als JSON')}}</button>
      </div>
      <p class="pl-muted">{{t('CSV bevat alle actieve kaarten. JSON bevat ook sprints, archief, prullenbak en reacties. Bijlagen zelf en de pokerronde worden niet geëxporteerd.')}}</p>
      <template v-if="p.manage">
        <hr>
        <div class="pl-row">
          <button v-if="active(p.board)" class="pl-alt" type="button" @click="retire('archived')"><Archive/>{{t('Bord archiveren')}}</button>
          <button v-else class="pl-alt" type="button" @click="restoreBoard"><RotateCcw/>{{t('Bord terugzetten')}}</button>
          <button v-if="!p.board.deleted" class="pl-link pl-danger-text" type="button" @click="retire('deleted')"><Trash2/>{{t('Bord verwijderen')}}</button>
          <button v-else-if="p.owner" class="pl-link pl-danger-text" type="button" @click="retire('purge')"><Trash2/>{{t('Definitief verwijderen')}}</button>
        </div>
      </template>
    </div>
    <Team v-if="tab==='team'"/>
    <section v-if="tab==='labels'" class="pl-form">
      <div class="pl-line">
        <h3>{{t('Labels op dit bord')}}</h3>
        <button v-if="p.edit&&!label" type="button" class="pl-primary" @click="editLabel()"><Plus/>{{t('Label toevoegen')}}</button>
      </div>
      <form class="pl-inline-form" v-if="p.edit&&label" @submit.prevent="saveLabel">
        <label>{{t('Labelnaam')}}<input v-model="label.title" required maxlength="60" :placeholder="t('Naam')"></label>
        <Colors v-model="label.color"/>
        <div class="pl-row">
          <button class="pl-primary" type="submit" :disabled="p.busy||!label.title.trim()">{{label.id?t('Opslaan'):t('Toevoegen')}}</button>
          <button type="button" class="pl-link" @click="label=null">{{t('Annuleren')}}</button>
        </div>
      </form>
      <div v-for="l in p.board.labels" :key="l.id" class="pl-line">
        <span class="pl-chip" :style="{'--pl-color':l.color}">{{l.title}}</span><span class="pl-flex"></span>
        <span class="pl-muted">{{n('{count} kaart','{count} kaarten',p.cards.filter(c=>c.labels.includes(l.id)).length)}}</span>
        <template v-if="p.edit">
          <button class="pl-icon" type="button" :disabled="!!label" :aria-label="t('{name} bewerken',{name:l.title})" :title="t('Label bewerken')" @click="editLabel(l)"><Pencil/></button>
          <button class="pl-icon" type="button" :aria-label="t('{name} verwijderen',{name:l.title})" :title="t('Label verwijderen')" @click="deleteLabel(l)"><Trash2/></button>
        </template>
      </div>
      <p v-if="!p.board.labels.length" class="pl-muted">{{t('Dit bord heeft nog geen labels.')}}</p>
    </section>
    <section v-if="tab==='archief'||tab==='trash'" class="pl-form">
      <h3>{{tab==='archief'?t('Gearchiveerde kolommen en kaarten'):t('Verwijderde kolommen en kaarten')}}</h3>
      <div v-for="entry in hidden" :key="entry.kind+entry.id" class="pl-line">
        <template v-if="entry.kind==='list'"><Columns3/><strong>{{entry.title}}</strong></template>
        <template v-else><Mark :type="entry.type"/><button class="pl-link" type="button" @click="p.openCard(entry.id)">{{entry.title}}</button></template>
        <span class="pl-flex"></span>
        <button v-if="p.edit" type="button" class="pl-alt" :disabled="p.busy" @click="restore(entry)"><RotateCcw/>{{t('Terugzetten')}}</button>
        <button v-if="p.owner&&p.edit&&tab==='trash'" type="button" class="pl-icon pl-danger-text" :aria-label="t('{name} definitief verwijderen',{name:entry.title})" :disabled="p.busy" :title="t('Definitief verwijderen')" @click="purge(entry)"><Trash2/></button>
      </div>
      <p v-if="!hidden.length" class="pl-muted">{{tab==='archief'?t('Het archief is leeg.'):t('De prullenbak is leeg.')}}</p>
    </section>
    <section v-if="tab==='events'" class="pl-events">
      <div v-for="(event,i) in p.board.activity" :key="i" class="pl-comment">
        <Avatar :uid="event.user" :name="event.author"/>
        <div>
          <button v-if="event.card&&p.cardById(event.card)" type="button" class="pl-simple" @click="p.openCard(event.card)"><strong>{{event.author}}</strong> {{event.text}}</button>
          <p v-else><strong>{{event.author}}</strong> {{event.text}}</p>
          <div class="pl-muted">{{time(event.created)}}</div>
        </div>
      </div>
    </section>
    <template #footer><button type="button" class="pl-alt" @click="close" :disabled="p.busy">{{t('Gereed')}}</button></template>
  </Dialog>
</template>
