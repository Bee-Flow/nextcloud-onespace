// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { createItem } from '../../src/whiteboards/model.js'
import { testWorkspace, button, waitFor } from './browser.mjs'

const stamp = String(Date.now()).slice(-8)
const items = Array.from({ length: 36 }, (_, index) =>
  createItem('note', {
    id: 'tile' + index,
    text: 'Topic ' + index,
    x: (index % 6) * 210,
    y: Math.floor(index / 6) * 210,
  }),
)
const tile = (page, index) => page.locator('.os-whiteboard [data-item="tile' + index + '"]')
async function edit(page, index, text) {
  await tile(page, index).dblclick()
  const field = page.getByRole('textbox', { name: 'Edit text' })
  await field.fill(text)
  await field.press('Enter')
}
await testWorkspace(['designer', 'analyst'], async ({ designer, analyst }) => {
  const name = 'Workshop ' + stamp + '.osboard'
  const id = await designer.create(name, JSON.stringify({ version: 1, items }))
  const member = await designer.share(name, analyst.user, 3)
  const read = () => designer.items(id)
  const a = designer.page,
    b = analyst.page
  await designer.visit('whiteboards/' + id)
  await analyst.visit('whiteboards/' + id)
  await tile(a, 14).waitFor()
  await tile(b, 14).waitFor()
  const write = '**/editors/' + id + '/board'
  let changes, acknowledged
  const uploaded = new Promise((resolve) => {
    acknowledged = resolve
  })
  await a.route(
    write,
    async (route) => {
      changes = route.request().postDataJSON().changes
      const result = await route.fetch()
      acknowledged(result.status())
      await route.abort()
    },
    { times: 1 },
  )
  await edit(a, 14, 'Keep this edit')
  assert.equal(await Promise.race([uploaded, new Promise((resolve) => setTimeout(resolve, 9000).unref())]), 200)
  assert.ok(changes)
  await waitFor(
    async () => /Keep\s*this\s*edit/.test(await tile(b, 14).textContent()),
    'Second client got small update',
  )
  await waitFor(async () => !(await a.locator('.oe-warning').count()), 'Lost response is reconciled')
  assert.equal((await read()).length, 36, 'An acknowledged change is never applied twice')
  await edit(b, 15, 'One more step')
  await waitFor(
    async () => /One\s*more\s*step/.test(await tile(a, 15).textContent()),
    'First client got changes after the lost acknowledgement',
  )
  console.log('Both browsers used small updates, including a committed edit whose response was lost')

  // Drop the editor to viewer with an unsent local change. The guarded PUT may
  // fail or the next heartbeat may see the downgrade first.
  await analyst.context.setOffline(true)
  try {
    await edit(b, 16, 'Private version')
    const result = await designer.client.put(
      '/ocs/v2.php/apps/files_sharing/api/v1/shares/' + member + '?format=json',
      {
        headers: { ...designer.headers, 'OCS-APIRequest': 'true' },
        form: { permissions: '1' },
      },
    )
    assert.ok(result.ok())
  } finally {
    await analyst.context.setOffline(false)
  }
  await b.locator('.oe-identity').getByText('Read-only', { exact: true }).waitFor()
  assert.equal((await read())[16].text, 'Topic 16')
  assert.equal(await b.locator('[data-tool="note"]').count(), 0)
  const copy = 'Own workshop ' + stamp
  await button(b.locator('.oe-warning'), 'Save a copy').click()
  const form = b.getByRole('dialog', { name: 'Save to Files' })
  await form.getByRole('textbox', { name: 'File name', exact: true }).fill(copy)
  await button(form, 'Save').click()
  await form.waitFor({ state: 'hidden' })
  await waitFor(() => b.url().split('/').pop() !== id, 'Open the personal copy')
  const saved = await analyst.client.get(analyst.dav(copy + '.osboard'), { headers: analyst.headers })
  assert.equal(saved.status(), 200)
  assert.equal(JSON.parse(await saved.text()).items[16].text, 'Private version')
  assert.equal((await read())[16].text, 'Topic 16')
  console.log('Read-only downgrade while offline, unsent work recovered as a personal copy')
})
