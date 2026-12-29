// SPDX-License-Identifier: AGPL-3.0-or-later
// Exercise native navigation without a running Nextcloud or network access.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import { engine, launch } from './launch.mjs'
import {build} from 'vite'

const root=fileURLToPath(new URL('../',import.meta.url))
const [bundle]=await build({
  configFile:false,root,logLevel:'error',build:{write:false,
    lib:{entry:'src/shell/native.js',name:'Native',formats:['iife']}},
})
const css=['layout','shell','apps'].map(name=>readFileSync(root+'onespace/css/'+name+'.css','utf8')).join('\n')
const browser=await launch()
const errors=[]
async function fixture(current,markup) {
  const page=await browser.newPage({viewport:{width:320,height:680},serviceWorkers:'block'})
  page.setDefaultTimeout(4000)
  page.on('pageerror',error=>errors.push(error.message))
  const url='https://onespace.invalid/apps/'+current+'/'
  const body='<!doctype html><html lang="nl" data-locale="nl-NL"><head><style>'+css+
    'body{margin:0;--color-main-text:#242424;--color-main-background:white}.app-navigation--closed{display:none}'+
    '</style></head><body class="wp-modern"><div id="content"></div></body></html>'
  await page.route('**/*',route=>route.request().url()===url?route.fulfill({contentType:'text/html',body}):route.abort())
  await page.goto(url)
  await page.addScriptTag({content:bundle.output[0].code})
  await page.evaluate(({current,markup})=>{
    const panel={provider:'example',id:'example',alias:'example',name:'Assistant',
      script:'/apps/example/js/assistant.js?v=1.0',icon:'/apps/example/icon.svg',actions:{calendar:'Calendar',mail:'Mail'}}
    const links={onespace:'/apps/onespace/',calendar:'/apps/calendar/',example:'/apps/example/'}
    window.visits=[]
    window.addEventListener('wp:navigate',e=>visits.push([e.detail.app,e.detail.path]))
    Native.connectNative({current,links,panel,apps:[{id:panel.id,app:panel.provider,href:links.example}]},true)
    // The Vue applications mount their own toolbar after the shell is ready.
    document.querySelector('#content').innerHTML=markup
  },{current,markup})
  await page.locator('.wp-calendar-switch').waitFor()
  return page
}

