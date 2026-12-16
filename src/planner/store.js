// SPDX-License-Identifier: AGPL-3.0-or-later
import { t, language } from '../i18n.js'
import {reactive,ref,shallowRef,computed,watch,onMounted,onBeforeUnmount} from 'vue'
import {home,appUrl} from '../files'
import {navigate} from '../navigate'
import {boards,getBoard,changeBoard,createBoard,tasksChanged,upload,download} from './api'
import {active,isDone,dateISO,addDays,priorities,nameSort,keyFor,views} from './model'

const uid=home.user
const storageId='onespace.planner.'+uid
function setting(property,fallback) {
  try { return JSON.parse(localStorage.getItem(storageId+'.'+property)) ?? fallback } catch { return fallback }
}
function remember(property,value) {
  try { localStorage.setItem(storageId+'.'+property,JSON.stringify(value)) } catch { /* browseropslag niet beschikbaar */ }
}
function emptyFilters() {
  return {query:'',mine:false,assignee:'',label:'',type:'',sprint:'',due:'',priority:'',status:'',parent:'',sort:''}
}
export function createPlanner(props) {
  const overview=shallowRef([])
  const board=shallowRef(null)
  const saved=setting('stars',[])
  const favorites=ref(new Set(Array.isArray(saved)?saved:[]))
  const busy=ref(false)
  const dragging=ref(false)
  const loading=ref(false)
  const fault=ref('')
  const offline=ref(false)
  const notice=ref('')
  const today=ref(dateISO())
  const error=ref('')
  const modals=ref([])
  const view=ref('bord')
  const filters=reactive(emptyFilters())
  const count=computed(()=>Object.values(filters).filter(Boolean).length)
  const edit=computed(()=>Boolean(board.value&&active(board.value)&&board.value.role!=='viewer'))
  const manage=computed(()=>['owner','manager'].includes(board.value?.role))
  const owner=computed(()=>board.value?.role==='owner')
  const lists=computed(()=>board.value?.lists.filter(active)||[])
  const cards=computed(()=>{
    const ids=new Set(lists.value.map(l=>l.id))
    return board.value?.cards.filter(c=>active(c)&&ids.has(c.list))||[]
  })
  const cardMap=computed(()=>new Map(board.value?.cards.map(c=>[c.id,c])||[]))
  const listMap=computed(()=>new Map(board.value?.lists.map(l=>[l.id,l])||[]))
  const labelMap=computed(()=>new Map(board.value?.labels.map(l=>[l.id,l])||[]))
  const sprintMap=computed(()=>new Map(board.value?.sprints.map(s=>[s.id,s])||[]))
  const byParent=computed(()=>{
    const groups=new Map()
    for(const c of cards.value)if(c.parent){
      if(!groups.has(c.parent))groups.set(c.parent,[])
      groups.get(c.parent).push(c)
    }
    return groups
  })
  const personMap=computed(()=>new Map(board.value?.people.map(c=>[c.id,c.name])||[]))
  const roleOf=id=>board.value.people.find(person=>person.id===id)?.role||board.value.members.find(c=>c.id===id&&c.kind==='user')?.role
  const nameOf=id=>personMap.value.get(id)||(id===uid?home.name:id)||t('Onbekend')
  const activeSprint=computed(()=>board.value?.sprints.find(s=>s.status==='active'))
  const openSprints=computed(()=>board.value?.sprints.filter(s=>s.status!=='closed')||[])
  const summaryList=computed(()=>overview.value.slice().sort((a,b)=>
    Number(a.deleted)-Number(b.deleted)||Number(a.archived)-Number(b.archived)
    ||Number(favorites.value.has(b.id))-Number(favorites.value.has(a.id))
    ||b.changed-a.changed||nameSort(a.title,b.title)))
  const cardById=id=>cardMap.value.get(id)
  const listById=id=>listMap.value.get(id)
  const sprintById=id=>sprintMap.value.get(id)
  const key=card=>keyFor(board.value,card)
  const blocked=card=>card.depends.some(id=>cardById(id)&&!cardById(id).deleted&&!isDone(cardById(id)))
  const childCards=card=>byParent.value.get(card.id)||[]
  const labelList=card=>card.labels.map(id=>labelMap.value.get(id)).filter(Boolean)
  const visible=computed(()=>{
    if(!count.value)return cards.value
    const f={...filters}
    const term=f.query.trim().toLocaleLowerCase(language)
    const soon=f.due==='soon'?addDays(today.value,7):''
    const selected=cards.value.filter(c=>{
      if(f.mine&&!c.assignees.includes(uid))return false
      if(f.assignee&&(f.assignee==='-'?c.assignees.length:!c.assignees.includes(f.assignee))) return false
      if(f.type&&c.type!==f.type||f.priority&&c.priority!==f.priority) return false
      if(f.parent){
        let ref=c
        const seen=new Set()
        while(ref&&ref.id!==f.parent&&!seen.has(ref.id)) {seen.add(ref.id);ref=cardById(ref.parent)}
        if(ref?.id!==f.parent)return false
      }
      if(f.label&&!c.labels.includes(f.label))return false
      if(f.status){
        if(f.status==='blocked'){ if(!blocked(c))return false }
        else if(f.status==='open'){ if(isDone(c))return false }
        else if(f.status!==c.status)return false
      }
      if(f.sprint&&(f.sprint==='-'?c.sprint:c.sprint!==f.sprint))return false
      if(f.due==='late'&&(!c.due||isDone(c)||c.due>=today.value))return false
      if(f.due==='today'&&c.due!==today.value)return false
      if(f.due==='soon'&&(!c.due||c.due<today.value||c.due>soon))return false
      if(f.due==='none'&&c.due)return false
      if(term&&![
        key(c),'#'+c.number,c.title,c.description,...labelList(c).map(l=>l.title),
        ...c.checks.map(check=>check.text),...c.assignees.map(nameOf),...c.comments.map(m=>m.text),
      ].join(' ').toLocaleLowerCase(language).includes(term))return false
      return true
    })
    if(f.sort==='priority') selected.sort((a,b)=>Object.keys(priorities).indexOf(a.priority)-Object.keys(priorities).indexOf(b.priority))
    if(f.sort==='title') selected.sort((a,b)=>nameSort(a.title,b.title))
    if(f.sort==='due') selected.sort((a,b)=>(a.due||'z').localeCompare(b.due||'z'))
    if(f.sort==='points') selected.sort((a,b)=>(b.points??-1)-(a.points??-1))
    if(f.sort==='updated')selected.sort((a,b)=>b.updated-a.updated)
    return selected
  })
  function clear(){Object.assign(filters,emptyFilters())}
  function star(id){
    if(favorites.value.has(id))favorites.value.delete(id)
    else favorites.value.add(id)
    remember('stars',[...favorites.value])
  }
  let timer=0,flash=0,serial=0,modalId=0
  let initialized=false, lastOverview=Date.now(), polling='', refreshQueued=false
  const current=computed(()=>modals.value.at(-1))
  function notify(message) {
    clearTimeout(flash)
    error.value=''
    notice.value=message
    flash=setTimeout(()=>{notice.value=''},3600)
  }
  function report(e){
    notice.value=''
    error.value=e instanceof TypeError?t('Geen verbinding met Nextcloud. Controleer je netwerk en probeer het opnieuw.'):e.message||String(e)
  }
  function open(name,params={}) {
    error.value=''
    notice.value=''
    modals.value.push({name,params,key:++modalId})
  }
  function close() {
    error.value=''
    const modal=modals.value.pop()
    if(['nieuw','import'].includes(props.path)&&!modals.value.length)navigate('planner',board.value?board.value.id+'/'+view.value:'',true)
    if(modal?.name==='card'&&modal.params.id&&props.path.includes('/kaart/'))go(view.value,'',true)
  }
  function confirm(title,description,ok,run,danger=true) {
    open('confirm',{title,description,ok,run,danger})
  }
  function gotoBoard(id, tab='bord',replace=false) {
    navigate('planner',id+'/'+tab,replace)
  }
  function go(tab,extra='',replace=false){
    if(board.value)gotoBoard(board.value.id,tab+(extra?'/'+extra:''),replace)
  }
  function link(tab=view.value,extra=''){
    const url=new URL(appUrl(''),window.location.href)
    url.hash='/planner/'+board.value.id+'/'+tab+(extra?'/'+extra:'')
    return url.href
  }
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text)
      notify(t('Link gekopieerd. Alleen mensen met toegang kunnen de link openen.'))
    }catch{open('link',{text})}
  }
  function openCard(id) {
    if(current.value?.name==='card'&&current.value.params.id===id)return
    go('kaart',id,Boolean(current.value?.name==='card'))
  }
  function addCard(data={}) {
    if(!lists.value.length){open('list');return}
    open('card',{data})
  }
  function updateBoard(value) {
    if(!value)return
    const list=overview.value.slice()
    const pos=list.findIndex(b=>b.id===value.id)
    const {id,title,description,color,version,owner,role,archived,deleted,changed,count,done}=value
    const summary={id,title,description,color,version,owner,role,archived,deleted,changed,count,done}
    if(pos<0)list.unshift(summary)
    else if(list[pos].version<=value.version) list[pos]=summary
    overview.value=list
    if(board.value?.id===value.id&&board.value.version<=value.version)board.value=value
  }
  async function readList() {
    const ticket=serial
    const data=await boards()
    if(ticket!==serial)return
    overview.value=data
    initialized=true
    lastOverview=Date.now()
  }
  function selectBoard(next){
    notice.value=''
    board.value=next
    updateBoard(next)
    clear()
    view.value='bord'
    modals.value=[]
    if(active(next))remember('recent',next.id)
  }
  // An explicit board URL or the last board ID is sufficient for a fresh,
  // authenticated read. Fetch the complete index only when choosing a board.
  async function loadBoard(target,ticket){
    if(target)return (await getBoard(target)).board
    const recent=setting('recent','')
    let previous
    if(!initialized&&typeof recent==='string'&&/^[a-f0-9]{24}$/.test(recent)){
      try {
        previous=(await getBoard(recent)).board
        if(active(previous))return previous
      }catch(e){
        // A bookmark grants no access. Missing or revoked bookmarks should
        // fall back to the currently permitted boards, unlike a direct link.
        if(![403,404].includes(e.status))throw e
        if(ticket===serial)remember('recent','')
      }
    }
    if(ticket!==serial)return null
    if(!initialized||Date.now()-lastOverview>20000)await readList()
    if(ticket!==serial)return null
    const choices=summaryList.value.filter(active)
    const choice=choices.find(b=>b.id===recent)||choices[0]||summaryList.value[0]
    if(!choice)return null
    if(previous?.id===choice.id&&previous.version===choice.version&&previous.role===choice.role)return previous
    return (await getBoard(choice.id)).board
  }
  async function route() {
    const ticket=++serial
    if(!props.active)return
    const shortcut=['nieuw','import','poker'].includes(props.path)
    const [requested,tab,detail]=shortcut?['',props.path]: (props.path||'').split('/')
    const target=requested&&/^[\w-]{1,60}$/.test(requested)?requested:''
    loading.value=true
    error.value=''
    fault.value=''
    try{
      if(shortcut&&tab!=='poker'){
        const name=tab==='nieuw'?'new':'import'
        if(current.value?.name!==name){modals.value=[];open(name)}
        return
      }
      const needsBoard=!board.value||target&&board.value.id!==target
      if(needsBoard){
        const next=await loadBoard(target,ticket)
        if(ticket!==serial)return
        offline.value=false
        if(!next)return
        selectBoard(next)
      }
      if(tab==='kaart'&&detail){
        if(!needsBoard&&!cardById(detail)){
          const id=board.value.id
          const {board:next}=await getBoard(id)
          if(ticket!==serial)return
          offline.value=false
          updateBoard(next)
        }
        if(!cardById(detail)) {report(new Error(t('Deze kaart bestaat niet meer.')));return}
        if(current.value?.params.id!==detail||current.value.name!=='card'){
          modals.value=[]
          open('card',{id:detail})
        }
      } else {
        if(Object.hasOwn(views,tab))view.value=tab
        if(current.value?.name==='card'&&current.value.params.id)modals.value=[]
      }
    }catch(e){
      if(ticket!==serial)return
      board.value=null
      modals.value=[]
      if([401,403,404].includes(e.status)){
        initialized=false
        overview.value=[]
      }
      fault.value=e.status===404||e.status===403?t('Dit bord bestaat niet meer of je hebt geen toegang.'):e.message
    } finally {
      if(ticket===serial){
        loading.value=false
        if(refreshQueued){refreshQueued=false;void poll(true)}
      }
    }
  }
  async function poll(force=false,resume=false){
    if(!props.active||document.hidden||dragging.value||busy.value)return
    const from=board.value
    // A group change can downgrade a member without changing the board
    // version. Recheck their effective access in the same request on resume.
    const groupAccess=resume&&from&&from.role!=='owner'&&from.members.some(m=>m.kind==='group')
    if(polling||loading.value){
      // A board-only refresh cannot satisfy a newly opened board picker.
      // Coalesce focus and visibility events when the index is already loading.
      if((force||groupAccess)&&polling!=='all')refreshQueued=true
      return
    }
    polling=force||Date.now()-lastOverview>50000?'all':'board'
    try {
      if(polling==='all')await readList()
      if(!from){
        if(overview.value.length&&!fault.value)await route()
        return
      }
      if(board.value?.id!==from.id)return
      const role=overview.value.find(item=>item.id===from.id)?.role
      const result=await getBoard(from.id,!groupAccess&&role===from.role?from.version:undefined)
      if(result.board&&from.id===board.value?.id&&!busy.value&&!dragging.value)updateBoard(result.board)
      offline.value=false
    } catch(e) {
      if([401,403,404].includes(e.status)&&board.value?.id===from?.id) {
        board.value=null
        modals.value=[]
        overview.value=[]
        initialized=false
        fault.value=e.message
      } else offline.value=true
    } finally {
      polling=''
      if(refreshQueued){refreshQueued=false;void poll(true)}
    }
  }
  function restartTimer() {
    clearTimeout(timer)
    if(!props.active)return
    timer=setTimeout(async()=>{
      today.value=dateISO()
      await poll()
      restartTimer()
    },view.value==='poker'?2000:10000)
  }
  async function run(fn,forBoard=true) {
    if(busy.value)return null
    error.value=''
    busy.value=true
    const id=board.value?.id
    try {
      const result=await fn()
      if(result.board)updateBoard(result.board)
      if(forBoard&&id!==board.value?.id)return null
      offline.value=false
      return result
    } catch(e) {
      report(e)
      if(e.status===409&&id) {
        try{updateBoard((await getBoard(id)).board)}catch {offline.value=true}
      }
      return null
    } finally {busy.value=false}
  }
  async function change(action,data={},message) {
    const result=await run(()=>changeBoard(board.value,action,data))
    if(!result)return null
    if(message)notify(message)
    if(!/^(poker|comment|file)\./.test(action)||action==='poker.finish')tasksChanged('planner')
    if(action==='board.purge'){
      modals.value=[]
      overview.value=overview.value.filter(b=>b.id!==board.value.id)
      if(setting('recent','')===board.value.id)remember('recent','')
      board.value=null
      if(!props.path)void route()
      else navigate('planner','',true)
    }
    return result
  }
  async function file(cardId,file){
    if(file.size>20*1024*1024){report(new Error(t('Een bijlage mag maximaal 20 MB groot zijn.')));return null}
    return run(()=>upload(board.value,cardId,file))
  }
  async function fetchFile(item) {
    try{await download(board.value,item)}catch(e){report(e)}
  }
  async function create(data) {
    return run(()=>createBoard(data),false)
  }
  function showCreated(item, message=t('Bord aangemaakt')) {
    // The creation response already contains the complete permitted board.
    selectBoard(item)
    gotoBoard(item.id)
    notify(message)
    tasksChanged('planner')
  }
  function toggleDone(c) {
    const done=!isDone(c)
    const target=lists.value.find(l=>Boolean(l.done)===done)
    const patch={id:c.id,status:done?'done':'todo'}
    if(target&&Boolean(listById(c.list)?.done)!==done)patch.list=target.id
    return change('card.update',patch,done?t('Kaart afgerond'):t('Kaart heropend'))
  }
  function poker(c) {
    const live=board.value.poker
    if(live&&live.status!=='finished'){
      if(live.card!==c.id){
        report(new Error(t('Er loopt al een ronde. Rond die eerst af in Planning Poker.')))
        return
      }
      go('poker')
      return
    }
    go('poker',c.id)
  }
  async function focus(e){if(e?.type!=='wp:tasks-changed'||e.detail!=='planner')await poll(true)}
  watch(()=>[props.active,props.path],async ([active],[wasActive]=[])=>{
    if(!active){serial++;clearTimeout(timer);return}
    const previous=board.value?.id
    const wasPoker=view.value==='poker'
    // The app switcher sends a bare Planner route. Restore the open card
    // in place, keeping unsaved fields and still polling for access below.
    if(!wasActive&&!props.path&&previous&&current.value?.name==='card'&&current.value.params.id){
      go('kaart',current.value.params.id,true)
    }else await route()
    if(!props.active)return
    // A card or tab change renders local data. Keep polling independently of
    // those clicks so a busy user still sees other people's updates on time.
    if(previous&&previous===board.value?.id&&(!wasActive||!wasPoker&&view.value==='poker'))void poll(false,!wasActive)
    if(!wasActive)restartTimer()
  },{immediate:true})
  watch(()=>view.value==='poker',restartTimer)
  onMounted(()=>{
    window.addEventListener('focus',focus)
    window.addEventListener('wp:tasks-changed',focus)
    document.addEventListener('visibilitychange',focus)
  })
  onBeforeUnmount(()=>{
    clearTimeout(timer);clearTimeout(flash);serial++
    window.removeEventListener('focus',focus)
    window.removeEventListener('wp:tasks-changed',focus)
    document.removeEventListener('visibilitychange',focus)
  })
  return reactive({uid,active:computed(()=>props.active),board,edit,manage,owner,favorites,star,filters,clear,filterCount:count,lists,cards,visible,
    activeSprint,openSprints,summaryList,view,cardById,listById,sprintById,roleOf,nameOf,childCards,key,blocked,labelList,
    loading,fault,error,offline,busy,notice,dragging,today,modals,current,
    notify,report,open,close,confirm,navigate,go,gotoBoard,copy,link,openCard,addCard,showCreated,
    poll,route,run,change,file,fetchFile,create,toggleDone,poker,
  })
}
