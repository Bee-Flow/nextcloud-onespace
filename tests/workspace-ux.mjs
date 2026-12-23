// SPDX-License-Identifier: AGPL-3.0-or-later
// Browser regression tests with both real entry points and no live Nextcloud.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { engine, launch } from './launch.mjs'
import { fileLookup } from './file-lookup.mjs'
import { dailyWork } from './daily-work.mjs'
import { unifiedPlanner } from './planner-unified.mjs'
import { plannerLauncher } from './planner-launcher.mjs'
import { build } from 'vite'
import vue from '@vitejs/plugin-vue'

const root=dirname(dirname(fileURLToPath(import.meta.url)))
const read=file=>readFileSync(join(root,file),'utf8')
const css=['layout','shell','topbar','home','tasks','planner','bookings'].map(name=>read('onespace/css/'+name+'.css')).join('\n')+
  '\nbody.wp-shell.wp-assistant-docked {--wp-dock:380px} ' // Test the workspace with any docked panel.
const english=Object.assign({},...Object.values(JSON.parse(read('onespace/translations/en.json'))))
async function bundle(name) {
  const [result]=await build({
    configFile:false,root,logLevel:'error',plugins:[vue()],
    define:{'process.env.NODE_ENV':JSON.stringify('production')},
    build:{write:false,lib:{entry:'src/'+name+'.js',name:'OneSpace',formats:['iife']}},
  })
  return result.output[0].code
}
const [layout,home]=await Promise.all(['layout','home'].map(bundle))
const browser=await launch()
const errors=[]
async function fixture(lang,width,dark,sample=false,time,pins) {
  const page=await browser.newPage({serviceWorkers:'block',viewport:{width,height:820},locale:lang,timezoneId:'Europe/Amsterdam',
    colorScheme:dark?'dark':'light',reducedMotion:'reduce'})
  if(time)await page.clock.setFixedTime(new Date(time))
  page.setDefaultTimeout(5000)
  page.on('pageerror',e=>errors.push(e.message))
  const body='<!doctype html><html lang="'+lang+'" data-locale="'+lang+'"><head data-requesttoken="test"><title>OneSpace</title><style>'+
    'html,body{height:100%;margin:0;overflow:hidden}*{box-sizing:border-box}#header{position:fixed;inset:0 0 auto;height:var(--header-height);display:flex}'+
    'body{--color-main-text:'+(dark?'#dedede':'#242424')+';--color-main-background:'+(dark?'#171717':'#fff')+'}'+css+
    '</style></head><body id="body-user" data-theme-'+(dark?'dark':'light')+'><header id="header"><div class="header-start"></div><div class="header-end"></div></header>'+
    '<div id="content"><div id="wp-workspace"></div></div></body></html>'
  const base='https://onespace.invalid/apps/onespace/'
  await page.route('**/*',route=>route.request().url()===base?route.fulfill({contentType:'text/html',body}):route.abort())
  if(sample)await page.route('https://onespace.invalid/apps/example/js/assistant.js?v=1.0',route=>route.fulfill({
    contentType:'text/javascript',
    body:`export const apiVersion=1
      export function connect(){
        return {change(){},open(){mock.opened++},draft(context){mock.draft=context},
          suspend(){},resume(){},setEnabled(){}}
      }`,
  }))
  await page.goto(base)
  await page.evaluate(({lang,messages})=>{
    window.OC={config:{modRewriteWorking:true}}
    window._oc_webroot=''
    window._nc_initial_state=new Map([
      ['#initial-state-onespace-home',{user:'test',name:'Test',creators:[],start:false,resume:true,compact:false}],
      ['#initial-state-onespace-navigation',{user:'test',current:'onespace',enabled:true,preload:false,apps:[],
        links:{onespace:'/apps/onespace/',files:'/apps/files/',calendar:'/apps/calendar/'}}],
      ['#initial-state-onespace-i18n',{language:lang,messages}],
    ])
    const xml=(href,props)=>new Response('<d:multistatus xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">'+
      '<d:response><d:href>'+href+'</d:href><d:propstat><d:prop>'+props+'</d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response></d:multistatus>',{status:207})
    const root='/remote.php/dav/calendars/test/'
    const mock=window.mock={writes:[],fail:false,discovery:0}
    const board={id:'atlas',title:'Project Atlas',role:'owner',owner:'test',version:1,color:'#1463c8',
      people:[],members:[],labels:[],sprints:[],lists:[{id:'todo',title:'Te doen',color:'#1463c8'}],
      cards:[{id:'one',number:1,type:'task',title:'Review',status:'todo',list:'todo',priority:'normal',
        labels:[],assignees:[],depends:[],checks:[],comments:[],attachments:[]}]}
    const booking={id:1,name:'Kennismaking',length:1800,increment:1800,token:'example',targetCalendarUri:'personal',
      availability:{timezoneId:'Europe/Amsterdam',slots:{MO:[{start:1705305600,end:1705334400}]}}}
    window.fetch=async(path,options={})=>{
      const url=new URL(path,location.href)
      if(url.pathname.endsWith('/items/recent'))return Response.json({items:[{
        id:1,name:'Roadmap.txt',path:'/Roadmap.txt',size:256,mtime:1000000000,etag:'123',favorite:false,
      }]})
      if(url.pathname.endsWith('/layout')&&options.method==='PUT'){
        mock.settings=JSON.parse(options.body)
        await new Promise(resolve=>{mock.resume=resolve})
        return Response.json({})
      }
      if(url.searchParams.get('assigned')==='1')return Response.json({boards:[]})
      if(url.pathname.endsWith('/planner/boards'))return Response.json({boards:[board]})
      if(url.pathname.endsWith('/planner/boards/atlas')&&options.method==='GET'){
        return mock.revoked?new Response('{}',{status:403}):Response.json({board})
      }
      if(url.pathname.endsWith('/appointment_configs')){
        return mock.revoked?new Response('{}',{status:403}):Response.json({status:'success',data:[booking]})
      }
      if(url.pathname.endsWith('/slots'))return Response.json({status:'success',data:[]})
      const list=root+(mock.moved?'another':'personal')+'/'
      if(options.method==='PUT'&&url.pathname.startsWith(list)&&options.headers['If-None-Match']==='*'){
        mock.quick=options.body
        await new Promise(resolve=>{mock.finishQuick=resolve})
        return new Response(null,{status:201})
      }
      if(options.method==='PROPFIND'){
        mock.discovery++
        if(mock.fail)return new Response('{}',{status:403})
        return xml(list,'<d:resourcetype><c:calendar/></d:resourcetype><d:displayname>Project</d:displayname>'+
          '<c:supported-calendar-component-set><c:comp name="VTODO"/><c:comp name="VEVENT"/></c:supported-calendar-component-set>'+
          '<d:current-user-privilege-set><d:privilege><d:write/></d:privilege></d:current-user-privilege-set>')
      }
      if(options.method==='REPORT')return xml(list+'task.ics','<d:getetag>"1"</d:getetag><c:calendar-data>'+
        ['BEGIN:VCALENDAR','VERSION:2.0','BEGIN:VTODO','UID:task','SUMMARY:Rapport','END:VTODO','END:VCALENDAR',''].join('\r\n')+'</c:calendar-data>')
      mock.writes.push([options.method,url.pathname])
      return new Response('{}',{status:403})
    }
    window.navigate=app=>window.dispatchEvent(new CustomEvent('wp:navigate',{cancelable:true,detail:{app}}))
  },{lang,messages:lang==='nl'?{}:english})
  if(sample)await page.evaluate(()=>{
    const state=window._nc_initial_state.get('#initial-state-onespace-navigation')
    for(const id of ['example','assistant']){
      const href='/apps/'+id+'/'
      state.apps.push({id,app:id,name:id,href})
      state.links[id]=href
    }
    state.panel={id:'example',alias:'helper',name:'Voorbeeld',provider:'example',
      icon:'/apps/example/icon.svg',script:'/apps/example/js/assistant.js?v=1.0',
      actions:{file:'Voorbeeldactie voor bestanden'}}
    window.mock.opened=0
  })
  if(pins)await page.evaluate(ids=>localStorage.setItem('wp-pinned::test',JSON.stringify(ids)),pins)
  await page.addScriptTag({content:layout})
  await page.addScriptTag({content:home})
  await page.locator('.wp-table').waitFor()
  return page
}

