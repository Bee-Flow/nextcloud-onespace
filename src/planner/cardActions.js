// SPDX-License-Identifier: AGPL-3.0-or-later
import {watch,nextTick} from 'vue'
import {types,palette} from './model'

// An assistant can continue its own unsaved draft while sharing is active.
// A manual edit, a different board revision or a pending upload invalidates
// the prepared command. The only commit path is the regular board editor.
export function bindCard({p,form,existing,current,data,changes,edit,discussion,step,conflicts,editing,local,
  fields,parents,children,links,location,setStatus,setList,save,addChild}){
  let generation=0,staged='{}'
  const snapshot=()=>JSON.stringify(changes.value)
  const revision=()=>[p.board?.id,p.board?.version,current.value?.id,generation].join('/')
  watch([data,step,editing,()=>discussion.value?.dirty],()=>generation++,{deep:true,flush:'sync'})
  const clean=()=>!step.value&&!discussion.value?.dirty&&!discussion.value?.uploading
  const allowed=()=>!!form.value?.isConnected&&p.active&&p.current?.name==='card'&&p.current.params.id===current.value?.id&&
    !p.offline&&!p.busy&&!p.error&&!local.value&&!conflicts.value.length&&(!existing||!!current.value)
  function status(){
    if(!allowed())return null
    const dirty=Object.keys(changes.value)
    const writable=edit.value&&clean()&&staged===snapshot()
    return {
      existing,writable,revision:revision(),changed:dirty,labels:dirty.map(key=>fields[key]),
      notes:!!data.description,canSave:writable&&dirty.length>0&&!!data.title.trim()&&form.value.checkValidity(),
      addChild:existing&&writable&&!dirty.length&&data.type!=='subtask',
    }
  }
  function lookup(items,name,value){
    const same=items.filter(item=>name(item)?.trim().toLowerCase()===value.toLowerCase())
    return same.length===1?same[0].id:null
  }
  async function run(expected,key,el,value,signal){
    const info=status()
    const root=form.value?.closest('dialog[open]')
    if(!info?.writable||signal?.aborted!==false||expected!==info.revision||
      !root?.contains(el)||el.disabled||el.readOnly||el.closest('[inert],[hidden]')||
      root.querySelector('[popover]:popover-open')||el.closest('[data-pl-field]')?.dataset.plField!==key)return false
    if(key==='save')return info.canSave&&await save()===true
    if(key==='child'){
      if(!info.addChild)return false
      addChild()
      await nextTick()
      return p.current?.name==='card'&&p.current.params.data?.parent===current.value?.id
    }
    if(typeof value!=='string'||value.trim()!==value||value.length>500||/[\p{Cc}\p{Cf}<>]/u.test(value))return false
    if(key==='comment')return existing&&!info.changed.length&&!!value&&await discussion.value?.postApproved(value)===true
    if(el.localName==='select'){
      if(![...el.options].some(o=>!o.disabled&&!o.selected&&o.value===value))return false
      if(key==='list'){data.list=value;setList()}
      else if(key==='status'){data.status=value;setStatus()}
      else if(key==='sprint')location.value=value
      else if(key==='type'){
        if(!types[value]||children.value.some(c=>!types[c.type].parents.includes(value))||
          data.parent&&!types[value].parents.includes(p.cardById(data.parent)?.type))return false
        data.type=value
      }else if(key==='priority')data.priority=value
      else if(key==='parent'&&parents.value.some(c=>c.id===value))data.parent=value
      else return false
    }else if(key==='color'){
      if(!palette.includes(value))return false
      data.color=value
    }else if(!value)return false
    else if(key==='title'&&value.length<=255)data.title=value
    else if(key==='description'){
      const updated=data.description?data.description+'\n\n'+value:value
      if(updated.length>65535)return false
      editing.value=true
      data.description=updated
    }else if(key==='checks'&&data.checks.length<500&&!data.checks.some(c=>c.text===value))data.checks.push({text:value,done:false})
    else if(key==='start'||key==='due'){
      if(!/^[1-9]\d{3}-\d\d-\d\d$/.test(value)||!Number.isFinite(Date.parse(value))||
        new Date(value).toISOString().slice(0,10)!==value||el.min&&value<el.min||el.max&&value>el.max)return false
      data[key]=value
    }else if(key==='points'&&/^\d{1,5}(?:[.,]\d{1,2})?$/.test(value)&&Number(value.replace(',','.'))<=10000)data.points=Number(value.replace(',','.'))
    else if(['assignees','labels','depends'].includes(key)){
      const id=key==='assignees'?lookup(p.board.people,i=>i.name,value):
        key==='labels'?lookup(p.board.labels,i=>i.title,value):lookup(links.value,i=>i.key,value)
      if(!id||data[key].includes(id))return false
      data[key].push(id)
    }else return false
    const next=snapshot()
    if(next===staged)return false
    staged=next
    const version=revision()
    await nextTick()
    return !signal.aborted&&status()?.writable&&version===revision()
  }
  return {status,run,clear(){staged='{}';generation++}}
}
