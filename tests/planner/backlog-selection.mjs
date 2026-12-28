// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { createWorkspace } from './fixture.mjs'

export async function checkBacklogSelection(browser) {
  const { page, mount, size, nav, main, requests, errors } = await createWorkspace(browser)
  try {
    await mount(true)
    await size(320)
    await nav('Backlog')
    const heading = main.getByRole('heading', { name: /^Backlog/ })
    const selection = main.locator('[data-card="card1"]').getByRole('checkbox')
    const toolbar = main.locator('.pl-bulk')
    const operation = toolbar.getByRole('combobox', { name: 'Edit selected cards' })
    await selection.press('Space')
    await operation.selectOption('priority')
    await toolbar.getByRole('button', { name: 'Clear selection' }).press('Enter')
    await toolbar.waitFor({ state: 'hidden' })
    assert.ok(await heading.evaluate((el) => el === document.activeElement), 'Clearing Backlog selection returns focus')
    assert.ok(!(await selection.isChecked()))

    await selection.press('Space')
    assert.equal(await operation.inputValue(), 'priority')
    await toolbar.getByRole('combobox', { name: 'New value' }).selectOption('urgent')
    await toolbar.getByRole('button', { name: 'Apply' }).press('Enter')
    await toolbar.waitFor({ state: 'hidden' })
    assert.ok(await heading.evaluate((el) => el === document.activeElement), 'Applying Backlog edits returns focus')
    assert.deepEqual(requests.at(-1), { action: 'card.bulk', data: { ids: ['card1'], patch: { priority: 'urgent' } } })
    assert.ok(!(await selection.isChecked()))

    await selection.press('Space')
    await toolbar.getByRole('button', { name: 'Archive', exact: true }).press('Enter')
    const dialog = main.getByRole('dialog', { name: 'Archive selection?' })
    await dialog.getByRole('button', { name: 'Archive', exact: true }).press('Enter')
    await dialog.waitFor({ state: 'hidden' })
    await toolbar.waitFor({ state: 'hidden' })
    assert.ok(
      await heading.evaluate((el) => el === document.activeElement),
      'Bulk archive returns focus after confirmation',
    )
    assert.deepEqual(requests.at(-1), { action: 'card.bulk', data: { ids: ['card1'], patch: { archived: true } } })
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
}
