// SPDX-License-Identifier: AGPL-3.0-or-later
import {t} from './i18n.js'
import {panelEntry} from './workspace-panel'
import mark from '../onespace/img/mark.svg?raw'
import sprite from '../onespace/img/apps.svg?raw'

export const moduleId = 'onespace'
export const node = (tag, cls, text) => {
  const el=document.createElement(tag)
  if (cls) el.className=cls
  if (text) el.textContent=text
  return el
}
export function local(value) {
  try {
    const url = new URL(value,location.href)
    return url.origin === location.origin && !url.username && !url.password ? url : null
  } catch { return null }
}
export function setupIcons() {
  const brand = mark.replace(/<svg [^>]+>/,'<symbol id="brand" viewBox="0 0 1000 1000">').replace('</svg>','</symbol>')
  const source = sprite.replace('</svg>',brand+'</svg>').replaceAll('id="', 'id="wp-icon-').replaceAll('url(#', 'url(#wp-icon-')
  const icons = new DOMParser().parseFromString(source, 'image/svg+xml').documentElement
  icons.setAttribute('aria-hidden', 'true')
  icons.setAttribute('width','0')
  icons.setAttribute('height','0')
  icons.style.position='absolute'
  document.body.append(icons)
}
export function icon(name) {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('aria-hidden','true')
  const use=document.createElementNS(svg.namespaceURI,'use')
  use.setAttribute('href','#wp-icon-'+name)
  svg.append(use)
  return svg
}
export function button(text, symbol, cls, title) {
  const btn = node('button',cls)
  btn.type='button'
  if (symbol) btn.append(icon(symbol))
  if (text) btn.append(text)
  if (title) {btn.title=title;btn.setAttribute('aria-label',title)}
  return btn
}

export function catalogue(state) {
  const {apps,links}=state
  const panel=panelEntry(state)
  const result=new Map()
  const main=links[moduleId]
  const add=(id,name,symbol,href,key=id,other={})=>{
    if(!href)return
    let url
    try {url=new URL(href,location.href)}catch {return}
    if (!['http:','https:'].includes(url.protocol)) return
    const external=!local(href)||!!other.newtab
    result.set(id,{id,name,symbol,href,key,external,icon:other.icon,assistant:id===panel?.id,parent:other.parent})
  }
  add('home',t('Start'),'home',main,moduleId)
  add('files',t('Bestanden'),'files',links.files)
  const office=links.beeflow_mail
  add('mail',t('Mail'),'mail',office?office+'#/mail':links.mail,office?'beeflow_mail':'mail')
  add('calendar',t('Agenda'),'calendar',office?office+'#/agenda':(links.beeflow_agenda||links.calendar),office?'beeflow_mail':(links.beeflow_agenda?'beeflow_agenda':'calendar'))
  add('planner',t('Planner'),'planner',main+'#/planner',moduleId)
  add('tasks',t('Mijn taken'),'tasks',main+'#/tasks',moduleId)
  add('spreed',t('Talk'),'talk',links.spreed)
  if(links.calendar) add('bookings',t('Afspraaklinks'),'bookings',main+'#/calendar/bookings',moduleId,{parent:'calendar'})
  add('contacts',t('Personen'),'contacts',links.contacts)
  add('notes',t('Notities'),'notes',links.notes)
  for(const entry of apps||[]) {
    if (result.has(entry.id) || [moduleId,'deck','beeflow_mail','beeflow_agenda'].includes(entry.id)) continue
    if(entry.id===panel?.id){
      add(panel.id,panel.name,'',panel.href,panel.id,panel)
      continue
    }
    const symbol=['office','activity','dashboard','photos','circles'].includes(entry.id)?entry.id:''
    add(entry.id,entry.name,symbol,entry.href,entry.id,entry)
  }
  return result
}

