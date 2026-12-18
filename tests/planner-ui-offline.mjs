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
    import Planner from './planner/Planner.vue'
    const path=ref('atlas/bord')
    window.addEventListener('wp:navigate',e=>{e.preventDefault();path.value=e.detail.path})
    createApp({render:()=>h(Planner,{path:path.value,active:true})}).mount('#wp-workspace')`},
}],logLevel:'error',define:{'process.env.NODE_ENV':JSON.stringify('production')},
  build:{write:false,lib:{entry:'src/fixture.js',name:'OneSpacePlanner',formats:['iife']}}})
const font=readFileSync(root+'node_modules/@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2').toString('base64')
const css=['layout','shell','tasks','planner'].map(name=>read('onespace/css/'+name+'.css')).join('\n')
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
try{
  const page=await browser.newPage({serviceWorkers:'block',reducedMotion:'reduce',locale:'nl-NL',timezoneId:'UTC',viewport:{width:1440,height:900}})
  page.setDefaultTimeout(5000)
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  await page.route('**/*',async route=>{
    const req=route.request()
    if(req.url()===url&&req.isNavigationRequest())return route.fulfill({contentType:'text/html',body:`<!doctype html><html lang="nl" data-locale="nl_NL"><head data-requesttoken="test"><style>
      html,body{height:100%;margin:0;--color-main-background:white;--color-main-text:#20252c}
      @media(prefers-color-scheme:dark){html,body{--color-main-background:#181818;--color-main-text:#ededed;color-scheme:dark}}
      ${css}
      body.wp-assistant-docked{--wp-dock:clamp(352px,27vw,420px)}
      [data-wp-assistant-panel]{position:fixed;right:0;top:var(--header-height);bottom:0;width:var(--wp-dock);background:var(--wp-paper);box-shadow:0 0 0 1px var(--wp-line)}
      </style></head><body class="wp-shell wp-modern"><div id="wp-stage" class="wp-has-view"><div id="wp-workspace"></div></div><aside data-wp-assistant-panel hidden><button>Zijpaneel</button></aside></body></html>`})
    const path=req.url().split('?')[0]
    if(path===url+'planner/boards'&&req.method()==='GET')return route.fulfill({json:{boards}})
    const board=boards.find(b=>path===url+'planner/boards/'+b.id)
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
    await page.evaluate(messages=>{
      window.OC={config:{modRewriteWorking:true}}
      window._oc_webroot=''
      window._nc_initial_state=new Map([
        ['#initial-state-onespace-home',{user:'lotte',name:'Lotte de Boer',creators:[]}],
        ['#initial-state-onespace-navigation',{user:'lotte',enabled:true,apps:[],links:{files:'/apps/files/'}}],
        ['#initial-state-onespace-i18n',messages?{language:'en',messages}:{}],
      ])
      if(messages){document.documentElement.lang='en';document.documentElement.dataset.locale='en_GB'}
    },en?english:null)
    await page.addScriptTag({content:bundle.output[0].code})
    await page.addScriptTag({content:axe})
    await page.locator('.pl-lane').first().waitFor()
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
  const nav=async name=>tabs.getByRole('button',{name,exact:true}).click()
  const byName=(root,name)=>root.getByRole('button',{name,exact:typeof name==='string'})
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
    if(full||['Bord','Kaart','Backlog'].includes(name)){
      for(const colorScheme of ['light','dark']){
        await page.emulateMedia({colorScheme})
        for(const [w,docked] of (full?[[390,false],[1440,true]].filter(([,dock])=>layouts.some(([,d])=>d===dock)):[layouts[0]])){
          await size(w,docked)
          const violations=await page.evaluate(async ()=>(await window.axe.run({include:['#wp-planner']},{
            runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']},
          })).violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>[n.target,n.failureSummary])]))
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
  await checkLayout('Card',sizes.filter(([,d])=>!d))
  await page.keyboard.press('Escape')
  await editor.waitFor({state:'hidden'})
  for(const name of ['Backlog','Tijdlijn','Sprints','Planning Poker','Inzichten','Bord']){
    await nav(name)
    const label=english[name] || name
    await checkLayout(label)
    if(['Backlog','Inzichten','Planning Poker'].includes(name)){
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
  assert(await byName(tabs,'Planning Poker').evaluate(n=>n===document.activeElement))
  await page.keyboard.press('Home')
  assert(await byName(tabs,'Bord').evaluate(n=>n===document.activeElement))
  // Search and remove one condition without losing the others.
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
  // Select another board using search and keyboard. A viewer cannot mutate.
  await main.locator('.pl-title').click()
  await pop.getByText('Team communicatie').waitFor()
  await shot('boards')
  const picker=pop.getByLabel('Borden zoeken')
  await picker.fill('Communicatie')
  await picker.press('Enter')
  await main.getByText('Je kunt dit bord alleen bekijken.').waitFor()
  assert.equal(await main.locator('.pl-new,.pl-lane-add').count(),0)
  await nav('Backlog')
  assert.equal(await main.locator('button.pl-row-status').count(),0)
  await main.locator('.pl-row-title').first().click()
  await editor.getByText('Concept voor de teamdag',{exact:true}).waitFor()
  assert.equal(await editor.locator('[data-pl-field=save]').count(),0)
  await editor.locator('.pl-dialog-head .pl-icon').last().click()
  assert.deepEqual(requests.map(r=>r.action),['card.update','card.update','card.create','card.create',...(engine==='chromium'?['card.move']:[])])
  await mount(true)
  await size(390)
  await page.emulateMedia({colorScheme:'dark'})
  await shot('mobile-dark-en')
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
    await checkLayout('Large board')
  }
  if(failures.length)console.log(JSON.stringify(failures,null,1))
  assert.deepEqual(errors,[])
  assert.equal(failures.length,0)
  console.log('✓',engine,'·',sizes.length,'layouts · keyboard, columns, filters, rows, card editor and roles')
} finally {await browser.close()}
