// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { checkAccessibility } from './accessibility.mjs'

// Both results have the same display name. Only the ID identifies the recipient.
async function mockSharing(page) {
  await page.evaluate(() => {
    const original = window.fetch
    window.invites = []
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined })
    window.fetch = async (url, options) => {
      if (url.includes('/sharees?')) {
        if (window.failSearch) return new Response(null, { status: 500 })
        const users = ['alex', 'alex.international.research.office'].map((shareWith) => ({
          label: 'Alex Jones',
          value: { shareWith, shareType: 0 },
        }))
        return Response.json({ ocs: { meta: { status: 'ok' }, data: { users } } })
      }
      if (url.endsWith('/editors/42/invite')) {
        window.invites.push(JSON.parse(options.body))
        return Response.json({})
      }
      return original(url, options)
    }
  })
}

export async function checkSharing(page, capture) {
  await mockSharing(page)
  await page.locator('.oe-bar').getByRole('button', { name: 'Share', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Share', exact: true })
  const field = dialog.getByRole('searchbox', { name: 'Find a person' })
  const results = dialog.locator('.oe-results button')
  const access = dialog.getByRole('combobox', { name: 'Permissions' })
  await field.fill('Alex')
  await results.nth(1).waitFor()
  await checkAccessibility(dialog)
  await capture('people')
  const focused = (locator) => locator.evaluate((el) => el === document.activeElement)
  await field.press('ArrowDown')
  assert.ok(await focused(results.first()))
  await page.keyboard.press('ArrowDown')
  assert.ok(await focused(results.nth(1)))
  await page.keyboard.press('Escape')
  assert.ok(await focused(field))
  await field.press('ArrowUp')
  await page.keyboard.press('Enter')
  await access.waitFor()
  await checkAccessibility(dialog)
  await capture('review')
  assert.ok(
    await access.evaluate((el) =>
      document
        .getElementById(el.getAttribute('aria-describedby'))
        ?.textContent.includes('alex.international.research.office'),
    ),
  )
  assert.ok(await dialog.getByText('alex.international.research.office', { exact: true }).isVisible())
  assert.ok(await focused(access))
  assert.ok(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth))
  assert.equal(await access.inputValue(), 'false')
  await access.selectOption({ label: 'Can edit' })
  await dialog.getByRole('button', { name: 'Choose someone else' }).click()
  assert.ok(await focused(field))
  await page.evaluate(() => {
    window.failSearch = true
  })
  await field.fill('Alex')
  await dialog.getByRole('alert').waitFor()
  await page.evaluate(() => {
    window.failSearch = false
  })
  await dialog.getByRole('button', { name: 'Try again' }).click()
  await results.nth(1).click()
  assert.equal(await access.inputValue(), 'false')
  assert.deepEqual(await page.evaluate(() => window.invites), [])
  await page.setViewportSize({ width: 1024, height: 740 })
  await page.emulateMedia({ colorScheme: 'dark' })
  await checkAccessibility(dialog)
  await capture('review-desktop')
  await dialog.getByRole('button', { name: 'Share', exact: true }).click()
  await dialog.getByText('Shared with Alex Jones.', { exact: true }).waitFor()
  assert.ok(await focused(field))
  assert.deepEqual(await page.evaluate(() => window.invites), [
    { recipient: 'alex.international.research.office', edit: false, path: '/Budget.graphml', etag: 'first' },
  ])
  await dialog.getByRole('button', { name: 'Copy link' }).click()
  const manual = dialog.getByRole('textbox', { name: 'Link', exact: true })
  await manual.waitFor()
  assert.ok(await focused(manual))
  assert.ok(await manual.evaluate((el) => el.selectionStart === 0 && el.selectionEnd === el.value.length))
  await dialog.getByRole('button', { name: 'Close', exact: true }).click()
}
