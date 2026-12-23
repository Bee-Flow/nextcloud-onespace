// SPDX-License-Identifier: AGPL-3.0-or-later
// Exercise the real Planner components in an isolated OneSpace workspace.
// Playwright intercepts every request. No user account or server is involved.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import { engine, launch } from './launch.mjs'
import {build} from 'vite'
import vue from '@vitejs/plugin-vue'

const root=fileURLToPath(new URL('../',import.meta.url))
const read=path=>readFileSync(root+path,'utf8')
const [bundle]=await build({root,configFile:false,plugins:[vue(),{
  name:'planner-fixture',
  resolveId(id){if(id===root+'src/fixture.js')return root+'src/fixture.js'},
  load(id){if(id===root+'src/fixture.js')return `
    import {createApp,h,ref} from 'vue'
    import '@nextcloud/password-confirmation/style.css'
    import './extensions/styles.css'
    import ExtensionSettings from './extensions/ExtensionSettings.vue'
    import Planner from './planner/Planner.vue'
    const path=ref(window.fixturePlannerPath ?? 'atlas/bord')
    window.addEventListener('wp:navigate',e=>{e.preventDefault();path.value=e.detail.path})
    if(document.getElementById('onespace-extensions')) createApp(ExtensionSettings).mount('#onespace-extensions')
    else createApp({render:()=>h(Planner,{path:path.value,active:true})}).mount('#wp-workspace')`},
}],logLevel:'error',define:{'process.env.NODE_ENV':JSON.stringify('production')},
  build:{write:false,lib:{entry:'src/fixture.js',name:'OneSpacePlanner',formats:['iife']}}})
const font=readFileSync(root+'node_modules/@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2').toString('base64')
const fixtureCSS=bundle.output.find(asset=>asset.fileName.endsWith('.css'))?.source||''
const css=['layout','shell','tasks','planner'].map(name=>read('onespace/css/'+name+'.css')).concat(fixtureCSS).join('\n')
  .replace('../fonts/source-sans-3-latin-wght-normal.woff2','data:font/woff2;base64,'+font)
const english=Object.assign({},...Object.values(JSON.parse(read('onespace/translations/en.json'))))
const browser=await launch()
const url='https://onespace.invalid/apps/onespace/'
const errors=[],requests=[]
const today=offset=>new Date(Date.now()+offset*86400000).toISOString().slice(0,10)
const team=['Lotte de Boer','Sanne de Vries','Noor Bakker'].map((name,i)=>({name,id:['lotte','sanne','noor'][i],kind:'user',role:i?'editor':'owner'}))
const labels=['Platform','Testen','Ontwerp','Klant','Inhoud'].map((title,i)=>({title,id:'tag'+i,color:['#125fc2','#b4600a','#8243c7','#008477','#ba3971'][i]}))
const lists=['Te doen','Bezig','In review','Afgerond'].map((title,i)=>({title,id:'column'+i,done:i===3,limit:i===1?4:0,color:['#69809f','#125fc2','#8243c7','#068066'][i]}))
const created=Math.round(Date.now()/1000)-3600
function card(title,column,fields={}){
  return {title,list:lists[column].id,type:'task',status:['todo','busy','busy','done'][column],priority:'normal',parent:'portal',points:3,
    description:'',assignees:['lotte'],labels:['tag0'],checks:[],comments:[],attachments:[],depends:[],start:'',due:'',sprint:'sprint6',creator:'lotte',created,updated:created,...fields}
}
const checks=['Gesprekken uitwerken','Patronen herkennen','Advies delen'].map((text,i)=>({text,done:i===0}))
const comments=[{text:'Ik heb de resultaten van het onderzoek toegevoegd.',user:'sanne',created,id:'comment'}]
const cards=[
  card('Toegang via gedeelde links controleren',0,{priority:'high',due:today(-1),start:today(-5),labels:['tag0','tag1'],checks,comments,description:'Controleer de rechten van **gedeelde links** voor de volgende release.',assignees:['sanne','lotte']}),
  card('Hulp bij de eerste aanmelding',0,{type:'story',labels:['tag4'],due:today(5),points:5}),
  card('Nieuwe aanmeldflow ontwerpen',1,{type:'story',priority:'high',labels:['tag2'],due:today(1),assignees:['lotte','sanne'],points:8,checks,comments}),
  card('Zoekfilters op mobiel herstellen',1,{type:'bug',priority:'urgent',due:today(0),assignees:['noor']}),
  card('Uitnodigingstekst schrijven',1,{type:'subtask',labels:['tag4'],parent:'card3',depends:['card3'],due:today(2)}),
  card('Onderzoek klantportaal',2,{labels:['tag3'],due:today(1),points:5,checks:checks.map(c=>({...c,done:true})),comments,attachments:[{id:'sample',name:'Onderzoek.txt',size:256}]}),
  card('Documenten in één keer downloaden',2,{points:8,assignees:['sanne']}),
  card('Contrast van de navigatie',2,{labels:['tag2','tag1'],due:today(3),points:2}),
  card('Uitleg bij zoekresultaten',2,{type:'subtask',priority:'low',parent:'card4',labels:['tag4'],points:1}),
  card('Profielpagina vernieuwen',3,{type:'story',labels:['tag2'],points:5,assignees:['sanne']}),
  card('Proefomgeving klaarzetten',3,{labels:['tag1'],checks:checks.slice(0,1),assignees:['lotte','sanne']}),
  card('Klantportaal',0,{id:'portal',type:'epic',parent:'',sprint:'',backlog:true}),
].map((c,i)=>({number:i+1,id:'card'+(i+1),...c}))
const atlas={id:'atlas',title:'Project Atlas',description:'',role:'owner',color:'#125fc2',owner:'lotte',version:1,count:cards.length,done:2,lists,labels,cards,people:team,members:team,events:[],
  sprints:[{id:'sprint6',title:'Sprint 6 · Klantportaal',status:'active',start:today(-5),end:today(8),goal:'De nieuwe aanmeldflow samen testen.'}]}
