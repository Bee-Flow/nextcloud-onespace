// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../i18n.js'
import {generateUrl,generateOcsUrl} from '@nextcloud/router'
import {home,request} from '../files'
import {dateISO,palette,unique} from './model'
import {upload} from './api'

function number(id){
  if(!/^[1-9]\d*$/.test(String(id)))throw new Error(t('Deck gaf een ongeldige verwijzing terug.'))
  return String(id)
}
function deck(path){
  return generateUrl('/apps/deck/api/v1.1/boards'+path)
}
const load=async path=>(await request(deck(path))).json()
const color=(value,fallback)=>/^#?[0-9a-f]{6}$/i.test(value)?'#'+value.replace(/^#/,''):fallback
const limit=(text,n)=>Array.from(String(text??'')).slice(0,n).join('')
const clean=(value,n)=>limit(String(value||'').replace(/[\u0000-\u001f\u007f]/g,' ').trim(),n)
const rows=data=>Array.isArray(data)?data:[]
function date(value){
  if(!value)return ''
  if(/^\d{4}-\d\d-\d\d$/.test(value))return value
  const d=new Date(typeof value==='number'?value*1000:value)
  return isNaN(d.getTime())?'':dateISO(d)
}

export async function listDeck(){
  const data=await load('')
  if(!Array.isArray(data))throw new Error(t('Deze versie van Deck kan niet worden gelezen.'))
  return data.filter(b=>!b.deletedAt)
}
export async function loadDeck(id,withArchived) {
  const path='/'+number(id)
  const [detail,source,archive]=await Promise.all([load(path),load(path+'/stacks'),withArchived?load(path+'/stacks/archived'):[]])
  if(!Array.isArray(source)||!Array.isArray(archive))throw new Error(t('De kolommen konden niet worden gelezen.'))
  const stacks=source.filter(s=>!s.deletedAt).sort((a,b)=>a.order-b.order)
  const labels=rows(detail.labels).map((l,i)=>({id:'label'+number(l.id),title:clean(l.title,60)||t('Label {number}',{number:i+1}),color:color(l.color,palette[i%palette.length])}))
  const lists=stacks.map((s,i)=>({
    id:'list'+number(s.id),title:clean(s.title,120)||t('Kolom {number}',{number:i+1}),done:Boolean(s.isDoneColumn),
    color:s.isDoneColumn?'#128564':i===0?'#697D9D':palette[(i+1)%palette.length],
  }))
  const seen=new Set(), sourceCards=[]
  const notices=[]
  const cards=[]
  for(const [i,s] of stacks.entries()){
    const archived=rows(archive.find(a=>a.id===s.id)?.cards)
    for(const c of [...rows(s.cards),...archived].sort((a,b)=>a.order-b.order)){
      if(c.deletedAt||seen.has(c.id)||(!withArchived&&c.archived))continue
      const id='card'+number(c.id)
      seen.add(c.id)
      const assignees=[],original=[]
      for(const row of rows(c.assignedUsers)){
        const member=row.participant
        const uid=member?.uid??member?.primaryKey??member
        if(Number(row.type||0)===0&&uid===home.user)assignees.push(uid)
        else if(uid)original.push(clean(member?.displayname||uid,255))
      }
      const text=String(c.description??'')
      const checks=[]
      for(const m of text.matchAll(/^\s*[-+*]\s+\[([xX ])\]\s+(.+)$/gm)){
        if(clean(m[2],500))checks.push({done:m[1]!==' ',text:clean(m[2],500)})
      }
      const assignText=original.length?'\n\n'+t('In Deck toegewezen aan {people}.',{people:original.join(', ')}):''
      const description=(text+assignText).trim().replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'')
      const title=clean(c.title,255)||t('Deck-kaart {id}',{id:c.id})
      if(description.length>65535||String(c.title).length>255||checks.length>500)notices.push(t('Ingekorte tekst of checklist op {name}',{name:title}))
      const start=date(c.startdate),due=date(c.duedate)
      if(start&&due&&start>due)notices.push(t('Ongeldige begindatum overgeslagen op {name}',{name:title}))
      cards.push({
        id,title,type:'task',list:lists[i].id,status:c.done||s.isDoneColumn?'done':i===0?'todo':'busy',
        description:limit(description,65535),assignees:unique(assignees),checks:checks.slice(0,500),
        start:start&&due&&start>due?'':start,due,archived:Boolean(c.archived||archived.includes(c)),
        color:color(c.color,''),labels:labels.filter(l=>rows(c.labels).some(v=>'label'+v.id===l.id)).map(l=>l.id),
        depends:unique(rows(c.dependentCards).map(dep=>'card'+(dep.id||dep))),comments:[],
      })
      sourceCards.push(c)
    }
  }
  const ids=new Set(cards.map(c=>c.id))
  for(const c of cards){
    const refs=c.depends.filter(id=>ids.has(id)&&id!==c.id)
    if(refs.length!==c.depends.length)notices.push(t('Ontbrekende afhankelijkheid bij {name}',{name:c.title}))
    c.depends=refs
  }
  return {path,title:detail.title,color:color(detail.color,palette[0]),seed:{lists,labels,cards},sourceCards,notices}
}

