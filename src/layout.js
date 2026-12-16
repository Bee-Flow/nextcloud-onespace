// SPDX-License-Identifier: AGPL-3.0-or-later
import {t} from './i18n.js'
import { preloader } from './preload'
import { workspaceUrls } from './workspace-url'
import { usePreparedViewer } from './prepared-viewer'
import { connectNative } from './native'
import { panelEntry, loadPanel } from './workspace-panel'
import { connectHeader } from './header'
import { loadState } from '@nextcloud/initial-state'
import { catalogue, launcher, local, moduleId, node, button } from './shell-dom'

const selectors={
  beeflow_mail:'#beeflow-mail .schil__vlak',
  onespace:'#wp-workspace[data-v-app]',
  files:'.app-files #app-navigation-vue, #content-vue.app-files',
  spreed:'.app-talk', contacts:'#content-vue.app-contacts',
  photos:'#content-vue, #app-content-vue',
  notes:'.app-notes #app-content-vue, #content-vue.app-notes',
  dashboard:'#app-dashboard .panels',
}
function localView(view) {
  window.oneSpaceView=view
  window.dispatchEvent(new CustomEvent('wp:view',{detail:view}))
  if (view.app==='home'&&view.path==='weergave') window.dispatchEvent(new Event('wp:preferences'))
  window.dispatchEvent(new Event('resize'))
}
function watchMail(callback) {
  const box=document.querySelector('#beeflow-mail')
  if(!box)return
  let watcher
  const attach=()=>{
    const rail=box.querySelector('.schil__rail')
    if(!rail?.querySelector('[data-rail=agenda]')||!rail.querySelector('[data-rail=mail]'))return false
    document.body.classList.add('wp-mail-integrated')
    const sync=()=>callback(document.body.dataset.mpWeergave==='agenda'?'calendar':'mail',rail.querySelector('[data-rail-teller]')?.textContent?.trim()||'')
    watcher=new MutationObserver(sync)
    watcher.observe(rail,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-current']})
    watcher.observe(document.body,{attributes:true,attributeFilter:['data-mp-weergave']})
    sync()
    return true
  }
  if(!attach()) {
    const waiting=new MutationObserver(()=>{if(attach())waiting.disconnect()})
    waiting.observe(box,{childList:true,subtree:true})
  }
}
function selectMail(win,view) {
  const pane=view.app==='calendar'?'agenda':'mail'
  const native=win.document.querySelector('#beeflow-mail .schil__rail [data-rail="'+pane+'"]')
  if (native&&native.getAttribute('aria-current')!=='page')native.click()
  if(pane==='agenda'&&/^(dag|werkweek|week|maand|lijst)\/\d{4}-\d{2}-\d{2}$/.test(view.path||'')) {
    const hash='#/agenda/'+view.path
    if(win.location.hash!==hash)win.location.replace(hash)
  }
}
function setup() {
  const state=loadState(moduleId,'navigation',null)
  const header=document.querySelector('#body-user > #header .header-start')
  if(!header||!state?.links?.[moduleId]||document.body.classList.contains('wp-modern'))return
  const {current,enabled,links,user}=state
  document.body.dataset.wpApp=current
  document.body.classList.add('wp-modern')
  if(current===moduleId)document.body.classList.add('wp-home')
  // An app running in a pane keeps its own original JS context, styles and CSP.
  // Never send a URL, content or events to an unknown parent.
  const embedded=window.parent!==window&&window.frameElement?.hasAttribute('data-wp-pane')
    && window.parent.oneSpaceHost?.user===user
  const panel=panelEntry(state)
  const panelId=panel?.id||''
  const adapter=window.top===window&&panel?loadPanel(panel):null
  connectNative(state,embedded)
  if(embedded) {
    document.body.classList.add('wp-pane')
    const target=window.parent.oneSpaceHost
    if(panel&&target.panelId===panelId&&target.assistantReady)document.body.classList.add('wp-assistant-ready')
    const notify=(method,...args)=>target[method]?.(window.frameElement,...args)
    window.addEventListener('wp:navigate',event=>{event.preventDefault();notify('navigate',event.detail)})
    window.addEventListener('wp:file',e=>{
      if(!local(e.detail?.url)||!enabled)return
      e.preventDefault()
      notify('file',e.detail)
    })
    window.addEventListener('keydown',e=>{
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!e.altKey&&!e.shiftKey&&!e.defaultPrevented&&
        !e.target.closest('input,textarea,[contenteditable=true]')){
        e.preventDefault();notify('search')
      }
    })
    if(panel&&target.panelId===panelId)window.addEventListener('wp:assistant',event=>notify('assistant',event.detail))
    if(enabled&&state.preload!==false){
      for(const name of ['keydown','pointerdown','wheel'])document.addEventListener(name,()=>notify('activity'),{capture:true,passive:true})
    }
    window.addEventListener('wp:preference-saved',e=>notify('preference',e.detail))
    if(current==='beeflow_mail')watchMail((app,count)=>notify('mail',app,count))
    window.showOneSpaceView=localView
    notify('mounted')
    return
  }
  if(!state.apps)return
  document.body.classList.add('wp-with-rail','wp-shell')
  const apps=catalogue(state)
  if(state.mark&&local(state.mark)){
    const favicon=node('link')
    favicon.rel='icon'
    favicon.type='image/svg+xml'
    favicon.href=state.mark
    favicon.setAttribute('sizes','any')
    document.head.append(favicon)
  }
  const controller=launcher(header,apps,user,(app,path,focus)=>focus?launch({app,path}):go({app,path}))
  const recordRecent=connectHeader(state,apps,launch)
  const stage=node('div')
  stage.id='wp-stage'
  const pending=node('div')
  pending.id='wp-wait'
  pending.setAttribute('role','status')
  const caption=node('span')
  const fallback=node('a','',t('Apart openen'))
  fallback.target='_blank'; fallback.rel='noopener'
  const cancel=button(null,'close','wp-dismiss',t('Annuleren'))
  pending.append(caption,fallback,cancel)
  document.body.append(stage,pending)
  const originalTitle=document.title
  const directPanel=panel&&current===panel.app&&local(links[panelId])?.pathname===location.pathname
  const rootApp=directPanel?panelId:current===moduleId?'home':
    current==='beeflow_agenda'?'calendar':current==='beeflow_mail'?(location.hash.startsWith('#/agenda')?'calendar':'mail'):current
  const routes=workspaceUrls({initial:location.href,home:local(links[moduleId]),apps,root:rootApp,
    workspace:current===moduleId,embedded:directPanel,assistant:panelId,alias:panel?.alias})
  const topKey=current
  const panes=new Map()
  const editorSelector='#viewer, #iframeEditor, #euroofficeFrame, #euroofficeViewerFrame, #richdocumentsframe, .app-eurooffice #app > iframe'
  const hasEditor=pane=>Boolean(pane?.frame.contentDocument?.querySelector(editorSelector))
  let entry=null,token=0,busyTimer,activeKey=topKey,allowShell=enabled
  const mainContent=()=>document.querySelector('body > #content,body > #content-vue')
  const currentMail=(app,count,frame)=>{
    controller.showUnread(count)
    if(activeKey!=='beeflow_mail'||!entry||!apps.has(app))return
    if(frame&&frame!==panes.get(activeKey)?.frame)return
    if(entry.app!==app) {
      entry={app,path:''}
      mark(entry)
      remember(entry,true)
    }
  }
  if(current==='beeflow_mail')watchMail(currentMail)
  const isLive=frame=>frame?.parentNode===stage&&!frame.inert
  const preload=preloader({
    apps,root:topKey,panes,createPane,enabled:enabled&&state.preload!==false,
    canLoad(intent){
      if(!allowShell||location.search||activeKey==='document'||document.body.matches('.wp-switching,.wp-assistant-cover,.wp-assistant-docked'))return false
      if(!intent&&!['home','dashboard','files'].includes(entry?.app))return false
      // A file editor, dialog or active input takes priority, also when the
      // current native application runs in its own browsing context.
      try{
        const doc=activeKey===topKey?document:panes.get(activeKey)?.frame.contentDocument
        return !!doc?.body&&doc.location.origin===location.origin&&
          !doc.activeElement?.matches('input,textarea,[contenteditable=true]')&&
          !doc.querySelector(editorSelector+',dialog[open],[aria-modal=true]:not([hidden]),body.eurooffice-inline')
      }catch{return false}
    },
  })
  let assistant
  function panelReady(){
    const active=allowShell&&!!assistant
    document.body.classList.toggle('wp-assistant-ready',active)
    for(const {frame} of panes.values()){
      const doc=frame.contentDocument
      const nav=doc?.defaultView?._nc_initial_state?.get('#initial-state-onespace-navigation')
      doc?.body?.classList.toggle('wp-assistant-ready',active&&nav?.user===user&&panelEntry(nav)?.id===panelId)
    }
  }
  function disconnect(candidate){
    assistant=null
    try{candidate?.setEnabled?.(false)}catch{ /* Already unavailable. */ }
    panelReady()
    console.warn('OneSpace: optional assistant unavailable')
  }
  // An optional panel may be unavailable or replaced during a rolling update.
  // Never let a failing hook interrupt navigation or leave active controls.
  function invoke(method,...args){
    if(!assistant||!allowShell&&method!=='setEnabled')return false
    try{assistant[method](...args);return true}
    catch{disconnect(assistant);return false}
  }
  function preference(value){
    const changed=allowShell!==!!value?.enabled
    allowShell=!!value?.enabled
    preload.configure(allowShell&&value.preload!==false)
    if(changed){
      invoke('setEnabled',allowShell)
      panelReady()
    }
  }
  // Only a direct request for the assistant may have to wait for its module.
  // Home and the native panes remain usable if that request stalls or fails.
  const ready=adapter?.then(connect=>{
    if(!connect||!allowShell)return
    const candidate=connect({
      state,apps,isLive,openSharedApp,
      current:()=>({entry,activeKey,topKey,frame:panes.get(activeKey)?.frame,allowShell}),
      onRestore(){
        const restored=entry||{app:rootApp,path:'',original:rootApp!=='home'}
        mark(restored)
        remember(restored,true)
      },
    })
    if(!candidate)return
    const hooks=['change','open','draft','suspend','resume','setEnabled']
    if(!hooks.every(name=>typeof candidate[name]==='function'))return disconnect(candidate)
    try{candidate.change(entry?.app||rootApp)}catch{return disconnect(candidate)}
    assistant=candidate
    window.addEventListener('wp:assistant',event=>{
      if(activeKey===topKey&&!document.body.classList.contains('wp-assistant-cover'))invoke('draft',event.detail)
    })
    panelReady()
  }).catch(()=>disconnect(assistant))
  window.oneSpaceHost={
    user,panelId,
    get assistantReady(){return allowShell&&!!assistant},
    assistant(frame,detail){if(isLive(frame)&&!document.body.classList.contains('wp-assistant-cover'))invoke('draft',detail)},
    file(frame,detail){if(isLive(frame)&&local(detail?.url))openDocument(detail)},
    navigate(frame,detail){if(isLive(frame))go(detail)},
    mail(frame,app,count){if(frame?.parentNode===stage)currentMail(app,count,frame)},
    search(frame){if(isLive(frame))document.querySelector('#header .unified-search-input__field')?.click()},
    preference(frame,value){if(isLive(frame))preference(value)},
    activity(frame){if(isLive(frame))preload.pause()},
    mounted(frame){
      if(frame.parentNode!==stage)return
      const pane=panes.get(frame.dataset.wpPane)
      if(pane?.frame===frame)pane.check?.()
    },
  }
  window.addEventListener('wp:navigate',event=>{
    if(!apps.has(event.detail.app))return
    event.preventDefault()
    go(event.detail)
  })
  window.addEventListener('wp:preference-saved',event=>preference(event.detail))
  const read=()=>routes.read(location.hash)
  function remember(view,replace) {
    const url=routes.url(view)
    if(new URL(url,location.href).href!==location.href)history[replace?'replaceState':'pushState'](history.state,'',url)
  }
  function mark(view,fullPanel=false) {
    if(!fullPanel)invoke('change',view.app)
    const primary=apps.get(view.app)?.parent||view.app
    controller.setCurrent(primary)
    recordRecent(primary)
    document.body.dataset.wpView=view.app
    if(current===moduleId||activeKey!==topKey)document.title=view.app==='home'?'OneSpace':(apps.get(view.app)?.name||t('Start'))+' · OneSpace'
    else document.title=originalTitle
  }
  let opening
  function stopWaiting() {
    clearTimeout(busyTimer)
    if(opening){
      opening.removeAttribute('aria-busy')
      opening=null
    }
    delete document.body.dataset.wpOpening
    document.body.classList.remove('wp-switching')
    pending.className=''
    stage.removeAttribute('aria-busy')
  }
  function beginSwitch() {
    preload.pause()
    for (const {frame} of panes.values()) frame.dataset.requested='false'
    stopWaiting()
    return ++token
  }
  cancel.onclick=()=>{beginSwitch();invoke('resume')}
  function waiting(info) {
    invoke('suspend',info.id)
    document.body.dataset.wpOpening=info.id
    opening=[...controller.rail.querySelectorAll('a[data-app]')].find(item=>item.dataset.app===(info.parent||info.id))
    opening?.setAttribute('aria-busy','true')
    document.body.classList.add('wp-switching')
    stage.setAttribute('aria-busy','true')
    caption.textContent=t('{name} openen…',{name:info.name})
    fallback.href=info.href
    busyTimer=setTimeout(()=>{pending.className='wp-wait-visible'},900)
  }
  function blocked(info) {
    invoke('resume')
    stopWaiting()
    caption.textContent=t('{name} kon hier niet worden geladen.',{name:info.name})
    fallback.href=info.href
    pending.className='wp-wait-visible wp-wait-error'
  }
  function reloadParent() {
    // A login/expired-session page belongs at top level.
    location.reload()
  }
  function createPane(info,src) {
    const frame=node('iframe','wp-app-pane')
    const key=info.key
    frame.title=info.name
    frame.setAttribute('data-wp-pane',key)
    frame.setAttribute('allow',"camera 'self'; microphone 'self'; display-capture 'self'; fullscreen 'self'; clipboard-write 'self'")
    frame.inert=true
    frame.src=src
    const pane={frame,key,ready:null,source:src,waitForApp}
    function waitForApp(previous) {
      pane.abortWait?.()
      pane.mounted=false
      pane.ready=new Promise((resolve,reject)=>{
        let timer,observer,observed,rendering=false
        const expire=setTimeout(()=>finish(false),30000)
        let finished=false
        function finish(ok) {
          if(finished)return
          finished=true
          pane.abortWait=null
          pane.mounted=ok
          pane.check=null
          observer?.disconnect()
          frame.removeEventListener('load',check)
          clearTimeout(timer);clearTimeout(expire)
          if (ok) resolve(pane)
          else reject(new Error(t('Niet beschikbaar')))
        }
        pane.abortWait=()=>finish(false)
        const check=()=>{
          if(finished||!frame.isConnected)return finish(false)
          if(rendering)return
          clearTimeout(timer)
          try{
            const d=frame.contentDocument
            if(!d)return finish(false)
            if(d===previous||d.URL==='about:blank'||!d.body) {timer=setTimeout(check,240);return}
            if(d.body.id==='body-login' || d.querySelector('#login #login-form')) {
              if(!frame.inert||frame.dataset.requested==='true')reloadParent()
              return finish(false)
            }
            const attached=d.body.classList.contains('wp-pane')
            const app=d.body.dataset.wpApp
            if(attached && d.querySelector(selectors[app]||'body > #content-vue,body > #content > :not(.hidden-visually)')) {
              // The app notifies the host synchronously on mount. Reveal it
              // at the next paint without a timer or an extra blank frame.
              rendering=true
              requestAnimationFrame(()=>{
                rendering=false
                if(frame.contentDocument===d)finish(true)
                else check()
              })
              return
            }
            if(d.readyState==='complete'&&!attached&&d.body.id!=='body-user')return finish(false)
            if(attached&&d.readyState==='complete' && d.querySelector('#content-vue, .app-dashboard, #content>*:not(h1)')&&!selectors[app])return finish(true)
            if(observed!==d){
              observer?.disconnect()
              observed=d
              observer=new MutationObserver(check)
              observer.observe(d.body,{childList:true,subtree:true})
            }
            timer=setTimeout(check,300)
          }catch{finish(false)}
        }
        pane.check=check
        frame.addEventListener('load',check)
        timer=setTimeout(check,150)
      })
      // The pane can complete after the user has canceled the switch.
      pane.ready.catch(()=>{})
    }
    stage.append(frame)
    waitForApp()
    frame.addEventListener('load',()=>{
      try{
        const doc=frame.contentDocument
        if(!frame.inert&&doc?.body?.id==='body-login')reloadParent()
        else if(isLive(frame)&&!document.body.classList.contains('wp-switching'))invoke('resume',doc)
      }catch{}
    })
    panes.set(key,pane)
    return pane
  }
  function reveal(view,info,pane) {
    const frame=pane?.frame
    const target=frame?frame.contentWindow:window
    const nextKey=frame?pane.key:topKey
    activeKey=nextKey
    entry=view
    // Keep the previous surface on screen until the next is actually mounted.
    // The change below happens in one frame, without clearing the header or rail.
    if(topKey===moduleId&&frame)localView({app:'external',path:''})
    for(const cached of panes.values()) {
      if(cached.frame!==frame && !cached.frame.inert && cached.key===moduleId) {
        try{ cached.frame.contentWindow.showOneSpaceView?.({app:'external',path:''}) }catch{}
      }
      cached.frame.inert=cached.frame!==frame
      cached.frame.classList.toggle('wp-shown',cached.frame===frame)
    }
    const original=mainContent()
    if(original)original.inert=!!frame
    document.body.classList.toggle('wp-overlaid',!!frame)
    stage.classList.toggle('wp-has-view',!!frame)
    if(nextKey===moduleId) {
      if(frame)target.showOneSpaceView?.(view)
      else localView(view)
    }
    if(nextKey==='beeflow_mail')selectMail(target,view)
    if(frame) {
      frame.title=info.name
      try{ target.dispatchEvent(new target.Event('resize')) }catch{}
    } else if(nextKey!==moduleId) {
      window.dispatchEvent(new Event('resize'))
    }
    mark(view)
    preload.pause()
  }
  // Keep the operation tied to this exact switch, including the cold iframe
  // path. A manual navigation (even to the same destination) changes token.
  function openSharedApp(app,signal){
    const info=apps.get(app)
    if(!allowShell||signal.aborted||!info||info.external||app===panelId||!local(info.href))return null
    const expected=token+1
    let done=false
    void go({app}).then(()=>{done=true},()=>{done=true})
    const valid=()=>!signal.aborted&&expected===token&&allowShell
    return {valid,ready:()=>valid()&&done&&entry?.app===app}
  }
  // A dismissed launcher or search popover should leave keyboard users in
  // the new workspace. Ignore delayed loads when focus has already moved.
  async function launch(input) {
    const trigger=document.activeElement
    const action=go(input)
    const expected=token
    await action
    requestAnimationFrame(()=>{
      if(expected!==token||entry?.app!==input.app||document.body.dataset.wpView!==input.app||
        (document.activeElement!==trigger&&document.activeElement!==document.body))return
      const frame=panes.get(activeKey)?.frame
      const doc=frame?frame.contentDocument:document
      if(!doc||doc.querySelector('dialog[open],[aria-modal=true]:not([hidden])'))return
      const main=[...doc.querySelectorAll('main[tabindex="-1"]')].find(el=>el.getClientRects().length)
      ;(main||frame)?.focus({preventScroll:true})
    })
  }
  async function go(input,fromHistory=false) {
    const view={app:input.app,path:String(input.path||''),original:!!input.original}
    if(input.app==='tasks' && input.path==='nieuw' && typeof input.draft?.title==='string') view.draft={title:input.draft.title.slice(0,512)}
    const info=apps.get(view.app)
    const run=beginSwitch()
    if(!info&&!view.original)return
    if(allowShell&&ready&&!assistant&&info?.id===panelId&&!directPanel){
      await ready
      if(run!==token)return
    }
    if(info?.id===panelId&&!directPanel&&invoke('open')){
      // Keep just one assistant and one pending composer, even when switching from
      // the dock to the full app. The document underneath never reloads.
      mark(view,true)
      if(!fromHistory)remember(view,input.replace)
      return
    }
    if(directPanel&&view.app===panelId)view.original=true
    // Files also owns documents opened directly from the start page. Return
    // to the active editor after a detour to Mail or another app. A second
    // click on Files still lets the user browse the current folder.
    const activeDocument=panes.get('document')
    if(!view.original&&view.app==='files'&&activeKey!=='document'&&hasEditor(activeDocument)){
      reveal(view,info,activeDocument)
      if(!fromHistory)remember(view,input.replace)
      return
    }
    if(view.original||info?.key===topKey) {
      reveal(view,info)
      if(!fromHistory)remember(view,input.replace)
      return
    }
    if(info.external){window.open(info.href,'_blank','noopener');return}
    const src=info.href
    if(!local(src))return
    if(!allowShell&&info.key!==moduleId){location.assign(src);return}
    let pane=panes.get(info.key)
    try {
      if(!pane?.mounted)waiting(info)
      if(!pane)pane=createPane(info,src)
      preload.take(pane)
      pane.frame.dataset.requested='true'
      if(!pane.mounted)await pane.ready
      if(run!==token)return
      if(!pane.frame.contentDocument?.body?.classList.contains('wp-pane'))throw new Error(t('Andere weergave'))
      reveal(view,info,pane)
      if(!fromHistory)remember(view,input.replace)
      stopWaiting()
    } catch {
      if(pane?.frame.inert) {
        pane.frame.remove()
        if(panes.get(info.key)===pane)panes.delete(info.key)
      }
      if(run===token)blocked(info)
    }
  }
  async function openDocument({url:href,verify}) {
    const url=local(href)
    if(!url||!links.files)return
    const info={...apps.get('files'),key:'document',href}
    const run=beginSwitch()
    waiting(info)
    // Keep Files at the original folder. Let the native editor handle unsaved
    // changes when replacing a document, while the start page stays visible.
    let pane=panes.get(info.key)
    let previous
    try {
      if(!pane&&verify){
        await usePreparedViewer({preload,panes,url,verify,user,current:()=>token===run})
        if(run!==token)return
        pane=panes.get(info.key)
      }
      if(pane?.opening&&pane.source===url.href)await pane.opening
      if(run!==token)return
      if(!pane) pane=createPane(info,href)
      else if(local(pane.source)?.href!==url.href || !hasEditor(pane)) {
        previous=pane.frame.contentDocument
        pane.frame.contentWindow.location.assign(href)
        pane.source=href
        pane.waitForApp(previous)
      }
      pane.frame.dataset.requested='true'
      await pane.ready
      if(run!==token)return
      reveal({app:'files',path:''},info,pane)
      remember({app:'files',path:''},false)
      stopWaiting()
    } catch {
      if(run!==token)return
      blocked(info)
      if(!pane)return
      if(previous && previous===pane.frame.contentDocument) {
        // The user may have declined an editor's beforeunload prompt.
        pane.source=null
        return
      }
      pane.frame.remove()
      panes.delete(info.key)
    }
  }
  // Delegate explicit, trusted document actions from the start page.
  window.addEventListener('wp:file',e=>{
    if(!allowShell||current!==moduleId||!local(e.detail?.url))return
    e.preventDefault()
    openDocument(e.detail)
  })
  let lastLocation=location.href
  const update=()=>{
    const view=read()
    const same=entry?.app===view.app&&entry?.path===view.path
    // The full panel view sits over the current editor. A Back action
    // restores that exact surface without replacing its iframe or draft.
    if(document.body.dataset.wpView===panelId&&view.app!==panelId&&same){
      lastLocation=location.href
      mark(entry)
      return
    }
    if(location.href===lastLocation&&view.app===document.body.dataset.wpView&&same)return
    lastLocation=location.href
    go(view,true)
  }
  window.addEventListener('popstate',update)
  window.addEventListener('hashchange',update)
  window.addEventListener('keydown',e=>{
    if(e.defaultPrevented||!e.ctrlKey||!e.shiftKey||e.altKey||!links.beeflow_mail)return
    if(e.code==='Digit1'||e.code==='Digit2') {
      e.preventDefault()
      go({app:e.code==='Digit1'?'mail':'calendar'})
    }
  })
  const initial=read()
  go(initial,true)
  // Replace old bookmarks in place. The frame keeps its native URL.
  if(routes.canonical||current===moduleId&&(initial.app===panelId||initial.app==='bookings'))remember(initial,true)
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true})
else setup()