const boardB={...atlas,id:'team',title:'Team communicatie',role:'viewer',color:'#008477',cards:[card('Concept voor de teamdag',0,{id:'idea',number:1,parent:'',sprint:''})],count:1,done:0,sprints:[]}
const boards=[atlas,boardB]
const connector='https://demo.youtrack.cloud'
const emptyConnector='https://empty.youtrack.cloud'
const customConnector='https://issues.example.test'
const slowConnector='https://slow.example.test'
const configuredConnector='https://configured.example.test'
const sharedConnector='https://shared.example.test'
const existingConnector='https://supported.example.test'
const settingsUrl='/settings/admin/onespace#onespace-youtrack-addresses'
const secret='synthetic-permanent-token'
const importCalls=[]
const addressChecks=[], addressChanges=[], passwordChecks=[]
const allowedAddresses=new Set([connector,emptyConnector])
const managedAddresses=new Set([existingConnector,sharedConnector])
const addressList=()=>[
  {url:configuredConnector,managed:false},
  {url:sharedConnector,managed:managedAddresses.has(sharedConnector),configured:managedAddresses.has(sharedConnector)},
  ...[...managedAddresses].filter(url=>url!==sharedConnector).map(url=>({url,managed:true})),
]
let admin=false, rejectConnection=false, startSlowCheck, releaseSlowCheck
const slowCheckStarted=new Promise(resolve=>{startSlowCheck=resolve})
let empty=false, imported, boardError=0
const youTrackBoards=[
  {id:'web',title:'Web platform',currentSprint:'current'},
  {id:'ops',title:'Operations',currentSprint:''},
  {id:'past',title:'Archive',currentSprint:''},
  {id:'empty',title:'Empty board',currentSprint:''},
]
const oldSprint={id:'old',title:'Sprint 1',archived:true}
const activeSprint={id:'current',title:'Sprint 3',archived:false}
const nextSprint={id:'next',title:'Sprint 2',archived:false}
const importSeed={lists:[{id:'todo',title:'To do',done:false},{id:'unmapped',title:'Unmapped',done:false}],cards:[],labels:[]}
try{
  const page=await browser.newPage({serviceWorkers:'block',reducedMotion:'reduce',locale:'nl-NL',timezoneId:'UTC',viewport:{width:1440,height:900}})
  page.setDefaultTimeout(5000)
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  await page.route('**/*',async route=>{
    const req=route.request()
    const path=req.url().split('?')[0]
    if(path===new URL(settingsUrl,url).href.split('#')[0]&&req.isNavigationRequest()){
      return route.fulfill({contentType:'text/html',body:`<!doctype html><html lang="en"><head data-requesttoken="test" data-user="lotte"><title>OneSpace settings</title><style>${css}</style></head><body><main id="onespace-extensions"></main></body></html>`})
    }
    if(req.url()===url&&req.isNavigationRequest())return route.fulfill({contentType:'text/html',body:`<!doctype html><html lang="nl" data-locale="nl_NL"><head data-requesttoken="test" data-user="lotte"><style>
      html,body{height:100%;margin:0;--color-main-background:white;--color-main-text:#20252c}
      @media(prefers-color-scheme:dark){html,body{--color-main-background:#181818;--color-main-text:#ededed;color-scheme:dark}}
      ${css}
      body.wp-assistant-docked{--wp-dock:clamp(352px,27vw,420px)}
      [data-wp-assistant-panel]{position:fixed;right:0;top:var(--header-height);bottom:0;width:var(--wp-dock);background:var(--wp-paper);box-shadow:0 0 0 1px var(--wp-line)}
      </style></head><body class="wp-shell wp-modern"><div id="wp-stage" class="wp-has-view"><div id="wp-workspace"></div></div><aside data-wp-assistant-panel hidden><button>Zijpaneel</button></aside></body></html>`})
    if(path===url+'planner/youtrack/check-address'&&req.method()==='POST'){
      const body=req.postDataJSON()
      addressChecks.push([req.url(),body])
      if(body.url===slowConnector){
        await new Promise(resolve=>{releaseSlowCheck=resolve;startSlowCheck()})
        return route.fulfill({json:{url:body.url,approved:false,settingsUrl:null}}).catch(()=>{})
      }
      return route.fulfill({json:{url:body.url,approved:allowedAddresses.has(body.url),settingsUrl:admin?settingsUrl:null}})
    }
    if(path==='https://onespace.invalid/login/confirm'&&req.method()==='POST'){
      passwordChecks.push(req.postDataJSON())
      return route.fulfill({json:{lastLogin:1777777777}})
    }
    if(path===url+'planner/youtrack/addresses'&&req.method()==='POST'){
      const body=req.postDataJSON()
      addressChanges.push([body,(await req.allHeaders()).authorization])
      const update=body.allow?'add':'delete'
      allowedAddresses[update](body.url)
      managedAddresses[update](body.url)
      return route.fulfill({json:{url:body.url,approved:body.allow||body.url===sharedConnector,addresses:addressList()}})
    }
    if(path===url+'planner/youtrack/addresses'&&req.method()==='GET')return route.fulfill({json:{addresses:addressList()}})
    if(path===url+'extensions'&&req.method()==='GET')return route.fulfill({json:[]})
    if(path===url+'planner/boards'&&req.method()==='GET')return route.fulfill({json:{boards:empty?(imported?[imported]:[]):boards}})
    if(path===url+'planner/boards'&&req.method()==='POST'&&empty){
      const {title,seed}=req.postDataJSON()
      importCalls.push(['create',req.postDataJSON()])
      const importedCards=seed.cards.map((item,i)=>card(item.title,0,{
        id:'imported'+i,number:i+1,parent:'',sprint:'',assignees:[],labels:[],...item,
      }))
      imported={...atlas,...seed,id:'imported',title,cards:importedCards,count:importedCards.length,done:0,sprints:[],people:team.slice(0,1),members:team.slice(0,1)}
      return route.fulfill({json:{board:imported}})
    }
    if(path.startsWith(url+'planner/import/youtrack/')&&req.method()==='POST'){
      const action=path.split('/').at(-1)
      const data=req.postDataJSON()
      importCalls.push([action,data])
      if(action==='boards'&&rejectConnection){
        rejectConnection=false
        allowedAddresses.delete(data.url)
        managedAddresses.delete(data.url)
        return route.fulfill({status:403,json:{code:'youtrack_unapproved'}})
      }
      if(action==='boards'&&data.token!==secret)return route.fulfill({status:403,json:{error:'YouTrack rejected the token.'}})
      if(action==='boards')return route.fulfill({json:{boards:data.url===emptyConnector?[]:youTrackBoards}})
      if(action==='sprints')return route.fulfill({json:{sprints:{
        web:[oldSprint,nextSprint,activeSprint],ops:[oldSprint,nextSprint],past:[oldSprint],empty:[],
      }[data.boardId]}})
      if(action==='preview')return route.fulfill({json:{
        title:data.boardId==='empty'?'A'.repeat(119)+'🚀':youTrackBoards.find(board=>board.id===data.boardId).title,
        unmapped:data.sprintId?1:0,
        assignees:data.sprintId?[
          {source:'Lotte (YouTrack)',matches:[{id:'lotte',name:'Lotte de Boer'}],assignedToSelf:true},
          {source:'Noor (YouTrack)',matches:[{id:'noor',name:'Noor Bakker'}],assignedToSelf:false},
          {source:'Sanne (YouTrack)',matches:[{id:'sanne',name:'Sanne de Vries'},{id:'sanne2',name:'Sanne Hendriks'}],assignedToSelf:false},
          {source:'Unknown (YouTrack)',matches:[],assignedToSelf:false},
        ]:[],
        assigneeSearchLimited:!!data.sprintId,
        shortened:data.sprintId?['WEB-101']:[],convertedTypes:data.sprintId?['Feature']:[],
        seed:data.sprintId?{...importSeed,cards:[{title:'Fix billing',list:'unmapped'}]}:{...importSeed,lists:importSeed.lists.slice(0,1)},
      }})
    }
    const board=[...boards,...(imported?[imported]:[])].find(b=>path===url+'planner/boards/'+b.id)
    if(board===atlas&&req.method()==='GET'&&boardError)return route.fulfill({status:boardError,json:{error:'Board unavailable'}})
    if(board&&req.method()==='GET')return route.fulfill({json:{board}})
    if(board===atlas&&req.method()==='POST'){
      const {action,data}=req.postDataJSON()
      requests.push({action,data})
      if(['card.create','card.update','card.move'].includes(action)){
        const id=data.id||'created'+atlas.version
        if(action==='card.create')cards.push({...card(data.title,0),parent:'',number:cards.length+1,id,...data})
        else Object.assign(cards.find(c=>c.id===id),data)
        atlas.version++
        return route.fulfill({json:{board,id}})
      }
    }
    errors.push(req.method()+' '+req.url())
    return route.abort()
  })
  async function mount(en=false){
    await page.goto(url)
    await page.evaluate(({messages,empty})=>{
      window.fixturePlannerPath=empty?'':'atlas/bord'
      window.OC={config:{modRewriteWorking:true}}
      window._oc_webroot=''
      window._oc_config={version:'33.0.0',modRewriteWorking:true}
      window.backendAllowsPasswordConfirmation=true
      window._nc_initial_state=new Map([
        ['#initial-state-onespace-home',{user:'lotte',name:'Lotte de Boer',creators:[]}],
        ['#initial-state-onespace-navigation',{user:'lotte',enabled:true,apps:[],links:{files:'/apps/files/'}}],
        ['#initial-state-onespace-i18n',messages?{language:'en',messages}:{}],
      ])
      if(messages){document.documentElement.lang='en';document.documentElement.dataset.locale='en_GB'}
    },{messages:en?english:null,empty})
    await page.addScriptTag({content:bundle.output[0].code})
    await page.addScriptTag({content:axe})
    await page.locator(empty?'.pl-welcome h2':'.pl-lane').first().waitFor()
    await page.evaluate(()=>document.fonts.ready)
  }
  const main=page.locator('#wp-planner')
  const pop=main.locator('.pl-pop:popover-open')
  const editor=main.locator('.pl-aside[open]')
  const shot=async (name,el=main)=>{if(process.env.PLANNER_SHOTS)await el.screenshot({path:process.env.PLANNER_SHOTS+'/'+name+'.png'})}
  async function size(width,dock=false,height=844){
    await page.setViewportSize({width,height})
    await page.evaluate(dock=>{
      document.body.classList.toggle('wp-assistant-docked',dock)
      document.querySelector('[data-wp-assistant-panel]').hidden=!dock
    },dock)
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  }
  const full=process.argv.includes('--full')
  const failures=[]
  const sizes=(full?[320,343,360,375,390,412,480,500,550,675,680,720,721,768,830,860,920,962,980,1024,1100,1150,1230,1280,1366,1440,1600,1920]:[320,390,820,1024,1280,1440])
    .flatMap(w=>w>=800?[[w,false],[w,true]]:[[w,false]])
  const axe=read('node_modules/axe-core/axe.min.js')
  const tabs=main.locator('.pl-tabs')
  const nav=async name=>{
    if(!await byName(tabs,name).isVisible())await tabs.locator('.pl-more-views').click()
    await byName(tabs,name).click()
  }
  const byName=(root,name)=>root.getByRole('button',{name,exact:typeof name==='string'})
  async function checkDialogAxe(){
    const violations=await page.evaluate(async ()=>(await window.axe.run({include:['dialog[open]']},{
      runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']},
    })).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]))
    assert.deepEqual(violations,[])
  }
  async function checkLayout(name,layouts=sizes){
    for(const [w,docked] of layouts){
      await size(w,docked)
      const problems=await main.evaluate(el=>{
        const nodes=[el,...el.querySelectorAll('div,article,nav,form,fieldset,label,button,section,select,header,h2,h3,aside,dialog')]
        const over=nodes.filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+3
          &&(n.classList.contains('pl-tabs')||getComputedStyle(n).overflowX!=='auto')&&getComputedStyle(n).textOverflow!=='ellipsis')
          .map(n=>(n.id||n.className||n.tagName)+' '+n.clientWidth+'/'+n.scrollWidth)
        const editor=el.querySelector('.wp-docked-editor')
        if(editor&&editor.getBoundingClientRect().right>el.getBoundingClientRect().right+1)over.push('editor outside app')
        return [...new Set(over)]
      })
      if(problems.length)failures.push([name,w,docked,problems.slice(0,5)])
    }
    if(full||['Board','Card','List','Backlog'].includes(name)){
      for(const colorScheme of ['light','dark']){
        await page.emulateMedia({colorScheme})
        for(const [w,docked] of (full?[[390,false],[1440,true]].filter(([,dock])=>layouts.some(([,d])=>d===dock)):[layouts[0]])){
          await size(w,docked)
          const violations=await page.evaluate(async ()=>(await window.axe.run({include:['#wp-planner']},{
            runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']},
          })).violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>[n.target,n.html.slice(0,210),n.failureSummary])]))
          if(violations.length)failures.push([name,w,docked,colorScheme,violations])
        }
      }
      await page.emulateMedia({colorScheme:'light'})
    }
  }
  await mount()
  await size(1440,false,950)
  await shot('desktop')
  await size(1440,true)
  await shot('docked')
  const right=el=>el.evaluate(n=>n.getBoundingClientRect().right)
  assert(await right(main.locator('.pl-lane').last())<=await right(main))
  await main.locator('.pl-card-title button').first().click()
  await editor.waitFor()
  await shot('editor-docked')
  await page.getByText('Zijpaneel').click()
  assert.equal(await main.locator('.pl-project').evaluate(el=>!!el.closest('[inert]')),true)
  await size(1040,true)
  await shot('editor-narrow',editor)
  if(full)await checkLayout('Card with side panel',sizes.filter(([,d])=>d))
  await byName(editor,'Annuleren').click()
  await size(390)
  await shot('mobile')
  await main.locator('.pl-card-title button').first().click()
  await editor.waitFor()
  await shot('editor-mobile',editor)
  for(const [name,section] of [['Reacties','comments'],['Eigenschappen','properties'],['Checklist','checks'],['Bijlagen','files'],['Details','details']]){
    await byName(editor.locator('.pl-card-sections'),name).click()
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.section),section)
  }
  await checkLayout('Card',sizes.filter(([,d])=>!d))
  await page.keyboard.press('Escape')
  await editor.waitFor({state:'hidden'})
  for(const name of ['Lijst','Backlog','Tijdlijn','Sprints','Planning Poker','Inzichten','Bord']){
    await nav(name)
    const label=english[name] || name
    await checkLayout(label)
    if(['Lijst','Backlog','Inzichten','Planning Poker'].includes(name)){
      await size(390)
      await shot(name.replace(' ','')+'-mobile')
      await size(1440,true)
      await shot(name.replace(' ','')+'-docked')
    }
    console.log(label,failures.length+' issues')
  }
  if(full){
    await byName(main,'Delen').click()
    await main.locator('.pl-member').first().waitFor()
    await checkLayout('Share')
    await byName(main.locator('.pl-dialog .pl-switch'),'Bord').click()
    await checkLayout('Board settings')
    await byName(main,'Gereed').click()
  }

  // Visible navigation on a phone, including views and off-screen lanes.
  await size(390)
  const search=main.getByLabel('Zoeken op het bord')
  await search.fill('Contrast van de navigatie')
  await main.locator('.pl-lane-picker').getByText('In review').waitFor()
  assert(await search.evaluate(n=>n===document.activeElement))
  await shot('mobile-result')
  await search.press('Escape')
  await main.locator('.pl-lane-picker').getByText('Te doen').waitFor()
  await byName(main,'Volgende kolom').click()
  await main.locator('.pl-lane-picker').getByText('Bezig').waitFor()
  await main.locator('.pl-lane-picker').click()
  await shot('columns')
  await byName(pop,/Afgerond/).click()
  await main.locator('.pl-lane-picker').getByText('Afgerond').waitFor()
  await byName(main,'Vorige kolom').click()
  await main.locator('.pl-lane-picker').getByText('In review').waitFor()
  await byName(tabs,'Bord').press('End')
  assert(await byName(tabs,'Meer weergaven').evaluate(n=>n===document.activeElement))
  await page.keyboard.press('Home')
  assert(await byName(tabs,'Bord').evaluate(n=>n===document.activeElement))
  // Search and remove one condition without losing the others.
  await nav('Inzichten')
  await byName(main.locator('.pl-attention'),/Nieuwe aanmeldflow ontwerpen Blokkeert 1 kaart/).click()
  await editor.waitFor()
  assert.equal(await editor.getByLabel('Kaarttitel').inputValue(),'Nieuwe aanmeldflow ontwerpen')
  await byName(editor,'Annuleren').click()
  await main.locator('.pl-attention .pl-link').first().click()
  assert.equal(await main.getByLabel('Groeperen op').inputValue(),'none')
  const deadlines=await main.locator('.pl-item time').evaluateAll(nodes=>nodes.map(el=>el.dateTime))
  assert(deadlines.length>2)
  assert.deepEqual(deadlines,[...deadlines].sort())
  await byName(main,'Alle filters wissen').click()
  assert.equal(await main.getByLabel('Groeperen op').inputValue(),'list')
  await nav('Inzichten')
  await main.locator('.pl-metric').filter({hasText:'Te laat'}).click()
  await main.locator('.pl-item[data-card="card1"]').waitFor()
  assert.equal(await main.locator('.pl-item').count(),1)
  await nav('Tijdlijn')
  await byName(main,'Volgende periode').click()
  await main.getByText('Geen kaarten in deze periode.').waitFor()
  await main.locator('.pl-filter-results').getByText('Alle datums · 1 kaart').waitFor()
  await byName(main.locator('.pl-filter-results'),'Lijst').click()
  await main.locator('.pl-item[data-card="card1"]').waitFor()
  assert.equal(await main.locator('.pl-item').count(),1)
  await byName(main,'Alle filters wissen').click()
  await size(1440,false)
  await shot('list-desktop')
  await main.getByLabel('Groeperen op').selectOption('priority')
  assert.equal(await main.locator('.pl-list-group').count(),4)
  await byName(main,'Alles inklappen').click()
  assert.equal(await main.locator('.pl-item').count(),0)
  await byName(main,'Alles uitklappen').click()
  assert.equal(await main.locator('.pl-item').count(),12)
  await main.getByLabel('Groeperen op').selectOption('none')
  await byName(main.locator('.pl-list-labels'),'Punten').click()
  await size(390)
  await main.locator('.pl-item .pl-short-points').filter({hasText:'8 pt'}).first().waitFor()
  await shot('points-mobile')
  await size(1440)
  await byName(main.locator('.pl-list-labels'),'Deadline').click()
  assert.equal(await main.locator('.pl-item').first().getAttribute('data-card'),'card1')
  await search.fill('Zoekfilters')
  await byName(main,'Opgeslagen filters').click()
  await pop.getByPlaceholder('Naam van filter').fill('Mobiel')
  const savedKey='onespace.planner.lotte.filters.atlas'
  await page.evaluate(key=>localStorage.setItem(key,JSON.stringify([{name:'Other tab',filters:{}}])),savedKey)
  await byName(pop,'Opslaan').click()
  await pop.waitFor({state:'hidden'})
  assert.deepEqual(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).map(item=>item.name),savedKey),['Other tab','Mobiel'])
  await byName(main,'Alle filters wissen').click()
  await nav('Bord')
  await byName(main,'Opgeslagen filters').click()
  await page.evaluate(key=>{
    const saved=JSON.parse(localStorage.getItem(key))
    localStorage.setItem(key,JSON.stringify([...saved,{name:'Later',filters:saved[1].filters}]))
  },savedKey)
  await byName(pop,/Filter verwijderen · Other tab/).click()
  await byName(pop,'Later').waitFor()
  assert.deepEqual(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).map(item=>item.name),savedKey),['Mobiel','Later'])
  await byName(pop,'Mobiel').click()
  assert.equal(await search.inputValue(),'Zoekfilters')
  assert.equal(await main.locator('.pl-card').count(),1)
  await byName(main,'Alle filters wissen').click()
  await main.locator('.pl-tools>[data-preset=status]').click()
  assert.equal(await main.locator('.pl-card').count(),1)
  await main.locator('.pl-card .pl-card-title button').click()
  await editor.locator('.pl-blockers').waitFor()
  await editor.locator('[data-pl-field=status]').selectOption('done')
  assert.equal(await editor.locator('.pl-blockers').count(),0)
  await editor.locator('[data-pl-field=status]').selectOption('busy')
  await editor.locator('.pl-blockers').waitFor()
  await byName(editor,'Annuleren').click()
  await main.locator('.pl-card .pl-blocked').click()
  await byName(pop,/Nieuwe aanmeldflow/).click()
  await editor.waitFor()
  assert.equal(await editor.getByLabel('Kaarttitel').inputValue(),'Nieuwe aanmeldflow ontwerpen')
  await byName(editor,'Annuleren').click()
  await byName(main,'Alle filters wissen').click()
  await size(1440,true)
  await page.keyboard.press('/')
  assert(await search.evaluate(n=>n===document.activeElement))
  await search.fill('Klantportaal')
  await byName(main,'Filters').click()
  await pop.getByLabel('Kaarttype').selectOption('epic')
  await byName(pop,'Gereed').click()
  await shot('filters')
  if(full)await checkLayout('Filters')
  assert.equal(await main.locator('.pl-card').count(),0)
  await byName(main,'1 in de backlog').click()
  assert.equal(await main.locator('.pl-card-row').count(),1)
  await byName(main,/Filter verwijderen/).click()
  assert.equal(await search.inputValue(),'Klantportaal')
  await byName(main,'Alle filters wissen').click()
  assert.equal(await search.inputValue(),'')
  const row=main.locator('.pl-card-row[data-card="card1"]')
  await row.locator('.pl-row-status').click()
  await byName(row,/Heropenen/).waitFor()
  assert.equal(requests.at(-1).data.status,'done')
  await row.locator('.pl-row-status').click()
  await byName(row,/Afronden/).waitFor()
  assert.equal(requests.at(-1).data.status,'todo')
  await nav('Bord')
  // Repeated clicks on quick add should not discard typing.
  const quick=main.getByLabel('Titel van de kaart')
  await byName(main,'Kaart toevoegen aan Bezig').click()
  await quick.fill('Concept behouden')
  await byName(main,'Kaart toevoegen aan Bezig').click()
  assert.equal(await quick.inputValue(),'Concept behouden')
  await shot('quick')
  await quick.press('Enter')
  await main.getByText('Concept behouden',{exact:true}).waitFor()
  await quick.press('Escape')
  await quick.waitFor({state:'hidden'})
  assert(await byName(main,'Kaart toevoegen aan Bezig').evaluate(n=>n===document.activeElement))
  assert.equal(requests.at(-1).data.list,'column1')
  // A new card can be assigned and scheduled before saving.
  await byName(main,'Nieuwe kaart').click()
  await editor.getByLabel('Kaarttitel').fill('Review tijdlijn')
  await byName(editor,'Aan mij toewijzen').click()
  await editor.getByLabel('Deadline',{exact:true}).fill(today(3))
  await size(1040,true)
  assert.equal(await editor.getByLabel('Kaarttitel').inputValue(),'Review tijdlijn')
  await byName(editor,/Toegewezen aan wijzigen/).click()
  const person=pop.locator('input')
  await person.fill('Bakker')
  await person.press('ArrowDown')
  assert(await byName(pop,/Bakker/).evaluate(e=>e===document.activeElement))
  await page.keyboard.press('Enter')
  await byName(pop,'Gereed').click()
  await byName(editor,'Noor Bakker weghalen').click()
  await size(1440,true)
  await editor.getByLabel('Nieuwe stap').fill('Controleer de periode')
  await editor.getByLabel('Nieuwe stap').press('Enter')
  const firstStep=editor.getByLabel('Stap 1',{exact:true})
  await firstStep.fill('Vergelijk de periode')
  await editor.getByLabel('Stap 1 klaar').check()
  await editor.locator('[data-pl-field=priority]').selectOption('high')
  await editor.locator('[data-pl-field=points]').fill('5')
  await editor.locator('[data-pl-field=sprint]').selectOption('-')
  await editor.locator('[data-pl-field=sprint]').selectOption('')
  await shot('editor-new',editor)
  await editor.getByLabel('Kaarttitel').press('Control+Enter')
  await editor.waitFor({state:'hidden'})
  assert.deepEqual(requests.at(-1).data.assignees,['lotte'])
  assert.equal(requests.at(-1).data.due,today(3))
  assert.deepEqual(requests.at(-1).data.checks,[{text:'Vergelijk de periode',done:true}])
  assert.equal(requests.at(-1).data.points,5)
  assert.equal(requests.at(-1).data.priority,'high')
  assert.equal(requests.at(-1).data.backlog,false)
  await main.locator('.pl-card-title button').first().click()
  await editor.getByLabel('Nieuwe reactie').fill('Nog niet plaatsen')
  await byName(editor,'Opslaan').click()
  assert(await editor.getByLabel('Nieuwe reactie').evaluate(n=>n===document.activeElement))
  await editor.getByLabel('Nieuwe reactie').fill('')
  await editor.locator('[data-pl-field=type]').selectOption('bug')
  assert.equal(await editor.locator('[data-pl-field=parent]').inputValue(),'portal')
  await byName(editor,'Annuleren').click()
  await byName(main,'Weggooien').click()
  await editor.waitFor({state:'hidden'})
  if(engine==='chromium'){
    const from=await main.locator('.pl-card[data-card="card3"]').boundingBox()
    const to=await main.locator('[data-column="column2"]').boundingBox()
    await page.mouse.move(from.x+7,from.y+from.height/2)
    await page.mouse.down()
    await page.mouse.move(to.x+to.width/2,to.y+to.height/2,{steps:32})
    const ghost=main.locator('[data-column="column2"] .pl-ghost')
    for(let i=0;i<10&&!await ghost.count();i++){
      await page.mouse.move(to.x+to.width/2+i%2,to.y+to.height/2+1)
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(r)))
    }
    await ghost.waitFor()
    await page.mouse.up()
    await main.locator('[data-column="column2"] .pl-card[data-card="card3"]').waitFor()
    assert.equal(requests.at(-1).action,'card.move')
  }
  // An incoming change updates untouched fields while preserving a local title.
  await main.locator('.pl-card[data-card="card1"] .pl-card-title button').click()
  await editor.getByLabel('Kaarttitel').fill('Mijn concept')
  Object.assign(cards[0],{title:'Teamversie',due:today(4)})
  atlas.version++
  await page.evaluate(()=>window.dispatchEvent(new FocusEvent('focus')))
  await editor.locator('.pl-conflict').waitFor()
  assert.equal(await editor.getByLabel('Kaarttitel').inputValue(),'Mijn concept')
  assert.equal(await editor.getByLabel('Deadline',{exact:true}).inputValue(),today(4))
  await byName(editor,'Hun versie gebruiken').click()
  await byName(editor,'Annuleren').click()
  // Save small changes directly, without opening the full editor.
  await size(1440)
  const issue=main.locator('.pl-card[data-card="card4"]')
  await issue.locator('.pl-inline-priority').press('ArrowDown')
  await byName(pop,'Hoog').press('Enter')
  await issue.locator('.pl-inline-priority').getByText('Hoog').waitFor()
  assert(await issue.locator('.pl-inline-priority').evaluate(el=>el===document.activeElement))
  assert.deepEqual(requests.at(-1).data,{id:'card4',priority:'high'})
  await issue.locator('.pl-inline-assignees').click()
  await pop.getByRole('searchbox').fill('de Boer')
  await byName(pop,/Lotte/).click()
  await issue.locator('.pl-face').nth(1).waitFor()
  assert.deepEqual(requests.at(-1).data,{id:'card4',assignees:['noor','lotte']})
  await nav('Lijst')
  assert.equal(await main.getByLabel('Groeperen op').inputValue(),'none')
  await size(390)
  const line=main.locator('.pl-item[data-card="card4"]')
  await search.fill('ATL-1')
  assert(await main.locator('.pl-item-key').count()>1)
  assert(await main.locator('.pl-item-key').evaluateAll(nodes=>nodes.every(el=>el.offsetWidth>0)))
  await search.fill('')
  await line.locator('.pl-inline-due').click()
  await pop.getByLabel('Andere datum').fill(today(6))
  const beforeConflict=requests.length
  cards[3].due=today(2)
  atlas.version++
  await page.evaluate(()=>window.dispatchEvent(new FocusEvent('focus')))
  await line.locator('time[datetime="'+today(2)+'"]').waitFor()
  await byName(pop,'Datum opslaan').click()
  await main.getByRole('alert').getByText(/De deadline is intussen gewijzigd/).waitFor()
  assert.equal(requests.length,beforeConflict)
  await byName(main,'Foutmelding sluiten').click()
  await line.locator('.pl-inline-due').click()
  await pop.getByLabel('Andere datum').fill(today(7))
  await byName(pop,'Datum opslaan').click()
  await line.locator('time[datetime="'+today(7)+'"]').waitFor()
  assert.deepEqual(requests.at(-1).data,{id:'card4',due:today(7)})
  await line.locator('.pl-inline-sprint').click()
  await byName(pop,'Bord zonder sprint').click()
  await line.locator('.pl-inline-sprint').getByText('Zonder sprint').waitFor()
  assert.deepEqual(requests.at(-1).data,{id:'card4',sprint:'',backlog:false})
  const beforePlanning=requests.length
  await line.locator('.pl-inline-list').click()
  cards[3].sprint='sprint6'
  cards[3].assignees.push('external-member')
  atlas.version++
  await page.evaluate(()=>window.dispatchEvent(new FocusEvent('focus')))
  await line.locator('.pl-inline-sprint').getByText(/Sprint 6/).waitFor()
  await byName(pop,'Backlog').click()
  await main.getByRole('alert').getByText(/De kaart is intussen gewijzigd/).waitFor()
  assert.equal(requests.length,beforePlanning)
  await byName(main,'Foutmelding sluiten').click()
  await line.locator('.pl-inline-assignees').click()
  assert.equal(await byName(pop,'external-member').getAttribute('aria-pressed'),'true')
  await page.keyboard.press('Escape')
  await line.locator('.pl-inline-list').click()
  await byName(pop,'In review').click()
  await line.locator('.pl-inline-list').getByText('In review').waitFor()
  assert.deepEqual(requests.at(-1).data,{id:'card4',list:'column2',backlog:false})
  // Keyboard editing must follow a row even if it moves to an offscreen group.
  await main.getByLabel('Groeperen op').selectOption('list')
  const moving=main.locator('.pl-item[data-card="card1"] .pl-inline-list')
  await moving.press('ArrowDown')
  await byName(pop,'Afgerond').press('Enter')
  await moving.getByText('Afgerond').waitFor()
  assert(await moving.evaluate(el=>{
    const box=el.getBoundingClientRect()
    const viewport=el.closest('.pl-scroll').getBoundingClientRect()
    return el===document.activeElement&&box.top>=viewport.top&&box.bottom<=viewport.bottom+1
  }))
  await size(1280,false,500)
  await moving.evaluate(el=>el.scrollIntoView({block:'end'}))
  await moving.press('ArrowDown')
  await byName(pop,'Te doen').press('Enter')
  await moving.getByText('Te doen').waitFor()
  assert(await moving.evaluate(el=>{
    const header=el.closest('.pl-scroll').querySelector('.pl-list-labels').getBoundingClientRect()
    const box=el.getBoundingClientRect()
    return el===document.activeElement&&box.top>=header.bottom&&box.bottom<=window.innerHeight
  }),'Keyboard focus must remain visible below the sticky column headings')
  await main.getByLabel('Groeperen op').selectOption('none')
  await size(1440,true)
  // Select another board using search and keyboard. A viewer cannot mutate.
  await main.locator('.pl-title').click()
  await pop.getByText('Team communicatie').waitFor()
  await shot('boards')
  const picker=pop.getByLabel('Borden zoeken')
  await picker.fill('Communicatie')
  await picker.press('Enter')
  await main.getByText('Je kunt dit bord alleen bekijken.').waitFor()
  assert.equal(await main.locator('.pl-new,.pl-lane-add').count(),0)
  assert.equal(await main.locator('.pl-inline:enabled').count(),0)
  await nav('Lijst')
  assert.equal(await main.locator('.pl-item .pl-inline:disabled').count(),5)
  await byName(main,'Opgeslagen filters').click()
  assert.equal(await byName(pop,'Mobiel').count(),0)
  await page.keyboard.press('Escape')
  await nav('Backlog')
  assert.equal(await main.locator('button.pl-row-status').count(),0)
  await main.locator('.pl-row-title').first().click()
  await editor.getByText('Concept voor de teamdag',{exact:true}).waitFor()
  assert.equal(await editor.locator('[data-pl-field=save]').count(),0)
  await editor.locator('.pl-dialog-head .pl-icon').last().click()
  assert.deepEqual(requests.map(r=>r.action),['card.update','card.update','card.create','card.create',...(engine==='chromium'?['card.move']:[]),...Array(7).fill('card.update')])
  await mount(true)
  await size(390)
  await page.emulateMedia({colorScheme:'dark'})
  await shot('mobile-dark-en')
  await byName(tabs,'List').click()
  await shot('list-dark-en')
  await byName(tabs,'Board').click()
  await byName(main,'Next column').click()
  await main.locator('.pl-lane-picker').getByText('Bezig').waitFor()
  await size(1440,true)
  await shot('docked-dark-en')
  if(full){
    // Full-board counts, search and batching must not depend on mounted cards.
    atlas.title='Planning en projectafstemming voor de introductie van het nieuwe klantportaal'
    atlas.sprints[0].title='Sprint met een lange naam voor gezamenlijke kwaliteitscontrole'
    atlas.cards=Array.from({length:1500},(_,i)=>card('Kaart '+(i+1),i%4,{id:'item'+i,number:i+1,parent:''}))
    atlas.count=atlas.cards.length
    atlas.version++
    await mount(true)
    await size(1440,true)
    assert.equal(await main.locator('.pl-card').count(),64)
    await shot('capacity')
    await main.locator('.pl-tools input').fill('Kaart 1500')
    assert.equal(await main.locator('.pl-card').count(),1)
    // Narrow the board after searching. The match in the last lane must stay visible.
    await size(1024,true)
    await main.locator('.pl-lane-picker').getByText('Afgerond').waitFor()
    assert(await right(main.locator('.pl-card'))<=await right(main))
    await shot('capacity-result')
    await nav('List')
    assert.equal(await main.locator('.pl-item').count(),1)
    await main.locator('.pl-tools input').fill('')
    assert.equal(await main.locator('.pl-item').count(),40)
    await main.locator('.pl-tools input').fill('Kaart 1500')
    await nav('Board')
    await main.locator('.pl-card').waitFor()
    await checkLayout('Large board')
  }
  await page.emulateMedia({colorScheme:'light'})
  await size(1440)
  const wizard=main.getByRole('dialog',{name:'Import from YouTrack'})
  const address=wizard.getByLabel('YouTrack address')
  const token=wizard.getByLabel('YouTrack permanent token')
  const sourceBoard=wizard.getByLabel('YouTrack board')
  const sprint=wizard.getByRole('combobox',{name:'Sprint',exact:true})
  const name=wizard.getByLabel('New board name')
  const preview=byName(wizard,'Preview import')
  async function openImport(){
    await main.locator('.pl-title').press('ArrowDown')
    await byName(pop,'Import from YouTrack').press('Enter')
    await address.waitFor()
    assert(await address.evaluate(el=>el===document.activeElement))
  }
  // An unrelated board may disappear while an independent import is in progress.
  // Only an expired session should dismiss the wizard and clear the token.
  for(const status of [403,404,401]){
    await openImport()
    await token.fill(secret)
    boardError=status
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
    await main.locator('.pl-lane').first().waitFor({state:'detached'})
    if(status===401)await wizard.waitFor({state:'detached'})
    else assert.equal(await token.inputValue(),secret)
    boardError=0
    if(status!==401)await mount(true)
  }
  // Import from an empty Planner using synthetic YouTrack responses only.
  empty=true
  await mount(true)
  await openImport()
  await shot('youtrack-connect-desktop',wizard)
  assert.equal(await token.getAttribute('type'),'password')
  const connect=byName(wizard,'Connect')
  const allowAddress=byName(wizard,'Allow address')
  const settings=wizard.getByRole('link',{name:'Open YouTrack settings'})
  const unsupported=wizard.getByText('Ask your Nextcloud administrator to approve this YouTrack address.')
  await address.fill(customConnector)
  await unsupported.waitFor()
  assert.equal(await allowAddress.count(),0)
  assert.equal(await settings.count(),0)
  assert(await connect.isDisabled())
  assert.deepEqual(addressChecks,[[
    url+'planner/youtrack/check-address',{url:customConnector},
  ]])
  assert.deepEqual(importCalls,[])
  await token.fill(secret)
  allowedAddresses.add(customConnector)
  await byName(wizard,'Check address again').click()
  await connect.waitFor()
  await page.waitForFunction(()=>document.querySelector('dialog[open] button[type="submit"]:enabled'))
  assert.equal(await token.inputValue(),secret)
  assert(await token.evaluate(el=>el===document.activeElement))
  assert.deepEqual(importCalls,[])
  allowedAddresses.delete(customConnector)
  admin=true
  await address.fill(slowConnector)
  await wizard.getByText('Checking YouTrack address…').waitFor()
  await slowCheckStarted
  await address.fill(customConnector)
  await allowAddress.waitFor()
  releaseSlowCheck()
  assert.equal(await settings.getAttribute('href'),new URL(settingsUrl,url).href)
  assert.equal(await unsupported.count(),0)
  await checkLayout('YouTrack approval',[[320,false],[390,false],[1440,false]])
  for(const [width,device] of [[390,'mobile'],[1440,'desktop']]){
    await size(width)
    await shot('youtrack-approval-'+device,wizard)
    await checkDialogAxe()
  }
  await token.fill(secret)
  const passwordDialog=page.getByRole('dialog',{name:'Authentication required'})
  const password=passwordDialog.getByLabel('Password',{exact:true})
  await allowAddress.press('Enter')
  await password.waitFor()
  assert(await wizard.isHidden())
  await byName(passwordDialog,'Close').click()
  await allowAddress.waitFor()
  assert(await allowAddress.evaluate(el=>el===document.activeElement))
  assert.deepEqual(addressChanges,[])
  await allowAddress.press('Enter')
  await password.fill('synthetic-nextcloud-password')
  await byName(passwordDialog,'Confirm').click()
  await wizard.getByText('YouTrack address allowed.').waitFor()
  assert.deepEqual(passwordChecks,[{password:'synthetic-nextcloud-password'}])
  assert.deepEqual(addressChanges,[[{url:customConnector,allow:true},'Basic '+Buffer.from('lotte:synthetic-nextcloud-password').toString('base64')]])
  assert.equal(await token.inputValue(),secret)
  assert.deepEqual(importCalls,[])
  rejectConnection=true
  await connect.click()
  await allowAddress.waitFor()
  assert(await connect.isDisabled())
  assert.deepEqual(importCalls,[['boards',{url:customConnector,token:secret}]])
  assert(addressChecks.every(([path,body])=>path===url+'planner/youtrack/check-address'&&Object.keys(body).join()==='url'))
  await page.keyboard.press('Escape')
  await wizard.waitFor({state:'hidden'})
  await openImport()
  await address.fill(connector)
  await token.fill('invalid-token')
  await page.locator('dialog[open] button[type="submit"]:enabled').waitFor()
  await token.press('Enter')
  await wizard.getByRole('alert').getByText('YouTrack rejected the token.').waitFor()
  await token.fill(secret)
  await page.keyboard.press('Escape')
  await wizard.waitFor({state:'hidden'})
  assert(await main.locator('.pl-title').evaluate(el=>el===document.activeElement))
  await openImport()
  assert.equal(await address.inputValue(),'')
  assert.equal(await token.inputValue(),'')
  await address.fill(connector)
  await token.fill(secret)
  await byName(wizard,'Connect').click()
  await sprint.waitFor()
  assert(await sourceBoard.evaluate(el=>el===document.activeElement))
  assert.equal(await sprint.inputValue(),'current')
  await byName(wizard,'Back').click()
  await address.fill(emptyConnector)
  assert.equal(await token.inputValue(),'')
  await token.fill(secret)
  await byName(wizard,'Connect').click()
  await wizard.getByText('No YouTrack boards are available.').waitFor()
  assert.equal(await sprint.count(),0)
  assert(await preview.isDisabled())
  await byName(wizard,'Back').click()
  await address.fill(connector)
  await token.fill(secret)
  await byName(wizard,'Connect').click()
  await sprint.waitFor()
  await sourceBoard.selectOption('ops')
  await sprint.locator('option[value="next"]').waitFor({state:'attached'})
  assert.equal(await sprint.inputValue(),'next')
  await sourceBoard.selectOption('past')
  await sprint.waitFor()
  assert.equal(await sprint.inputValue(),'')
  assert(await preview.isDisabled())
  await sprint.selectOption('old')
  assert(await preview.isEnabled())
  await sourceBoard.selectOption('empty')
  await wizard.getByText('This board has no sprints.',{exact:false}).waitFor()
  await preview.click()
  await name.waitFor()
  assert.equal(await name.inputValue(),'A'.repeat(119)+'🚀')
  assert.deepEqual(importCalls.at(-1),['preview',{url:connector,token:secret,boardId:'empty',sprintId:''}])
  await byName(wizard,'Back').click()
  assert(await sourceBoard.evaluate(el=>el===document.activeElement))
  await sourceBoard.selectOption('web')
  await sprint.waitFor()
  await preview.click()
  await name.waitFor()
  assert(await name.evaluate(el=>el===document.activeElement))
  await wizard.getByText('1 card with no matching YouTrack column goes in a separate column.').waitFor()
  await wizard.getByText(/These descriptions will be shortened.*WEB-101/).waitFor()
  await wizard.getByText(/Additional or unknown types.*Feature/).waitFor()
  await wizard.getByText('2 columns · 1 card · 0 labels',{exact:false}).waitFor()
  await wizard.getByText('YouTrack assignees',{exact:true}).press('Enter')
  for(const status of [
    'Assigned to you (Lotte de Boer)',
    'Nextcloud match (Noor Bakker)',
    'Multiple Nextcloud matches (Sanne de Vries, Sanne Hendriks)',
    'No Nextcloud match',
    'Some YouTrack names were skipped when checking for Nextcloud matches.',
  ])await wizard.getByText(status,{exact:false}).waitFor()
  await name.fill('Imported web platform')
  await shot('youtrack-preview-desktop',wizard)
  await size(390)
  await shot('youtrack-preview-mobile',wizard)
  await checkLayout('YouTrack preview',[[320,false],[390,false],[1440,false]])
  for(const width of [390,1440]){
    await size(width)
    await checkDialogAxe()
  }
  await name.press('Control+Enter')
  await wizard.waitFor({state:'hidden'})
  await main.locator('.pl-title').getByText('Imported web platform').waitFor()
  await main.locator('.pl-card').getByText('Fix billing',{exact:true}).waitFor()
  assert.deepEqual(importCalls.at(-1),['create',{
    title:'Imported web platform',
    seed:{...importSeed,cards:[{title:'Fix billing',list:'unmapped'}]},
  }])
  assert(!(await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage,location.href]))).includes(secret))
  await page.goto(new URL(settingsUrl,url).href)
  await page.evaluate(messages=>{
    window.OC={config:{modRewriteWorking:true}}
    window._oc_webroot=''
    window._oc_config={version:'33.0.0',modRewriteWorking:true}
    window.backendAllowsPasswordConfirmation=true
    window._nc_initial_state=new Map([
      ['#initial-state-onespace-home',{user:'lotte',name:'Lotte de Boer',creators:[]}],
      ['#initial-state-onespace-navigation',{user:'lotte',enabled:true,apps:[],links:{files:'/apps/files/'}}],
      ['#initial-state-onespace-extensions',{language:'en',messages}],
    ])
  },english)
  await page.addScriptTag({content:bundle.output[0].code})
  await page.addScriptTag({content:axe})
  const addressSettings=page.getByRole('region',{name:'YouTrack addresses'})
  const settingsHeading=addressSettings.getByRole('heading',{name:'YouTrack addresses'})
  const settingsInput=addressSettings.getByLabel('YouTrack address')
  const managedRemove=addressSettings.getByRole('button',{name:'Remove ('+existingConnector+')'})
  await managedRemove.waitFor()
  assert(await settingsHeading.evaluate(el=>el===document.activeElement))
  await addressSettings.getByRole('listitem').filter({hasText:configuredConnector}).getByText('Server configuration').waitFor()
  assert.equal(await addressSettings.getByRole('button',{name:'Remove ('+configuredConnector+')'}).count(),0)
  for(const [width,device] of [[390,'mobile'],[1440,'desktop']]){
    await page.setViewportSize({width,height:844})
    await shot('youtrack-settings-'+device,addressSettings)
    const issues=await page.evaluate(async ()=>(await window.axe.run({include:['#onespace-youtrack-addresses']},{
      runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']},
    })).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]))
    assert.deepEqual(issues,[])
    assert(await addressSettings.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  }
  const removeLocal=addressSettings.getByRole('button',{name:'Remove local approval ('+sharedConnector+')'})
  await removeLocal.click()
  await password.fill('synthetic-nextcloud-password')
  await byName(passwordDialog,'Confirm').click()
  await addressSettings.getByText('Local approval removed. The server configuration still allows this address.').waitFor()
  await removeLocal.waitFor({state:'detached'})
  await addressSettings.getByRole('listitem').filter({hasText:sharedConnector}).getByText('Server configuration').waitFor()
  await managedRemove.click()
  await password.fill('synthetic-nextcloud-password')
  await byName(passwordDialog,'Confirm').click()
  await addressSettings.getByText('YouTrack address removed.').waitFor()
  await managedRemove.waitFor({state:'detached'})
  assert.deepEqual(addressChanges.at(-1)[0],{url:existingConnector,allow:false})
  await settingsInput.fill(customConnector)
  await byName(addressSettings,'Allow address').click()
  await password.fill('synthetic-nextcloud-password')
  await byName(passwordDialog,'Confirm').click()
  await addressSettings.getByRole('button',{name:'Remove ('+customConnector+')'}).waitFor()
  assert.deepEqual(addressChanges.at(-1)[0],{url:customConnector,allow:true})
  assert.equal(await settingsInput.inputValue(),'')
  if(failures.length)console.log(JSON.stringify(failures,null,1))
  assert.deepEqual(errors,[])
  assert.equal(failures.length,0)
  console.log('✓',engine,'·',sizes.length,'layouts · keyboard, columns, filters, rows, card editor, roles and YouTrack import')
} finally {await browser.close()}