async function comments(card){
  const count=Number(card.commentsCount)
  if(!count)return []
  const all=[]
  for(let offset=0;offset<Math.min(count,1000);offset+=100){
    const url=generateOcsUrl('/apps/deck/api/v1.1/cards/'+number(card.id)+'/comments')+'?format=json&limit=100&offset='+offset
    const response=await request(url,'GET',null,{'OCS-APIRequest':'true'})
    const page=(await response.json()).ocs?.data
    if(!Array.isArray(page))throw new Error(t('Geen reacties ontvangen.'))
    all.push(...page)
    if(page.length<100)break
  }
  return all.reverse().filter(m=>m.message?.trim()).map(m=>({
    author:clean(m.actorDisplayName||m.actorId||t('Deck'),255),
    text:limit(m.message,10000),
    created:Math.floor(Date.parse(m.creationDateTime)/1000)||Math.floor(Date.now()/1000),
  }))
}
export async function prepareDeck(snapshot,withComments,withFiles,update){
  const notices=snapshot.notices.slice()
  const files=[]
  const cards=snapshot.seed.cards.map(c=>({...c,comments:[]}))
  for(const [i,c] of snapshot.sourceCards.entries()){
    if(withComments&&c.commentsCount){
      update(t('Reacties lezen · {name}',{name:cards[i].title}))
      try{
        cards[i].comments=await comments(c)
        if(cards[i].comments.length<c.commentsCount)notices.push(t('Niet alle reacties zijn meegenomen op {name}',{name:cards[i].title}))
      }catch{notices.push(t('Reacties overgeslagen op {name}',{name:cards[i].title}))}
    }
    if(withFiles&&(c.attachmentCount||c.attachments?.length)){
      update(t('Bijlagen controleren · {name}',{name:cards[i].title}))
      try{
        const path=snapshot.path+'/stacks/'+number(c.stackId)+'/cards/'+number(c.id)+'/attachments'
        const items=await load(path)
        if(!Array.isArray(items))throw new Error(t('Geen lijst met bijlagen ontvangen.'))
        for(const item of items.filter(item=>!item.deletedAt)){
          const type=String(item.type||'deck_file')
          if(!/^[a-zA-Z0-9_-]+$/.test(type))throw new Error(t('Onbekend type bijlage.'))
          const name=String(item.extendedData?.name||item.data||t('Bijlage-{id}',{id:item.id})).split('/').at(-1)
          files.push({path:path+'/'+type+'/'+number(item.id),cardId:cards[i].id,title:cards[i].title,name})
        }
      }catch{notices.push(t('Bijlagen overgeslagen op {name}',{name:cards[i].title}))}
    }
  }
  return {seed:{...snapshot.seed,cards},notices,files}
}
export async function transferFiles(board,items,notices,update){
  let current=board
  for(const [i,item] of items.entries()){
    update(t('Bijlage {index} van {total} · {name}',{index:i+1,total:items.length,name:item.name}))
    try{
      const response=await request(deck(item.path),'GET',null,{Accept:'*/*'})
      if(Number(response.headers.get('Content-Length'))>20*1024*1024){
        await response.body?.cancel()
        throw new Error(t('Groter dan 20 MB.'))
      }
      const blob=await response.blob()
      if(blob.size>20*1024*1024)throw new Error(t('Groter dan 20 MB.'))
      const file=new File([blob],item.name,{type:blob.type})
      current=(await upload(current,item.cardId,file)).board
    }catch{notices.push(t('Bijlage ‘{file}’ overgeslagen op {name}',{file:item.name,name:item.title}))}
  }
  return current
}
