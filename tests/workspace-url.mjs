// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import {workspaceUrls} from '../src/shared/workspace-url.js'

const origin='https://cloud.example.org:8443'
const assistant='workspace_assistant'
const apps=new Map(['home','files','calendar','bookings','planner','tasks',assistant].map(id=>[id,{id}]))
apps.set('other',{external:true})
const embedded=origin+'/apps/app_api/embedded/example/main'
const home=new URL(origin+'/apps/onespace/')
const routes=options=>workspaceUrls({initial:embedded,home,apps,root:assistant,workspace:false,embedded:true,assistant,alias:'example-tab',...options})
for(const prefix of ['', '/index.php','/nextcloud/index.php']){
  const link=origin+prefix+'/apps/onespace/'
  const view={app:'bookings',path:'nieuw'}
  const source=routes({initial:origin+prefix+'/apps/app_api/embedded/example/main#onespace/bookings/nieuw',home:new URL(link)})
  const target=routes({initial:link,home:new URL(link),root:'home',embedded:false,workspace:true})
  assert.equal(source.canonical,true)
  assert.equal(source.url(source.read('#onespace/bookings/nieuw')),link+'#/calendar/bookings/nieuw')
  for(const hash of ['#/bookings/nieuw','#/calendar/bookings/nieuw','#onespace/calendar/bookings/nieuw']) {
    assert.deepEqual(target.read(hash),view)
    assert.equal(target.url(target.read(hash)),link+'#/calendar/bookings/nieuw')
  }
  assert.deepEqual(target.read('#/calendar/bookings/42'),{app:'bookings',path:'42'})
  assert.deepEqual(target.read('#/calendar/bookings'),{app:'bookings',path:''})
  assert.deepEqual(target.read('#/calendar/week/2026-12-16'),{app:'calendar',path:'week/2026-12-16'})
  assert.equal(target.url({app:'calendar'}),link+'#/calendar')
  assert.equal(target.url({app:'bookings'}),link+'#/calendar/bookings')
  assert.equal(source.url(source.read('')),link+'#/example-tab')
  assert.equal(target.url({app:'home'}),link)
  assert.equal(target.url({app:'home',path:'weergave'}),link+'#weergave')
  assert.equal(source.url(source.read('#onespace/planner/3%2F4')),link+'#/planner/3%2F4')
  for(const path of ['', 'nieuw', 'assigned', 'list/M%C3%BCnchen%20%26%20Berlin', 'board/atlas']) {
    const tail=path?'/'+path:''
    const canonical=link+'#/planner/tasks'+tail
    for (const hash of ['#/tasks','#onespace/tasks','#/planner/tasks','#onespace/planner/tasks']) {
      const read=target.read(hash+tail)
      assert.deepEqual(read,{app:'tasks',path})
      assert.equal(target.url(read),canonical)
      assert.equal(source.url(source.read(hash+tail)),canonical)
    }
  }
  for(const path of ['nieuw','atlas/kaart/tasks','atlas/sprints','tasks-2026/kaart/one','tasks%2Fabc']) {
    assert.deepEqual(target.read('#/planner/'+path),{app:'planner',path})
    assert.equal(target.url({app:'planner',path}),link+'#/planner/'+path)
  }
  for(const hash of ['#/example-tab','#/'+assistant,'#onespace/'+assistant]){
    assert.deepEqual(target.read(hash),{app:assistant,path:''})
    assert.equal(target.url(target.read(hash)),link+'#/example-tab')
  }
  for(const hash of ['#/other','#/not-present','#/https://example.org','#//evil','#/__proto__']){
    assert.deepEqual(target.read(hash),{app:'home',path:'',original:true})
  }
}
for(const bad of [null,'https://other.invalid/apps/onespace/',origin+'/apps/app_api/',origin+'/apps/onespace/?login=1',origin+'/apps/onespace/#foo','https://me@cloud.example.org:8443/apps/onespace/']){
  const view=routes({home:bad&&new URL(bad)})
  assert.equal(view.canonical,false)
  assert.equal(view.url({app:'files'}),embedded+'#onespace/files')
}
const query=embedded+'?state=123'
const q=routes({initial:query})
assert.equal(q.url(q.read('')),query)
const native=origin+'/apps/files/?dir=%2FProjects#folder'
const files=routes({initial:native,root:'files',embedded:false})
assert.equal(files.url(files.read('#folder')),native)
assert.equal(files.url(files.read('#onespace/bookings/nieuw')),native.split('#')[0]+'#onespace/calendar/bookings/nieuw')
assert.equal(files.url(files.read('#onespace/tasks/nieuw')),native.split('#')[0]+'#onespace/planner/tasks/nieuw')
assert.equal(files.read('#/tasks').app,'files')
assert.equal(files.read('#/example-tab').app,'files')
const clash=routes({apps:new Map([...apps,['example-tab',{id:'example-tab'}]])})
assert.equal(clash.read('#/example-tab').app,'example-tab')
assert.equal(clash.url({app:assistant}),home.href+'#/'+assistant)
console.log('Workspace URLs, old links, native routes, subdirectories and aliases OK')
