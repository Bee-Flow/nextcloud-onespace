// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import vue from '@vitejs/plugin-vue'
import { launch } from './launch.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const entry = root + 'src/selection-fixture.js'
const [bundle] = await build({
  root,
  configFile: false,
  logLevel: 'error',
  plugins: [
    vue(),
    {
      name: 'selection-fixture',
      resolveId(id) {
        if (id === entry) return id
      },
      load(id) {
        if (id === entry)
          return `
      import {createApp,h,ref} from 'vue'
      import Selection from './planner/board/YouTrackSelection.vue'
      const board=ref('a'), sprint=ref('s1'), sprints=ref([{id:'s1',title:'One'},{id:'s2',title:'Two'}])
      window.selection={board,sprint,sprints,retries:0}
      createApp({render:()=>h(Selection,{boards:[{id:'a',title:'Alpha'},{id:'b',title:'Beta'}],boardId:board.value,sprintId:sprint.value,sprints:sprints.value,pending:false,'onUpdate:boardId':v=>board.value=v,'onUpdate:sprintId':v=>sprint.value=v,onRetry:()=>window.selection.retries++})}).mount('#app')
    `
      },
    },
  ],
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: { write: false, lib: { entry, name: 'Fixture', formats: ['iife'] } },
})
const browser = await launch()
try {
  const page = await browser.newPage()
  await page.setContent('<div id="app"></div>')
  await page.addScriptTag({ content: bundle.output[0].code })
  await page.locator('select').first().selectOption('b')
  await page.locator('select').last().selectOption('s2')
  assert.deepEqual(await page.evaluate(() => [window.selection.board.value, window.selection.sprint.value]), [
    'b',
    's2',
  ])
  await page.evaluate(() => {
    window.selection.sprints.value = null
  })
  await page.locator('button').click()
  assert.equal(await page.evaluate(() => window.selection.retries), 1)
  await page.evaluate(() => {
    window.selection.sprints.value = []
  })
  assert.equal(await page.locator('select').count(), 1)
  console.log('YouTrack board and sprint selection passed')
} finally {
  await browser.close()
}
