// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createItem } from '../../src/whiteboards/model.js'
import { testWorkspace, button, waitFor } from './browser.mjs'

await testWorkspace(['designer', 'analyst'], async ({ designer, analyst }) => {
  const topic = 'Publish the pilot results'
  const items = [
    createItem('note', { id: 'one', text: topic }),
    createItem('note', { id: 'two', x: 250, text: 'Schedule a review' }),
  ]
  const filename = 'Decisions ' + Date.now() + '.osboard'
  const id = await designer.create(filename, JSON.stringify({ version: 1, items }))
  await designer.share(filename, analyst.user, 3)
  const { page } = designer
  const votes = (p) => p.getByRole('complementary', { name: 'Voting results' })
  for (const user of [designer, analyst]) {
    await user.visit('whiteboards/' + id)
    await button(user.page, 'Voting').click()
    await votes(user.page).waitFor()
  }
  await button(votes(analyst.page), 'Vote for ' + topic + ' · 0').click()
  await button(votes(page), 'Vote for ' + topic + ' · 1').click()
  await button(votes(analyst.page), 'Remove vote for ' + topic + ' · 2').waitFor()
  await waitFor(async () => Object.keys((await designer.items(id))[0].votes).length === 2, 'Votes are saved')
  const download = page.waitForEvent('download')
  await button(votes(page), 'Results as CSV').click()
  const csv = await readFile(await (await download).path(), 'utf8')
  assert.ok(csv.includes('"1","' + topic + '","2"'))
  assert.doesNotMatch(csv, /designer|analyst|[a-f0-9]{64}/)
  await designer.capture('vote-results')
  const mutations = []
  page.on('request', (request) => {
    if (['PUT', 'POST', 'DELETE'].includes(request.method()) && /dav\/calendars/.test(request.url()))
      mutations.push(request.method())
  })
  const task = button(votes(page), 'Create task from ' + topic)
  await task.evaluate((element) => element.click())
  assert.ok(page.url().endsWith('/whiteboards/' + id))
  await task.click()
  const draft = page.locator('#wp-tasks dialog[open]')
  await draft.waitFor()
  assert.equal(await draft.locator('[data-wt-field="title"]').inputValue(), topic)
  assert.ok((await draft.locator('.wt-file-link a').getAttribute('href')).includes('/f/' + id))
  await designer.capture('decision-to-task')
  page.once('dialog', async (message) => {
    assert.equal(message.type(), 'confirm')
    await message.accept()
  })
  await button(draft, 'Close').click()
  await draft.waitFor({ state: 'hidden' })
  assert.deepEqual(mutations, [])
  console.log(
    'Two participants voted, exported aggregate results and opened a linked task draft without writing to CalDAV',
  )
})
