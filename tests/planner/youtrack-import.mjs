// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { connector, emptyConnector, secret, importSeed } from './youtrack-api.mjs'
import { checkYouTrackConnection } from './youtrack-connection.mjs'

export async function checkYouTrackImport(workspace) {
  const { page, main, shot, size, byName, checkDialogAxe, checkLayout, api } = workspace
  const { importCalls } = api.youTrack
  const { wizard, address, token } = await checkYouTrackConnection(workspace)
  const sourceBoard = wizard.getByLabel('YouTrack board')
  const sprint = wizard.getByRole('combobox', { name: 'Sprint', exact: true })
  const name = wizard.getByLabel('New board name')
  const preview = byName(wizard, 'Preview import')
  assert.equal(await address.inputValue(), '')
  assert.equal(await token.inputValue(), '')
  await address.fill(connector)
  await token.fill(secret)
  await byName(wizard, 'Connect').click()
  await sprint.waitFor()
  assert(await sourceBoard.evaluate((el) => el === document.activeElement))
  assert.equal(await sprint.inputValue(), 'current')
  await byName(wizard, 'Back').click()
  await address.fill(emptyConnector)
  assert.equal(await token.inputValue(), '')
  await token.fill(secret)
  await byName(wizard, 'Connect').click()
  await wizard.getByText('No YouTrack boards are available.').waitFor()
  assert.equal(await sprint.count(), 0)
  assert(await preview.isDisabled())
  await byName(wizard, 'Back').click()
  await address.fill(connector)
  await token.fill(secret)
  await byName(wizard, 'Connect').click()
  await sprint.waitFor()
  await sourceBoard.selectOption('ops')
  await sprint.locator('option[value="next"]').waitFor({ state: 'attached' })
  assert.equal(await sprint.inputValue(), 'next')
  await sourceBoard.selectOption('past')
  await sprint.waitFor()
  assert.equal(await sprint.inputValue(), '')
  assert(await preview.isDisabled())
  await sprint.selectOption('old')
  assert(await preview.isEnabled())
  await sourceBoard.selectOption('empty')
  await wizard.getByText('This board has no sprints.', { exact: false }).waitFor()
  await preview.click()
  await name.waitFor()
  assert.equal(await name.inputValue(), 'A'.repeat(119) + '🚀')
  assert.deepEqual(importCalls.at(-1), ['preview', { url: connector, token: secret, boardId: 'empty', sprintId: '' }])
  await byName(wizard, 'Back').click()
  assert(await sourceBoard.evaluate((el) => el === document.activeElement))
  await sourceBoard.selectOption('web')
  await sprint.waitFor()
  await preview.click()
  await name.waitFor()
  assert(await name.evaluate((el) => el === document.activeElement))
  await wizard.getByText('1 card with no matching YouTrack column goes in a separate column.').waitFor()
  await wizard.getByText(/These descriptions will be shortened.*WEB-101/).waitFor()
  await wizard.getByText(/Additional or unknown types.*Feature/).waitFor()
  await wizard.getByText('2 columns · 1 card · 0 labels', { exact: false }).waitFor()
  await wizard.getByText('YouTrack assignees', { exact: true }).press('Enter')
  for (const status of [
    'Assigned to you (Lotte de Boer)',
    'Matching account (Noor Bakker)',
    'Multiple matching accounts (Sanne de Vries, Sanne Hendriks)',
    'No matching account',
    'Some YouTrack names were skipped when checking for matching accounts.',
  ])
    await wizard.getByText(status, { exact: false }).waitFor()
  await name.fill('Imported web platform')
  await shot('youtrack-preview-desktop', wizard)
  await size(390)
  await shot('youtrack-preview-mobile', wizard)
  await checkLayout('YouTrack preview', [
    [320, false],
    [390, false],
    [1440, false],
  ])
  for (const width of [390, 1440]) {
    await size(width)
    await checkDialogAxe()
  }
  await name.press('Control+Enter')
  await wizard.waitFor({ state: 'hidden' })
  await main.locator('.pl-title').getByText('Imported web platform').waitFor()
  await main.locator('.pl-card').getByText('Fix billing', { exact: true }).waitFor()
  assert.deepEqual(importCalls.at(-1), [
    'create',
    {
      title: 'Imported web platform',
      seed: { ...importSeed, cards: [{ title: 'Fix billing', list: 'unmapped' }] },
    },
  ])
  assert(!(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage, location.href]))).includes(secret))
}
