<script setup>
import {panelEntry} from '../workspace-panel'
import {navigation} from '../files'
import WorkspaceAction from '../WorkspaceAction.vue'
import { t, locale } from '../i18n.js'
import { ref, shallowRef, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { ListChecks, CircleCheckBig, Star, CalendarDays, Sun, Columns3, Check, Plus, ChevronDown, PanelLeft, CalendarClock,
  Search, RefreshCw, LockKeyhole, X, ListFilter, CornerDownRight, Repeat, FileText, PencilLine, BadgeCheck, List, ArrowUpRight, CircleAlert } from '@lucide/vue'
import { navigate } from '../navigate'
import { types, day, dateISO, addDays, dueText, noon } from '../planner/model'
import { useTasks, failure } from './useTasks'
import Editor from './Editor.vue'

const props=defineProps({active:Boolean,path:String,draft:Object})
const {tasks,sources,writable,projects,loading,refreshing,busy,errors,refresh,pause,planner,save,saveList,erase,markers}=useTasks()
const today=ref(dateISO())
const screen=ref('all')
const groupBy=ref('due')
const query=ref('')
const showDone=ref(false)
const mobileMenu=ref(false)
const menuButton=ref(null)
const sidebar=ref(null)
const unavailable=computed(()=>!!errors.dav&&!writable.value.length)
const listArea=ref(null)
const newTitle=ref('')
const editor=shallowRef(null)
const notice=ref('')
const problematic=ref(false)
const saving=ref(false)
const issue=ref('')
const undo=shallowRef(null)
const collapsed=ref(new Set())
const search=ref(null)
const quick=ref(null)
const ids=new Intl.Collator(locale,{numeric:true,sensitivity:'base'})
const firstLetterUpper=text=>text[0].toLocaleUpperCase(locale)+text.slice(1)
const fullDate=computed(()=>firstLetterUpper(noon(today.value).toLocaleDateString(locale,{weekday:'long',day:'numeric',month:'long'})))
const important=item=>['high','urgent'].includes(item.priority)
const late=item=>Boolean(!item.done&&item.due&&item.due<today.value)
const filters=[
  {id:'all',name:t('Mijn taken'),icon:ListChecks,accent:'#1465c7',test:()=>true},
  {id:'today',name:t('Vandaag'),icon:Sun,accent:'#bb6304',test:task=>task.due===today.value||(!task.due&&task.start===today.value)},
  {id:'important',name:t('Belangrijk'),icon:Star,accent:'#ba3c59',test:important},
  {id:'planned',name:t('Gepland'),icon:CalendarDays,accent:'#007e77',test:task=>task.start||task.due},
  {id:'assigned',name:t('Toegewezen aan mij'),icon:Columns3,accent:'#7554c2',test:task=>!!task.boardId},
  {id:'done',name:t('Voltooid'),icon:CircleCheckBig,accent:'#19825f',test:task=>task.done},
]
const live=task=>!task.deck
const personal=computed(()=>sources.value.filter(s=>!s.deck))
const oldBoards=computed(()=>sources.value.filter(s=>s.deck))
const sections=computed(()=>[...filters.map(view=>({...view,test:task=>live(task)&&view.test(task)})),...sources.value.map(s=>({id:s.key,name:s.name,icon:List,accent:s.color,source:s,test:task=>task.sourceKey===s.key})),
  ...projects.value.map(s=>({id:s.key,name:s.name,icon:Columns3,accent:'#7450c4',source:s,test:task=>task.sourceKey===s.key}))])
const current=computed(()=>sections.value.find(s=>s.id===screen.value)||sections.value[0])
const list=computed(()=>current.value.source)
const counts=computed(()=>Object.fromEntries(sections.value.map(s=>[s.id,tasks.value.filter(item=>(item.done===(s.id==='done'))&&s.test(item)).length])))
const selected=computed(()=>tasks.value.filter(current.value.test))
const totalDone=computed(()=>selected.value.filter(task=>task.done).length)
const sourceMap=computed(()=>new Map(sources.value.map(s=>[s.key,s])))
const family=computed(()=>{
  const parents=new Map(),children=new Map()
  for(const item of tasks.value) {
    if(item.boardId)continue
    parents.set(item.sourceKey+'|'+item.id,item)
    if(item.parent) {
      const key=item.sourceKey+'|'+item.parent
      if(!children.has(key))children.set(key,[])
      children.get(key).push(item)
    }
  }
  return {parents,children}
})
const parentOf=task=>task?.parent?family.value.parents.get(task.sourceKey+'|'+task.parent):null
const childrenOf=task=>task?family.value.children.get(task.sourceKey+'|'+task.id)||[]:[]
// Task objects are replaced on every data change. Keep an immutable list of
// pending edits as the other input to the memoized list groups.
const pendingRows=computed(()=>Array.from(busy,key=>markers.get(key)))
const filtered=computed(()=>{
  const term=query.value.trim().toLocaleLowerCase(locale)
  return selected.value.filter(item=>(!item.done||showDone.value||screen.value==='done')&&
    (!term||[item.title,item.source,item.description,...item.labels].some(text=>text?.toLocaleLowerCase(locale).includes(term))))
})
const defaults=computed(()=>({due:screen.value==='today'||screen.value==='planned'?today.value:'',priority:screen.value==='important'?'high':'normal'}))
const assignedSource=computed(()=>(list.value?.add?list.value:writable.value[0])?.key||'')
// Bind only a known writable list. Views that add a deadline or priority
// implicitly, and an existing quick-entry draft, require the normal editor.
const connected=!!panelEntry(navigation)
const canAddByTitle=computed(()=>connected&&props.active&&!loading.value&&!refreshing.value&&!editor.value&&!saving.value
  &&!errors.dav&&!busy.has('new')&&!newTitle.value&&!query.value&&!props.draft?.title&&!!assignedSource.value
  &&!sourceMap.value.get(assignedSource.value)?.deck&&!sourceMap.value.get(assignedSource.value)?.readOnly
  &&(screen.value==='all'||list.value?.add))
const compare=(a,b)=>ids.compare(a.due||'9999',b.due||'9999')||Number(important(b))-Number(important(a))||ids.compare(a.title,b.title)
const groups=computed(()=>{
  const dates=[t('Te laat'),t('Vandaag'),t('Morgen'),t('Komende 7 dagen'),t('Later'),t('Geen einddatum')]
  const tomorrow=addDays(today.value,1), nextWeek=addDays(today.value,7)
  const result=new Map()
  for(const task of filtered.value) {
    let name=t('Taken'),order=0
    if(task.done) {name=t('Voltooid');order=100}
    else if(groupBy.value==='due') {
      order=!task.due?5:late(task)?0:task.due===today.value?1:task.due===tomorrow?2:task.due<=nextWeek?3:4
      name=dates[order]
    } else if(groupBy.value==='source')name=task.source
    else if(groupBy.value==='priority'){
      order=['urgent','high','normal','low'].indexOf(task.priority)
      name=[t('Urgent'),t('Hoog'),t('Normaal'),t('Laag')][order]||t('Normaal')
    }
    const key=[name,order,groupBy.value==='source'&&!task.done?task.sourceKey:''].join('|')
    if(!result.has(key))result.set(key,{name,key,order,items:[]})
    result.get(key).items.push(task)
  }
  return [...result.values()].sort((a,b)=>a.order-b.order||ids.compare(a.name,b.name))
    .map(g=>({...g,items:g.items.sort(groupBy.value==='alpha'?(a,b)=>ids.compare(a.title,b.title):compare)}))
})
let timeout,clock,refreshAt=0,editorVersion=0
function tell(text,error=false,restore=null) {
  notice.value=text
  problematic.value=error
  undo.value=restore
  clearTimeout(timeout)
  timeout=setTimeout(()=>{notice.value='';undo.value=null},error?9000:5200)
}
function select(key) {
  screen.value=key
  mobileMenu.value=false
  query.value=''
  collapsed.value.clear()
  showDone.value=false
  if(listArea.value)listArea.value.scrollTop=0
}
watch(mobileMenu,(open,previous,onCleanup)=>{
  if(!props.active||!menuButton.value?.offsetWidth){
    if(open)mobileMenu.value=false
    return
  }
  if(!open){menuButton.value.focus();return}

  // Dock changes can reveal and hide the toggle between paints. A ResizeObserver
  // would see zero width twice and leave the desktop task list inert.
  const closeIfWide=()=>{
    if(!menuButton.value?.offsetWidth)mobileMenu.value=false
  }
  const dock=new MutationObserver(closeIfWide)
  dock.observe(document.body,{attributes:true,attributeFilter:['class']})
  window.addEventListener('resize',closeIfWide)
  onCleanup(()=>{
    dock.disconnect()
    window.removeEventListener('resize',closeIfWide)
  })
  const target=sidebar.value?.querySelector('button[aria-current]')||sidebar.value?.querySelector('button')
  target?.focus()
},{flush:'post'})
function edit(item=null,asList=false,parent=null) {
  if(item?.boardId){navigate('planner',item.path);return}
  issue.value=''
  const nonce=++editorVersion
  editor.value={item,listEditor:asList,parent:parent||parentOf(item),nonce,prefill:!item&&!parent&&!asList?props.draft?.title:'',
    access:connected?key=>editor.value?.nonce===nonce&&taskAccess(key):null}
}
function close() {issue.value=''; editor.value=null}
watch([refreshing,saving],()=>{
  const state=editor.value
  if(!state||refreshing.value||saving.value)return
  const sourceKey=state.listEditor?state.item?.key:(state.item||state.parent)?.sourceKey
  if(sourceKey&&!sourceMap.value.has(sourceKey)){
    // Drop formerly readable contents when revalidation removed the source.
    close()
    tell(t('De taak of lijst bestaat niet meer. Vernieuw het overzicht.'),true)
  }
})
function explain(e) {
  if(editor.value)issue.value=failure(e)
  else tell(failure(e),true)
}
function revealNew(result) {
  if(result && !filtered.value.some(task=>task.key===result.key))select(result.sourceKey)
  collapsed.value.clear()
}
// Recheck the mounted row and the list's current permissions at execution.
// In particular, never create a calendar implicitly from an approved action.
function taskAccess(sourceKey) {
  const state=editor.value
  if(!connected||!props.active||!state||state.listEditor||state.prefill||saving.value||loading.value||
    refreshing.value||errors.dav||issue.value||busy.has('new'))return
  const row=state.item||state.parent
  if(row&&(row.boardId||row.deck||row.readOnly||row.locked||!row.etag||row.sourceKey!==sourceKey||
    busy.has(row.key)||!tasks.value.includes(row)))return
  const target=sourceMap.value.get(sourceKey)
  if(!target||target.deck||target.readOnly||!state.item&&!target.add)return
  return {canAddChild:!!state.item&&target.add}
}
async function followTask(result,patch,key,request) {
  if(request.signal?.aborted||!props.active||errors.dav||!result||!result.etag||result.readOnly||
    result.sourceKey!==key||!tasks.value.includes(result)||Object.keys(patch).some(field=>
      JSON.stringify(patch[field])!==JSON.stringify(result[field])))return false
  if(request.flow===true){
    edit(result)
    await nextTick()
  }
  return !request.signal?.aborted
}
async function submit(patch,key,request) {
  const current=editor.value
  if(!current||saving.value||request&&(request.signal?.aborted!==false||!taskAccess(key)))return false
  const {item,listEditor}=current
  saving.value=true
  issue.value=''
  try {
    let result
    if(listEditor) {
      const id=await saveList(item,patch.name,patch.color)
      select(id)
    } else {
      result=await save(item,patch,key)
      if(editor.value!==current)return false
      if(!props.active){close();return false}
      if(!item)revealNew(result)
    }
    close()
    tell(listEditor ? (item ? t('Lijst opgeslagen') : t('Lijst toegevoegd')) : (item ? t('Taak opgeslagen') : t('Taak toegevoegd')))
    return request?followTask(result,patch,key,request):true
  } catch(e){if(editor.value===current)explain(e);return false}
  finally {saving.value=false}
}
async function remove() {
  saving.value=true
  try {
    await erase(editor.value.item)
    close()
    tell(t('Taak verwijderd'))
  }catch(e){explain(e)}
  finally {saving.value=false}
}
async function change(item,patch) {
  if(item.readOnly||busy.has(item.key))return false
  undo.value=null
  try {
    const next=await save(item,patch)
    if('done' in patch)tell(patch.done?t('Taak voltooid'):t('Taak heropend'),false,!item.boardId&&next?{key:item.key,done:item.done,etag:next.etag}:null)
    else tell(important(patch)?t('Gemarkeerd als belangrijk'):t('Markering verwijderd'))
    return true
  }catch(e){explain(e);return false}
}
function complete(item) {
  if(!connected||!props.active||editor.value||saving.value||loading.value||refreshing.value||item.done||!tasks.value.includes(item))return false
  return change(item,{done:true})
}
function reverse() {
  const row=tasks.value.find(task=>task.key===undo.value.key)
  if(row?.etag===undo.value.etag)change(row,{done:undo.value.done})
  else tell(t('De taak is intussen gewijzigd.'),true)
}
function addByTitle(title,request={}) {
  if(!canAddByTitle.value||typeof title!=='string'||title.length>512||request.signal?.aborted)return false
  return add(title,request)
}
async function add(approvedTitle,request={}) {
  const quickEntry=approvedTitle===undefined
  const title=(quickEntry?newTitle.value:approvedTitle).trim()
  if(!title||busy.has('new')||loading.value)return false
  try {
    const key=assignedSource.value,version=editorVersion,view=screen.value,patch={title,...defaults.value}
    const result=await save(null,patch,key)
    if(quickEntry){
      if(newTitle.value.trim()===title)newTitle.value=''
    }
    else if(!canAddByTitle.value||request.signal?.aborted||version!==editorVersion||assignedSource.value!==key||screen.value!==view)return false
    revealNew(result)
    tell(t('Taak toegevoegd'))
    if(quickEntry)nextTick(()=>quick.value?.focus())
    return quickEntry?true:followTask(result,patch,key,request)
  }catch(e){explain(e);return false}
}
function runAction() {
  if(!props.active||props.path!=='nieuw'||loading.value||unavailable.value)return
  if(!saving.value&&(!editor.value||window.confirm(t('Wil je sluiten zonder je wijzigingen op te slaan?'))))edit()
  navigate('tasks','',true)
}
function reload(resume=false) {
  refreshAt=Date.now()
  today.value=dateISO()
  return refresh(resume)
}
function visible() {
  if(!props.active||document.hidden||editor.value||busy.size||refreshing.value)return
  today.value=dateISO()
  if(Date.now()-refreshAt>60000)reload()
}
function boardUpdate(event) {
  if(props.active&&event.detail==='planner')planner()
}
function shortcut(e) {
  if(!props.active||editor.value||e.defaultPrevented)return
  if(mobileMenu.value){
    if(e.key==='Escape')mobileMenu.value=false
    return
  }
  if(e.key==='/'&&!e.target.closest('input,textarea,select,[contenteditable=true]')){e.preventDefault();search.value?.focus()}
}
onMounted(()=>{
  reload()
  clock=setInterval(visible,30000)
  window.addEventListener('focus',visible)
  window.addEventListener('wp:tasks-changed',boardUpdate)
  document.addEventListener('visibilitychange',visible)
  window.addEventListener('keydown',shortcut)
})
watch(()=>props.active,active=>{
  if(active) {
    if(!refreshing.value)reload(true)
  } else {
    if(!saving.value)pause()
    mobileMenu.value=false
  }
})
watch([()=>props.path,()=>props.active,loading],runAction)
onBeforeUnmount(()=>{
  pause()
  clearInterval(clock);clearTimeout(timeout)
  window.removeEventListener('focus',visible)
  window.removeEventListener('wp:tasks-changed',boardUpdate)
  document.removeEventListener('visibilitychange',visible)
  window.removeEventListener('keydown',shortcut)
})
</script>
<template>
  <main id="wp-tasks" tabindex="-1" :aria-label="t('Mijn taken')" :class="{'wt-menu-open':mobileMenu}">
    <button v-if="mobileMenu" type="button" class="wt-shade" tabindex="-1" :aria-label="t('Menu sluiten')" @click="mobileMenu=false"></button>
    <aside ref="sidebar" id="wt-sidebar" class="wt-sidebar" :aria-label="t('Taakweergaven')">
      <div class="wt-side-heading"><strong>{{ t('Taken') }}</strong><button class="wt-icon wt-mobile" :aria-label="t('Lijsten sluiten')" @click="mobileMenu=false"><X/></button></div>
      <nav :aria-label="t('Filter taken')">
        <button v-for="view in filters" :key="view.id" :aria-current="screen===view.id?'page':null" @click="select(view.id)">
          <component :is="view.icon" :style="{'--tint':view.accent}"/><span>{{ view.name }}</span><small>{{ counts[view.id]||'' }}</small>
        </button>
      </nav>
      <div class="wt-side-line"></div>
      <div class="wt-side-sub">
        <h3>{{ t('Mijn lijsten') }}</h3>
        <button class="wt-icon" :aria-label="t('Nieuwe lijst')" :title="t('Nieuwe lijst')" @click="edit(null,true)"><Plus/></button>
      </div>
      <nav :aria-label="t('Mijn lijsten')">
        <button v-for="s in personal" :key="s.key" :aria-current="screen===s.key?'page':null" :title="s.name" @click="select(s.key)">
          <List :style="{'--tint':s.color}"/><span>{{ s.name }}</span><LockKeyhole v-if="s.readOnly" class="wt-lock"/><small>{{ counts[s.key]||'' }}</small>
        </button>
      </nav>
      <button v-if="!writable.length&&!loading" class="wt-add-list" @click="edit(null,true)"><Plus/>{{ t('Lijst maken') }}</button>
      <template v-if="projects.length">
        <div class="wt-side-sub"><h3>{{ t('Planner') }}</h3><button class="wt-icon" :aria-label="t('Naar Planner')" :title="t('Naar Planner')" @click="navigate('planner')"><ArrowUpRight/></button></div>
        <nav :aria-label="t('Planner')">
          <button v-for="s in projects" :key="s.key" :aria-current="screen===s.key?'page':null" :title="s.name" @click="select(s.key)">
            <Columns3/><span>{{ s.name }}</span><small>{{ counts[s.key]||'' }}</small>
          </button>
        </nav>
      </template>
      <template v-if="oldBoards.length">
        <div class="wt-side-sub"><h3>{{ t('Oude borden') }}</h3></div>
        <nav :aria-label="t('Uit Deck')">
          <button v-for="s in oldBoards" :key="s.key" :aria-current="screen===s.key?'page':null" :title="s.name" @click="select(s.key)">
            <Columns3/><span>{{ s.name.replace(/^Deck: /,'') }}</span><LockKeyhole class="wt-lock"/>
          </button>
        </nav>
      </template>
    </aside>
    <section class="wt-surface" :inert="mobileMenu">
      <div class="wt-top">
        <div class="wt-heading">
          <button ref="menuButton" type="button" class="wt-icon wt-mobile" aria-controls="wt-sidebar" :aria-expanded="mobileMenu" :aria-label="t('Lijsten en filters')" @click="mobileMenu=!mobileMenu"><PanelLeft/></button>
          <div class="wt-name">
            <h2>{{ current.name }}</h2>
            <p>{{ fullDate }}<span v-if="screen!=='done'"> · {{ t('{count} open', {count:selected.length-totalDone}) }}</span></p>
          </div>
          <button v-if="list?.rename" type="button" class="wt-icon" :aria-label="t('Lijst bewerken')" :title="t('Lijst bewerken')" @click="edit(list,true)"><PencilLine/></button>
          <div class="wt-progress" v-if="selected.length&&screen!=='done'" :style="{'--pct':(100*totalDone/selected.length)+'%'}">
            <div class="wt-wheel"><Check/></div>
            <span><b>{{ t('{done} van {count}', {done:totalDone, count:selected.length}) }}</b> {{ t('voltooid') }}</span>
          </div>
          <button v-if="list?.deck" class="wt-primary" @click="navigate('planner','import')"><Columns3/>{{ t('Importeren') }}</button>
          <button v-else-if="list?.board" class="wt-primary" @click="navigate('planner',list.id)"><Columns3/>{{ t('Naar bord') }}</button>
          <button v-else :key="screen+'|'+assignedSource" class="wt-primary wt-new-task" :disabled="loading||unavailable"
            :onespaceAction.prop="canAddByTitle?addByTitle:null" @click="edit()"><Plus/>{{ t('Nieuwe taak') }}</button>
        </div>
        <div class="wt-toolbar">
          <label class="wt-search"><Search/><input ref="search" v-model="query" type="search" :placeholder="t('Zoeken in taken')" :aria-label="t('Zoeken in taken')"><kbd v-if="!query">/</kbd></label>
          <div class="wt-hflex"></div>
          <button v-if="screen!=='done'" class="wt-toggle" :title="showDone?t('Voltooide taken verbergen'):t('Voltooide taken tonen')" :aria-pressed="showDone" :aria-label="t('Voltooide taken tonen')" @click="showDone=!showDone">
            <CircleCheckBig/><span>{{ t('Voltooide taken') }}</span>
          </button>
          <label class="wt-select">
            <ListFilter/>
            <select v-model="groupBy" :aria-label="t('Groeperen op')" @change="collapsed.clear()">
              <option value="due">{{ t('Einddatum') }}</option>
              <option value="source">{{ t('Lijst of bord') }}</option>
              <option value="priority">{{ t('Prioriteit') }}</option>
              <option value="alpha">{{ t('Taaknaam') }}</option>
            </select>
            <ChevronDown/>
          </label>
          <button class="wt-icon" :disabled="refreshing||busy.size>0" :aria-label="t('Taken vernieuwen')" :title="t('Vernieuwen')" @click="reload()"><RefreshCw :class="{'wt-spin':refreshing}"/></button>
        </div>
        <p v-if="errors.dav||errors.planner" class="wt-error" role="alert"><CircleAlert/>{{ errors.dav }} {{ errors.planner }}</p>
      </div>
      <div class="wt-scroll" ref="listArea">
        <div v-if="!unavailable&&!list?.board&&!list?.readOnly&&!list?.deck&&!['done','assigned'].includes(screen)" class="wt-quick">
          <Plus/>
          <form style="display:contents" @submit.prevent="add()">
            <input v-model="newTitle" ref="quick" type="text" :aria-label="t('Snel een taak toevoegen')" :placeholder="t('Taak toevoegen')" maxlength="512">
            <button v-if="newTitle" class="wt-primary" :disabled="busy.has('new')||loading||!newTitle.trim()">{{ t('Toevoegen') }}</button>
          </form>
          <span v-if="!newTitle" class="wt-destination"><List/>{{ writable.find(s=>s.key===assignedSource)?.name||t('Taken') }}</span>
        </div>
        <div v-if="loading&&!tasks.length" class="wt-loading" role="status">{{ t('Taken laden…') }}</div>
        <div v-else-if="!groups.length&&(errors.dav||errors.planner)" class="wt-empty">
          <button type="button" :disabled="refreshing||busy.size>0" @click="reload()"><RefreshCw/>{{ t('Opnieuw proberen') }}</button>
        </div>
        <div v-else-if="!groups.length" class="wt-empty" role="status">
          <BadgeCheck v-if="!query"/><Search v-else/>
          <h3>{{ query?t('Geen taken gevonden'):screen==='done'?t('Nog geen voltooide taken'):t('Geen open taken') }}</h3>
          <button v-if="query" type="button" @click="query=''">{{ t('Zoekopdracht wissen') }}</button>
          <button v-else-if="totalDone&&!showDone" @click="showDone=true">{{ t('Voltooide taken tonen') }}</button>
          <button v-else-if="screen!=='all'" @click="select('all')">{{ t('Naar Mijn taken') }}</button>
        </div>
        <section v-for="group in groups" :key="group.key" class="wt-group"
          v-memo="[group, collapsed.has(group.key), today, sourceMap, pendingRows]">
          <h3><button :aria-expanded="!collapsed.has(group.key)" :class="{'wt-overdue':groupBy==='due'&&group.order===0}" @click="collapsed.has(group.key)?collapsed.delete(group.key):collapsed.add(group.key)">
            <ChevronDown/>{{ group.name }}<small>{{ group.items.length }}</small>
          </button></h3>
          <ul v-if="!collapsed.has(group.key)" class="wt-rows">
            <!-- Match the normal row height while off-screen. Keep every item
                 in the DOM for keyboard navigation, search and assistive tools. -->
            <li v-for="item in group.items" :key="item.key" class="wt-row"
              style="content-visibility:auto;contain-intrinsic-block-size:auto 65px"
              :class="{'wt-complete':item.done,'wt-project':item.boardId}" :data-task="item.key">
              <button type="button" class="wt-check" :onespaceAction.prop="!connected||item.done||item.readOnly?null:()=>complete(item)" :aria-pressed="markers.get(item.key)?.done??item.done" :disabled="item.readOnly||busy.has(item.key)"
                :aria-label="item.done ? t('Heropen {title}', {title:item.title}) : t('Voltooi {title}', {title:item.title})" :title="item.readOnly?t('Alleen-lezen'):item.done?t('Taak heropenen'):t('Taak voltooien')" @click="change(item,{done:!item.done})">
                <Check/>
              </button>
              <button type="button" class="wt-open" @click="edit(item)" :title="item.boardId?t('Open kaart in Planner'):item.title">
                <span class="wt-content">
                  <span class="wt-title">
                    <CornerDownRight v-if="item.parent"/>
                    <span>{{ item.title }}</span>
                    <LockKeyhole v-if="item.readOnly"/>
                    <Repeat v-if="item.recurring"/>
                    <FileText v-if="item.description" class="wt-file"/>
                    <small v-if="childrenOf(item).length" class="wt-steps"><ListChecks/>{{ childrenOf(item).filter(task=>task.done).length }}/{{ childrenOf(item).length }}</small>
                  </span>
                  <span class="wt-meta">
                    <template v-if="item.boardId">
                      <component :is="types[item.type].icon" :style="{'--tint':types[item.type].color}"/>{{ types[item.type].label }}<em>·</em>
                    </template>
                    <List v-else :style="{'--tint':sourceMap.get(item.sourceKey)?.color}"/>
                    <span>{{ parentOf(item)?.title||item.source }}</span>
                    <span v-if="item.progress>0&&!item.done">· {{ item.progress }}%</span>
                  </span>
                </span>
                <span v-if="item.labels.length" class="wt-tags">
                  <span v-for="(tag,i) in item.labels.slice(0,2)" :key="i">{{ tag }}</span>
                </span>
                <span class="wt-deadline" :class="{'wt-overdue':late(item),'wt-today':!item.done&&item.due===today}">
                  <template v-if="item.due"><CalendarDays/>{{ dueText(item.due,today) }}</template>
                  <template v-else-if="item.start"><CalendarClock/>{{ t('Start {day}', {day:day(item.start)}) }}</template>
                </span>
              </button>
              <WorkspaceAction compact kind="task" :name="item.title"/>
              <button v-if="!item.boardId&&!item.readOnly" class="wt-icon wt-star" :aria-pressed="important(item)" :disabled="busy.has(item.key)"
                :aria-label="important(item) ? t('Markering verwijderen · {title}', {title:item.title}) : t('Belangrijk maken · {title}', {title:item.title})" :title="important(item)?t('Markering verwijderen'):t('Belangrijk maken')" @click="change(item,{priority:important(item)?'normal':'high'})">
                <Star/>
              </button>
              <span v-else-if="important(item)" class="wt-marked" :title="t('Belangrijk')"><Star/></span>
              <button v-else-if="item.boardId" class="wt-icon wt-project-link" :aria-label="t('Naar Planner · {title}', {title:item.title})" :title="t('Openen in Planner')" @click="edit(item)"><ArrowUpRight/></button>
              <span v-else class="wt-blank"></span>
            </li>
          </ul>
        </section>
      </div>
    </section>
    <Editor v-if="editor" :key="editor.nonce" :active="active" :prefill="editor.prefill" :item="editor.item" :parent="editor.parent" :list-editor="editor.listEditor" :lists="writable" :source-key="editor.parent?.sourceKey||assignedSource"
      :task-access="editor.access" :save-task="submit"
      :children="childrenOf(editor.item)" :defaults="defaults" :busy="saving" :error="issue" @close="close" @save="submit" @remove="remove" @open="edit"
      @add-child="edit(null,false,editor.item)" @toggle="item=>change(item,{done:!item.done})"/>
    <div v-if="notice&&!editor" class="wt-notice" :class="{'wt-problem':problematic}" :role="problematic?'alert':'status'">
      {{ notice }}<button v-if="undo" type="button" @click="reverse">{{ t('Ongedaan maken') }}</button>
      <button type="button" class="wt-icon" :aria-label="t('Sluiten')" @click="notice=''"><X/></button>
    </div>
  </main>
</template>