try {
  const page=await fixture('calendar','<div class="app-calendar"><div class="app-navigation">'+
    '<header class="app-navigation-header"><div class="app-navigation-header__filter"><input type="search"></div>'+
    '<div class="datepicker-button-section"><button aria-label="Vorige week"></button><input value="Week 51">'+
    '<button aria-label="Volgende week"></button></div><div class="new-event-today-view-section"></div></header>'+
    '<div class="appointment-config-list">Old schedules</div></div><main class="calendar-wrapper">'+
    '<table class="fc-timeGridWeek-view"><tr><th class="fc-col-header-cell" data-date="2026-12-16">'+
    '<a class="fc-col-header-cell-cushion">wo. 16-12-2026</a></th></tr></table></main></div>')
  const header=page.locator('.app-navigation-header')
  assert.equal(await header.locator('.wp-calendar-switch [aria-current=page]').innerText(),'Agenda')
  assert.equal(await page.locator('.wp-assistant-action').count(),0)
  assert.equal(await page.locator('.appointment-config-list').isVisible(),false)
  assert.equal(await page.locator('.fc-col-header-cell-cushion').getAttribute('data-wp-day'),'16')
  await header.getByRole('button',{name:'Afspraaklinks'}).press('Enter')
  await page.evaluate(()=>{
    document.querySelector('.datepicker-button-section button:last-child').onclick=()=>{
      document.querySelector('.datepicker-button-section input').setAttribute('value','Week 52')
    }
    document.querySelector('.app-navigation').classList.add('app-navigation--closed')
  })
  const grid=page.locator('.calendar-wrapper')
  const bookings=grid.getByRole('button',{name:'Afspraaklinks'})
  await bookings.waitFor()
  assert.ok(await bookings.evaluate(el=>document.activeElement===el),'Calendar switch loses focus when the drawer closes')
  await grid.getByRole('button',{name:'Volgende week'}).click()
  assert.equal(await grid.locator('.wp-calendar-period span').innerText(),'Week 52')
  await page.evaluate(()=>{
    const picker=document.querySelector('.datepicker-button-section')
    const replacement=picker.cloneNode(true)
    replacement.querySelector('input').value='Week 1'
    replacement.querySelector('button:last-child').onclick=()=>{replacement.querySelector('input').value='Week 2'}
    picker.replaceWith(replacement)
    const event=document.createElement('button')
    event.className='new-event'
    event.onclick=()=>window.eventsCreated=(window.eventsCreated||0)+1
    document.querySelector('.new-event-today-view-section').append(event)
  })
  await grid.getByText('Week 1').waitFor()
  assert.ok(await grid.getByRole('button',{name:'Volgende week'}).evaluate(el=>document.activeElement===el),
    'Calendar period navigation loses focus when its native picker is replaced')
  await grid.getByRole('button',{name:'Volgende week'}).click()
  await grid.getByText('Week 2').waitFor()
  const make=grid.getByRole('button',{name:'Nieuw maken'})
  await make.press('Enter')
  const event=grid.getByRole('button',{name:'Nieuwe afspraak',exact:true})
  await event.press('Escape')
  assert.ok(await make.evaluate(el=>document.activeElement===el))
  await make.click()
  if(process.env.MAIL_SHOTS)await page.screenshot({path:process.env.MAIL_SHOTS+'/calendar.png'})
  if(engine==='chromium'){
    await page.addScriptTag({path:'node_modules/axe-core/axe.min.js'})
    assert.deepEqual(await page.evaluate(async ()=>(await axe.run(document.querySelector('.wp-calendar-tools'))).violations.map(v=>v.id)),[])
  }
  await event.click()
  assert.equal(await page.evaluate(()=>window.eventsCreated),1)
  await make.click()
  await grid.getByRole('button',{name:'Afspraaklink maken'}).press('Enter')
  assert.deepEqual(await page.evaluate(()=>visits),[['bookings',''],['bookings','nieuw']])
  assert.ok(await grid.locator('.wp-calendar-switch').evaluate(el=>el.scrollWidth<=el.clientWidth))
  await grid.getByRole('button',{name:'Volgende week'}).focus()
  await page.evaluate(()=>{
    document.querySelector('.app-navigation').classList.remove('app-navigation--closed')
    document.querySelector('.new-event-today-view-section').replaceWith(document.createElement('div'))
    document.querySelector('.app-navigation-header').insertAdjacentHTML('beforeend','<div class="new-event-today-view-section"></div>')
  })
  await header.locator('.wp-calendar-switch').waitFor()
  assert.ok(await header.getByRole('button',{name:'Afspraaklinks'}).evaluate(el=>document.activeElement===el),
    'Calendar switch takes focus when the period arrows are hidden in the drawer')
  assert.equal(await page.locator('.wp-calendar-switch').count(),1)
  await page.close()

  for(const current of ['beeflow_mail','beeflow_agenda']) {
    const combined=current==='beeflow_mail'
    const custom=await fixture(current,(combined?'<div id="beeflow-mail"><div class="lees"><div class="lees__kop"></div></div>'+
      '<div class="schil__weergave--agenda">':'<div id="beeflow-agenda">')+
      '<div class="app-navigation"><div class="zij"><button class="zij__nieuw">Nieuw</button></div></div>'+
      '<div class="hoofd"></div></div>'+(combined?'</div>':''))
    assert.equal(await custom.locator('.zij .wp-assistant-action').count(),0)
    if(combined)assert.equal(await custom.locator('.lees .wp-assistant-action').count(),1)
    await custom.locator('.zij .wp-action-bookings').click()
    await custom.locator('.app-navigation').evaluate(el=>el.classList.add('app-navigation--closed'))
    await custom.locator('.hoofd .wp-calendar-bookings').click()
    assert.deepEqual(await custom.evaluate(()=>visits),[['bookings','nieuw'],['bookings','']])
    await custom.close()
  }
  assert.deepEqual(errors,[])
  console.log('Passed · Calendar and booking links, narrow screens, rebuilt navigation and alternative calendars')
} finally {await browser.close()}
