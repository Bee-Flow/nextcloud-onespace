// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { createWorkspace } from './fixture.mjs'

export async function checkPoker(browser) {
  const { page, mount, size, nav, main, requests, errors } = await createWorkspace(browser)
  const button = (name) => main.getByRole('button', { name, exact: true })
  const focused = (control) => control.evaluate((element) => element === document.activeElement)
  try {
    await mount(true)
    await size(320)
    await nav('Planning Poker')
    await main
      .locator('.pl-choices')
      .getByRole('button', { name: /Hulp bij de eerste aanmelding/ })
      .press('Enter')
    await button('Start round').press('Enter')
    const voteHeading = main.getByRole('heading', { name: 'Choose your estimate' })
    await voteHeading.waitFor()
    assert.ok(await focused(voteHeading), 'Starting the round moves focus to voting')
    const vote = button('Vote 5')
    await vote.press('Enter')
    await main.getByRole('heading', { name: 'Your vote is in' }).waitFor()
    assert.equal(await vote.getAttribute('aria-pressed'), 'true')
    assert.ok(await focused(vote), 'Voting keeps focus on the chosen card')
    await button('Reveal votes').press('Enter')
    const points = main.getByRole('spinbutton', { name: 'Agreed story points' })
    await points.waitFor()
    assert.ok(await focused(points), 'Revealing moves focus to the agreed points field')
    await points.fill('8')
    await points.press('Enter')
    const summary = main.getByText('Last estimate · 8 points', { exact: true })
    await summary.waitFor()
    assert.ok(await focused(summary), 'Finishing moves focus to the saved estimate')
    assert.deepEqual(requests, [
      { action: 'poker.start', data: { card: 'card2' } },
      { action: 'poker.vote', data: { roundId: 'poker-1', value: '5' } },
      { action: 'poker.reveal', data: { roundId: 'poker-1' } },
      { action: 'poker.finish', data: { roundId: 'poker-1', points: 8 } },
    ])
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
}
