// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { checkAccessibility } from './accessibility.mjs'

// Add enough entries to exercise the folder search, plus a long path on phones.
export async function folderFixture(page) {
  await page.evaluate(() => {
    const original = window.fetch
    window.writes = 0
    window.fetch = async (url, options) => {
      if (options.method === 'PUT') window.writes++
      const result = await original(url, options)
      if (options.method !== 'PROPFIND' || !url.endsWith('/')) return result
      const names = ['Café projects', 'Annual report for the international workshop', 'Team review']
      const folder = names.findIndex((name) => url.endsWith('/' + encodeURIComponent(name) + '/'))
      const rows = [
        ...names.slice(folder + 1, folder + 2),
        ...Array.from({ length: 9 }, (_, i) => 'Version ' + i + '.graphml'),
      ]
      const files = rows.map(
        (name, index) => `<d:response>
        <d:href>${url}${encodeURIComponent(name)}</d:href><oc:fileid>${index + 10}</oc:fileid>
        ${name.endsWith('.graphml') ? '' : '<d:resourcetype><d:collection/></d:resourcetype>'}
      </d:response>`,
      )
      return new Response((await result.text()).replace('</d:multistatus>', files.join('') + '</d:multistatus>'))
    }
  })
}

export async function checkPicker(page, dialog, capture) {
  const name = dialog.getByRole('textbox', { name: 'File name' })
  const field = dialog.getByRole('searchbox')
  const save = dialog.getByRole('button', { name: 'Save', exact: true })
  const folder = dialog.locator('[aria-current="location"]')
  await field.waitFor()
  await name.fill('Version 2')
  await dialog.getByRole('alert').waitFor()
  assert.equal(await name.getAttribute('aria-invalid'), 'true')
  assert.ok(await save.isDisabled())
  assert.ok(
    await name.evaluate((el) =>
      el
        .getAttribute('aria-describedby')
        .split(' ')
        .some((id) => document.getElementById(id)?.role === 'alert'),
    ),
  )
  await name.fill('bad/name')
  assert.equal(await name.getAttribute('aria-invalid'), 'true')
  await checkAccessibility(dialog)
  await capture('invalid-name')
  await page.emulateMedia({ colorScheme: 'dark' })
  await checkAccessibility(dialog)
  await page.emulateMedia({ colorScheme: 'light' })
  await name.fill('Budget')
  assert.equal(await name.getAttribute('aria-invalid'), 'false')
  assert.ok(await save.isEnabled())
  await field.fill('cafe')
  await capture('picker')
  await field.press('Enter')
  assert.equal(await page.evaluate(() => window.writes), 0, 'Searching should never submit the save form')
  await field.press('Escape')
  assert.equal(await field.inputValue(), '')
  assert.ok(await dialog.isVisible())
  await field.fill('cafe')
  await dialog.getByRole('button', { name: 'Café projects' }).click()
  await field.waitFor()
  assert.equal(await field.inputValue(), '')
  assert.ok(await folder.evaluate((el) => document.activeElement === el))
  await page.setViewportSize({ width: 320, height: 680 })
  await dialog.getByRole('button', { name: /Annual report/ }).click()
  await field.waitFor()
  await capture('nested')
  assert.ok(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth))
  assert.ok(
    await folder.evaluate((el) => {
      const current = el.getBoundingClientRect()
      const rail = el.parentElement.getBoundingClientRect()
      return current.left >= rail.left - 1 && current.right <= rail.right + 1
    }),
  )
  await dialog.getByRole('button', { name: 'Go up one folder' }).click()
  await field.waitFor()
  assert.equal((await folder.textContent()).trim(), 'Café projects')
  await page.evaluate(() => {
    window.fail = true
  })
  await dialog.getByRole('button', { name: 'My files' }).click()
  const retry = dialog.getByRole('button', { name: 'Try again' })
  await retry.waitFor()
  await page.evaluate(() => {
    window.fail = false
  })
  await retry.press('Enter')
  await field.waitFor()
  assert.ok(await folder.evaluate((el) => document.activeElement === el))
  await page.keyboard.press('Tab')
  assert.ok(await field.evaluate((el) => document.activeElement === el))
  await field.fill('no results')
  await dialog.getByText('No matches in this list.').waitFor()
  await dialog.getByRole('button', { name: 'Clear search' }).click()
  assert.equal(await field.inputValue(), '')
  assert.ok(await field.evaluate((el) => el === document.activeElement))
  assert.equal(await name.inputValue(), 'Budget')
  assert.equal(await page.evaluate(() => window.writes), 0)
}