export function launcher(header, apps, user, go) {
  setupIcons()
  const top = node('div','wp-top')
  const menu = button(null,'waffle','wp-waffle',t('Appkiezer openen'))
  const brand = node('a','wp-brand')
  brand.href=apps.get('home').href
  brand.dataset.app='home'
  brand.setAttribute('aria-label',t('OneSpace · Start'))
  brand.title='OneSpace'
  brand.append(icon('brand'),node('span','','OneSpace'))
  const currentLabel=node('span','wp-current')
  top.append(menu,brand,currentLabel)
  header.prepend(top)
  for(const el of header.querySelectorAll('#nextcloud,#header-start__appmenu,.app-menu')) {
    if(!top.contains(el)) el.inert=true
  }

  const rail = node('nav')
  rail.id='wp-rail'
  rail.setAttribute('aria-label',t('Snel naar'))
  const shortcuts=node('div','wp-pinned')
  const more=button(t('Alle apps'),'grid','wp-all')
  const prefs=node('a','wp-preferences')
  prefs.append(icon('settings'),t('Weergave'))
  prefs.href=apps.get('home').href+'#weergave'
  prefs.addEventListener('click',event=>{
    if (!modified(event)) {event.preventDefault();go('home','weergave')}
  })
  rail.append(shortcuts,more,prefs)
  document.querySelector('#header').after(rail)

  const panel=node('dialog')
  panel.id='wp-launcher'
  panel.setAttribute('aria-label',t('Apps van OneSpace'))
  const close=button(null,'close','wp-panel-close',t('Sluiten'))
  const heading=node('div','wp-panel-title')
  heading.append(node('h2','',t('Alle apps')),close)
  const field=node('label','wp-appsearch')
  const search=node('input')
  search.type='search'
  search.autocomplete='off'
  search.placeholder=t('Een app zoeken')
  search.setAttribute('aria-label',t('Een app zoeken'))
  field.append(icon('search'),search)
  const choices=node('div','wp-choices')
  const footer=node('div','wp-panel-foot')
  const reset=button(t('Standaard herstellen'),null,'wp-restore')
  footer.append(node('span','',t('Vastzetten in de appbalk')), reset)
  panel.append(heading,field,choices,footer)
  document.body.append(panel)
  const assistant=[...apps.values()].find(app=>app.assistant)?.id
  const defaults=['files','mail','calendar','planner','tasks','spreed','contacts','notes',assistant].filter(id=>apps.has(id))
  const storage='wp-pinned:'+location.pathname.split('/apps/')[0]+':'+user
  let pins=defaults.slice()
  try {
    const list=JSON.parse(localStorage.getItem(storage))
    if(Array.isArray(list))pins=[...new Set(list.map(id=>apps.get(id)?.parent||id))].filter(id=>id!=='home'&&apps.has(id))
  } catch { /* No persistent storage in a private window. */ }
  let active='', unread=''
  function setCurrent(id) {
    active=id
    const entry=apps.get(id)
    currentLabel.textContent=id==='home'?'':entry?.name||''
    for(const el of [...shortcuts.children,...choices.querySelectorAll('a')]) {
      if(el.dataset.app===id)el.setAttribute('aria-current','page')
      else el.removeAttribute('aria-current')
    }
    const mobile=shortcuts.querySelectorAll('a')
    const visible=[...mobile].slice(0,4)
    if(!visible.some(x=>x.dataset.app===id)&&mobile.length>4) {
      const match=[...mobile].find(x=>x.dataset.app===id)
      if(match)visible[3]=match
    }
    mobile.forEach(a=>a.classList.toggle('wp-mobile-pin',visible.includes(a)))
  }
  function showUnread(count) {
    unread=count
    for(const el of [...shortcuts.querySelectorAll('[data-app=mail]'),...choices.querySelectorAll('[data-app=mail]')]) {
      if(count) { el.dataset.count=count; el.setAttribute('aria-label',t('Mail, {count} ongelezen',{count})) }
      else { delete el.dataset.count; el.removeAttribute('aria-label') }
    }
  }
  function modified(e) {return e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button}
  function activate(event){
    const link=event.target.closest('a[data-app]')
    const info=apps.get(link?.dataset.app)
    if (!info||modified(event)||info.external) return
    event.preventDefault()
    const fromLauncher=panel.open
    if(fromLauncher)panel.close()
    go(info.id,'',fromLauncher)
  }
  for(const root of [top,shortcuts,choices])root.addEventListener('click',activate)
  function link(entry) {
    const a=node('a','wp-shortcut')
    a.href=entry.href
    a.dataset.app=entry.id
    if(entry.external){ a.target='_blank'; a.rel='noopener noreferrer' }
    let image=icon(entry.symbol||'grid')
    if(!entry.symbol&&entry.icon&&local(entry.icon)) {
      image=node('img',entry.assistant?'wp-assistant-logo':'wp-custom-icon')
      image.src=entry.icon
      image.alt=''
    }
    a.append(image,node('span','',entry.name))
    a.title=entry.name
    return a
  }
  function drawRail(){
    shortcuts.replaceChildren(...['home',...pins].map(id=>link(apps.get(id))))
    setCurrent(active)
    showUnread(unread)
  }
  function save() {
    try { localStorage.setItem(storage,JSON.stringify(pins)) } catch {}
    drawRail()
    draw()
  }
  function draw() {
    const term=search.value.toLocaleLowerCase().trim()
    const matches=[...apps.values()].filter(app=>!app.parent&&(app.name+' '+({planner:'deck kanban sprint planning poker',tasks:'todo taken',calendar:'kalender calendar afspraaklinks afspraken vergadering boekingen bookings meeting plannen',spreed:'chat gesprekken'}[app.id]||'')).toLocaleLowerCase().includes(term))
    const tiles=matches.map(entry=>{
      const tile=node('div','wp-app-tile')
      tile.append(link(entry))
      if(entry.id!=='home'&&!entry.external){
        const pinned=pins.includes(entry.id)
        const pin=button(null,'pin','wp-pin',(pinned?t('Losmaken van appbalk'):t('Vastzetten in appbalk'))+' · '+entry.name)
        pin.setAttribute('aria-pressed',String(pinned))
        pin.dataset.pin=entry.id
        pin.addEventListener('click',()=>{
          pins=pinned?pins.filter(id=>id!==entry.id):[...pins,entry.id]
          save()
          ;[...choices.querySelectorAll('.wp-pin')].find(el=>el.dataset.pin===entry.id)?.focus()
        })
        tile.append(pin)
      }
      return tile
    })
    choices.replaceChildren(...tiles)
    if(!tiles.length)choices.append(node('p','',t('Geen apps gevonden.')))
    setCurrent(active)
    showUnread(unread)
  }
  function toggle() {
    if(panel.open){panel.close();return}
    search.value=''
    draw()
    panel.showModal()
    search.focus({preventScroll:true})
    for(const el of [more,menu])el.setAttribute('aria-expanded','true')
  }
  for(const btn of [more,menu]) {
    btn.setAttribute('aria-haspopup','dialog')
    btn.setAttribute('aria-expanded','false')
    btn.setAttribute('aria-controls',panel.id)
    btn.addEventListener('click',toggle)
  }
  close.addEventListener('click',()=>panel.close())
  panel.addEventListener('close',()=>{ for(const el of [more,menu])el.setAttribute('aria-expanded','false') })
  panel.addEventListener('click',e=>{
    if(e.target!==panel)return
    const rect=panel.getBoundingClientRect()
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)panel.close()
  })
  search.addEventListener('input',draw)
  panel.addEventListener('keydown',e=>{
    if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); panel.close(); return }
    const all=[...choices.querySelectorAll('a')]
    if (e.target===search && e.key==='Enter') {e.preventDefault();all[0]?.click();return}
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return
    if(e.target===search && e.key!=='ArrowDown')return
    e.preventDefault()
    const i=all.indexOf(document.activeElement)
    const columns=getComputedStyle(choices).gridTemplateColumns.split(' ').length
    const dir={ArrowUp:-columns,ArrowDown:columns,ArrowLeft:-1,ArrowRight:1}
    const next=i<0?0:i+dir[e.key]
    if(next<0)search.focus()
    else all[Math.min(next,all.length-1)]?.focus()
  })
  reset.addEventListener('click',()=>{pins=defaults.slice();save()})
  drawRail()
  return {setCurrent,showUnread,toggle,rail}
}
