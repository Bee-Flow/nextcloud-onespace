// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'

export async function bookingInvitation(page) {
  const tabs = page.locator('.bk-tabs button')
  await tabs.nth(1).press('Enter')
  const panel = page.locator('.bk-invite')
  const input = panel.locator('input[readonly]')
  const field = panel.locator('textarea')
  const url = await input.inputValue()
  const standard = await field.inputValue()
  assert.ok(standard.includes(url))

  const custom = 'Could we talk through the proposal this week?\n'
  await field.fill(custom)
  const repair = panel.locator('.bk-invite-repair')
  await repair.getByRole('status').waitFor()
  assert.match(await field.getAttribute('aria-describedby'), /\bbk-invitation-missing\b/)
  await repair.getByRole('button').press('Enter')
  await repair.waitFor({ state: 'hidden' })
  assert.equal(await field.inputValue(), custom + '\n' + url)
  assert.ok(await field.evaluate((el) => document.activeElement === el && el.selectionEnd === el.value.length))

  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (text) => {
          if (mock.clipboardBlocked) throw new Error('Clipboard blocked by the browser')
          mock.copiedInvitation = text
        },
      },
    })
  })
  const copy = panel.locator('.bk-actions button').first()
  await copy.press('Enter')
  assert.equal(await page.evaluate(() => mock.copiedInvitation), custom + '\n' + url)
  await page.evaluate(() => {
    mock.clipboardBlocked = true
  })
  await copy.press('Enter')
  const fallback = page.locator('#wp-bookings dialog[open] textarea')
  await fallback.waitFor()
  assert.equal(await fallback.inputValue(), custom + '\n' + url)
  await page.keyboard.press('Escape')
  await fallback.waitFor({ state: 'hidden' })
  assert.ok(await copy.evaluate((element) => document.activeElement === element))
  await page.evaluate(() => {
    delete navigator.clipboard
  })

  await panel.locator('.bk-actions .bk-text').press('Enter')
  assert.equal(await field.inputValue(), standard)
  assert.ok(await field.evaluate((el) => document.activeElement === el))
  assert.ok(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth))
  await tabs.first().press('Enter')
}