try {
  const dates=await fixture('en',1180,false)
  await dates.route('https://onespace.invalid/apps/calendar/**',route=>route.fulfill({
    contentType:'text/html',body:'<!doctype html><body id="body-user" class="wp-pane" data-wp-app="calendar"><main id="content-vue">Calendar</main></body>',
  }))
  const openDate=async path=>dates.evaluate(path=>window.dispatchEvent(new CustomEvent('wp:navigate',{cancelable:true,detail:{app:'calendar',path}})),path)
  // Start with an in-flight root and redirect before it mounts, as with preloading.
  await dates.evaluate(()=>{
    navigate('calendar')
    window.dispatchEvent(new CustomEvent('wp:navigate',{cancelable:true,detail:{app:'calendar',path:'week/2026-12-16'}}))
  })
  const visibleDate=async path=>dates.waitForFunction(path=>document.querySelector('iframe[data-wp-pane=calendar]:not([inert])')?.contentDocument?.location.pathname==='/apps/calendar/'+path,path)
  await visibleDate('timeGridWeek/2026-12-16')
  await dates.waitForTimeout(1000) // The delayed loading banner must stay dismissed after 900 ms.
  assert.equal(await dates.locator('#wp-wait').isVisible(),false)
  await dates.evaluate(()=>navigate('home'))
  await openDate('dag/2026-12-20')
  await visibleDate('timeGridDay/2026-12-20')
  await dates.evaluate(()=>{
    document.querySelector('iframe[data-wp-pane=calendar]').contentWindow.history.replaceState({},'','/apps/calendar/timeGridDay/2026-12-20/edit/full/1/next')
    navigate('home')
  })
  await openDate('week/2026-12-23')
  await dates.locator('#wp-wait.wp-wait-error').waitFor()
  assert.ok(dates.frames().some(frame=>frame.url().endsWith('/edit/full/1/next')))
  assert.ok((await dates.locator('#wp-wait a').getAttribute('href')).endsWith('/timeGridWeek/2026-12-23'))
  await dates.close()
  console.log('✓ '+engine+' · Calendar date links, reused pane and open editor protection')
  await plannerLauncher(fixture)
  console.log('✓ '+engine+' · Planner shortcuts, old pins, draft resume and quick commands')
  await fileLookup(fixture)
  console.log('✓ '+engine+' · File lookup, cancellation, pagination and retry')
  await unifiedPlanner(fixture)
  console.log('✓ '+engine+' · Combined Planner, task links, permissions, My day and sprints')
  await dailyWork(fixture)
  console.log('✓ '+engine+' · My day, concurrent calendars, access changes, linked file drafts and keyboard filters')
  for(const [lang,width,dark] of [['nl',390,false],['en',320,true]]) {
    const page=await fixture(lang,width,dark)
    const field=page.locator('#onespace-home dialog input[type=checkbox]')
    const themes=page.locator('#onespace-home dialog input[name="wp-theme"]')
    const currentTheme=()=>page.locator('body').getAttribute('data-wp-theme')
    await page.locator('.wp-mobile-settings').click()
    assert.equal(await themes.count(),6)
    assert.equal(await themes.first().isChecked(),true)
    await themes.first().press('ArrowRight')
    assert.equal(await currentTheme(),'lagoon')
    await page.keyboard.press('Escape')
    await page.waitForFunction(()=>!document.body.dataset.wpTheme)
    assert.equal(await page.evaluate(()=>mock.settings),undefined)
    await page.locator('.wp-mobile-settings').click()
    await page.locator('label[data-palette=forest]').click()
    assert.equal(await currentTheme(),'forest')
    await field.nth(2).check()
    await page.locator('#onespace-home dialog button[type=submit]').click()
    await page.waitForFunction(()=>!!mock.resume)
    assert.equal(await page.evaluate(()=>mock.settings.compact),true)
    assert.equal(await page.evaluate(()=>mock.settings.theme),'forest')
    assert.equal(await field.count(),5)
    assert.equal(await page.locator('#onespace-home dialog input:enabled').count(),0)
    await page.evaluate(()=>mock.resume())
    await page.locator('.wp-table.wp-compact').waitFor()
    await page.locator('.wp-mobile-settings').click()
    assert.equal(await page.locator('input[value=forest]').isChecked(),true)
    await page.locator('label[data-palette=ocean]').click()
    assert.equal(await currentTheme(),null)
    await page.keyboard.press('Escape')
    await page.waitForFunction(()=>document.body.dataset.wpTheme==='forest')

    await page.evaluate(()=>navigate('tasks'))
    const main=page.locator('#wp-tasks')
    await main.locator('.wt-row').waitFor()
    const menu=main.locator('.wt-heading .wt-mobile')
    const focused=selector=>page.evaluate(sel=>document.activeElement.matches(sel),selector)
    await menu.press('Enter')
    assert.equal(await menu.getAttribute('aria-expanded'),'true')
    assert.ok(await focused('.wt-sidebar button'))
    assert.equal(await main.locator('.wt-surface').evaluate(el=>el.inert),true)
    await page.keyboard.press('Tab')
    assert.ok(await focused('.wt-sidebar button'))
    await page.keyboard.press('Escape')
    assert.ok(await focused('.wt-heading .wt-mobile'))
    assert.equal(await menu.getAttribute('aria-expanded'),'false')
    await menu.click()
    await page.setViewportSize({width:1150,height:820})
    await page.waitForFunction(()=>!document.querySelector('.wt-surface').inert)
    await page.setViewportSize({width:1280,height:820})
    await page.evaluate(()=>document.body.classList.add('wp-assistant-docked'))
    await menu.press('Enter')
    assert.ok(await focused('.wt-sidebar button'))
    await page.evaluate(()=>document.body.classList.remove('wp-assistant-docked'))
    await page.waitForFunction(()=>!document.querySelector('.wt-surface').inert)

    // The drawer can open and its dock disappear between two paint cycles.
    // Start from desktop, where the menu toggle has no layout box.
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
    const wasOpen=await page.evaluate(async()=>{
      document.body.classList.add('wp-assistant-docked')
      document.querySelector('.wt-heading .wt-mobile').click()
      await Promise.resolve()
      const open=document.querySelector('.wt-surface').inert
      document.body.classList.remove('wp-assistant-docked')
      return open
    })
    assert.equal(wasOpen,true)
    await page.waitForFunction(()=>!document.querySelector('.wt-surface').inert)
    await page.setViewportSize({width,height:820})
    await main.locator('.wt-sidebar').waitFor({state:'hidden'})

    const editor=main.locator('.wt-editor')
    const title=editor.locator('[data-wt-field=title]')
    await main.locator('.wt-new-task').click()
    if(dark)assert.equal(await editor.locator('input[type=date]').first().evaluate(el=>getComputedStyle(el).colorScheme),'dark')
    await title.fill('Nog niet opgeslagen')
    await page.evaluate(()=>navigate('home'))
    await editor.waitFor({state:'hidden'})
    assert.equal(await page.locator('dialog[open]').count(),0)
    await page.evaluate(()=>navigate('tasks'))
    await title.waitFor()
    assert.equal(await title.inputValue(),'Nog niet opgeslagen')
    await page.evaluate(()=>{navigate('home');mock.moved=true})
    await editor.waitFor({state:'hidden'})
    await page.evaluate(()=>navigate('tasks'))
    await editor.locator('.wt-form-error').waitFor()
    assert.equal(await editor.locator('button[type=submit]').isDisabled(),true)
    assert.equal(await title.inputValue(),'Nog niet opgeslagen')
    page.once('dialog',dialog=>dialog.accept())
    await page.keyboard.press('Escape')
    await editor.waitFor({state:'detached'})

    // An editable draft based on a revoked source must not retain its contents.
    await main.locator('.wt-open').click()
    await editor.locator('textarea').fill('Review')
    await page.evaluate(()=>{navigate('home');mock.fail=true})
    await editor.waitFor({state:'hidden'})
    await page.evaluate(()=>navigate('tasks'))
    await main.locator('.wt-error').waitFor()
    await editor.waitFor({state:'detached'})
    assert.equal(await main.locator('.wt-empty h3,.wt-quick').count(),0)
    assert.equal(await main.locator('.wt-new-task').isDisabled(),true)
    await page.evaluate(()=>{mock.fail=false})
    await main.getByRole('button',{name:lang==='nl'?'Opnieuw proberen':'Try again'}).click()
    await main.locator('.wt-row').waitFor()
    const quick=main.locator('.wt-quick input')
    await quick.fill('Eerste taak')
    await quick.press('Enter')
    await page.waitForFunction(()=>!!mock.finishQuick)
    await quick.fill('Tweede taak')
    await page.evaluate(()=>mock.finishQuick())
    await main.locator('.wt-notice:not(.wt-problem)').waitFor()
    assert.match(await page.evaluate(()=>mock.quick),/SUMMARY:Eerste taak/)
    assert.equal(await quick.inputValue(),'Tweede taak')

    await page.evaluate(()=>navigate('planner'))
    await page.locator('.pl-card-title button').click()
    const card=page.locator('[data-pl-field=title]')
    if(dark)assert.equal(await page.locator('[data-pl-field=start]').evaluate(el=>getComputedStyle(el).colorScheme),'dark')
    await card.fill('Nog niet opgeslagen')
    await page.evaluate(()=>navigate('home'))
    await card.waitFor({state:'hidden'})
    await page.evaluate(()=>navigate('planner'))
    await card.waitFor()
    assert.equal(await card.inputValue(),'Nog niet opgeslagen')
    assert.equal(new URL(page.url()).hash,'#/planner/atlas/kaart/one')
    await page.evaluate(()=>{navigate('home');mock.revoked=true})
    await card.waitFor({state:'hidden'})
    await page.evaluate(()=>navigate('planner'))
    await page.locator('.pl-welcome h2').waitFor()
    assert.equal(await card.count(),0)

    await page.evaluate(()=>{mock.revoked=false;navigate('bookings')})
    await page.locator('.bk-detail').waitFor()
    const refresh=page.locator('.bk-heading .bk-icon')
    await page.evaluate(()=>{mock.revoked=true})
    await refresh.click()
    await page.locator('.bk-alert').waitFor()
    assert.equal(await page.locator('.bk-detail').count(),0)
    assert.equal(await page.locator('.bk-heading .bk-primary').isDisabled(),true)
    await page.evaluate(()=>{mock.revoked=false})
    await refresh.click()
    await page.locator('.bk-detail').waitFor()
    const bookingName=page.locator('.bk-fields input[type=text]').first()
    await page.locator('.bk-heading .bk-primary').click()
    await bookingName.waitFor()
    await page.locator('.bk-edit .bk-heading .bk-icon').click()
    await page.locator('.bk-detail').waitFor()
    const requestNew=async()=>{
      await page.evaluate(()=>navigate('home'))
      await bookingName.waitFor({state:'hidden'})
      await page.evaluate(()=>window.dispatchEvent(new CustomEvent('wp:navigate',{cancelable:true,detail:{app:'bookings',path:'nieuw'}})))
    }
    await page.locator('.bk-detail .bk-actions > button:nth-child(2)').first().click()
    await bookingName.fill('Unsaved draft')
    await requestNew()
    const discard=page.locator('.bk-edit dialog[open]')
    await discard.waitFor()
    await page.keyboard.press('Escape')
    await discard.waitFor({state:'hidden'})
    assert.equal(await bookingName.inputValue(),'Unsaved draft')
    assert.equal(new URL(page.url()).hash,'#/calendar/bookings/1')
    await requestNew()
    await discard.locator('.bk-delete').click()
    await page.waitForFunction(()=>document.querySelector('.bk-fields input[type=text]')?.value==='')
    assert.equal(new URL(page.url()).hash,'#/calendar/bookings/nieuw')
    await bookingName.fill('Kennismaking')
    await page.setViewportSize({width:320,height:820})
    await page.locator('.bk-footer .bk-primary').click()
    // At 320 px whole words should fit without orphaning their last letter.
    const steps=page.locator('.bk-steps')
    assert.ok(await steps.evaluate(nav=>nav.scrollWidth<=nav.clientWidth&&[...nav.children].slice(0,2).every(button=>{
      const text=document.createRange()
      text.selectNodeContents(button.lastChild)
      return text.getClientRects().length===1
    })))
    const day=page.locator('.bk-window').first()
    if(dark)assert.equal(await day.locator('input[type=time]').first().evaluate(el=>getComputedStyle(el).colorScheme),'dark')
    await day.locator('.bk-range button').press('Enter')
    assert.ok(await focused('.bk-range:nth-child(2) input:first-child'))
    await day.locator('.bk-range').last().locator('button').first().press('Enter')
    assert.ok(await focused('.bk-range:only-child input:first-child'))
    assert.deepEqual(await page.evaluate(()=>mock.writes),[])
    await page.close()
  }
  // A separately installed panel must work without any particular provider.
  // Registering it must not remove another app from the user's catalogue.
  const example=await fixture('nl',1380,false,true)
  await example.waitForFunction(()=>window.oneSpaceHost.assistantReady)
  await example.locator('#wp-rail .wp-all').click()
  const launcher=example.locator('#wp-launcher')
  for(const id of ['assistant','example']){
    assert.equal(await launcher.locator('[data-app="'+id+'"]').count(),1,id)
  }
  await example.keyboard.press('Escape')
  await example.getByRole('button',{name:'Meer opties voor Roadmap.txt'}).click()
  await example.getByRole('button',{name:'Voorbeeldactie voor bestanden'}).click()
  const context=await example.evaluate(()=>mock.draft)
  assert.equal(context.kind,'file')
  assert.equal(context.title,'Roadmap.txt')
  assert.ok(context.href.endsWith('/f/1'))
  await example.evaluate(()=>navigate('example'))
  await example.waitForFunction(()=>mock.opened===1)
  assert.equal(new URL(example.url()).hash,'#/helper')
  await example.close()
  console.log('✓ '+engine+' · Separate preview pane, file actions, native route and other apps')
  assert.deepEqual(errors,[])
  console.log('✓ '+engine+' · Appearance, mobile task menu, draft retention, access loss and time slots in Dutch and English')
} finally { await browser.close() }
