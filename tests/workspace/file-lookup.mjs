// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'

// Search only when requested. A failed next page can be retried without
// losing prior matches. A late reply cannot replace another query.
function fileProvider() {
  const request = window.fetch
  const files = (window.fileFixture = { calls: [], retry: false })
  window.fetch = async (path, options = {}) => {
    const url = new URL(path, location.href)
    if (!url.pathname.endsWith('/search/providers/files/search')) return request(path, options)
    const term = url.searchParams.get('term')
    const offset = Number(url.searchParams.get('cursor'))
    files.calls.push({ term, offset })
    if (term === 'Empty') return Response.json({ ocs: { meta: { status: 'ok' }, data: { entries: [] } } })
    if (term === 'Delayed' || (term === 'Slow' && offset > 0)) {
      files.signal = options.signal
      await new Promise((resolve) => {
        files.release = resolve
      })
    }
    if (offset > 0 && !files.retry) {
      files.retry = true
      return new Response('', { status: 503 })
    }
    const entries = Array.from({ length: offset === 0 ? 20 : 2 }, (_, i) => {
      const fileId = String(offset + i + 1)
      const title = term + ' ' + fileId + '.txt'
      return { title, resourceUrl: 'https://other.invalid/', attributes: { fileId, path: '/Archive/' + title } }
    })
    return Response.json({ ocs: { meta: { status: 'ok' }, data: { entries, cursor: offset + 20 } } })
  }
}

export async function fileLookup(fixture) {
  const page = await fixture({ width: 320, dark: true })
  try {
    await page.evaluate(fileProvider)
    const field = page.locator('.wp-file-search input')
    const trigger = page.getByRole('button', { name: 'Search all files', exact: true })
    const lookup = page.locator('.wp-lookup')
    await field.fill('Delayed')
    await trigger.waitFor()
    assert.deepEqual(await page.evaluate(() => fileFixture.calls), [])
    await trigger.click()
    await page.waitForFunction(() => !!fileFixture.release)
    await field.fill('Roadmap')
    await trigger.waitFor()
    assert.ok(await page.evaluate(() => fileFixture.signal.aborted))
    await page.evaluate(() => fileFixture.release())
    await page.locator('.wp-row').getByText('Roadmap.txt').waitFor()
    assert.equal(await lookup.count(), 0)
    await trigger.click()
    const matches = lookup.locator('.wp-lookup-row > a')
    await matches.nth(19).waitFor()
    assert.equal(
      await lookup.locator('.wp-lookup-heading strong').textContent(),
      'Matching files and folders in OneSpace',
    )
    assert.equal(await matches.first().getAttribute('href'), '/f/1')
    assert.ok(await page.locator('#onespace-home').evaluate((el) => el.scrollWidth <= el.clientWidth))
    const more = lookup.getByRole('button', { name: 'Show more' })
    const retry = lookup.getByRole('button', { name: 'Try again' })
    await more.press('Enter')
    await retry.waitFor()
    assert.ok(await retry.evaluate((el) => el === document.activeElement))
    assert.equal(await matches.count(), 20)
    await retry.press('Enter')
    await matches.nth(21).waitFor()
    assert.ok(await matches.nth(20).evaluate((el) => el === document.activeElement))
    assert.equal(await matches.count(), 22)
    assert.equal(await matches.last().getAttribute('href'), '/f/22')
    assert.deepEqual(await page.evaluate(() => fileFixture.calls.map((call) => call.offset)), [0, 0, 20, 20])
    await matches.last().press('Escape')
    await trigger.waitFor()
    assert.ok(await trigger.evaluate((el) => el === document.activeElement))
    assert.ok(!page.url().includes('Roadmap'))
    await field.fill('Empty')
    await trigger.press('Enter')
    await lookup.getByRole('button', { name: 'Clear filters' }).press('Enter')
    assert.ok(await field.evaluate((el) => el === document.activeElement))
    assert.equal(await field.inputValue(), '')

    await field.fill('Slow')
    await trigger.press('Enter')
    await more.press('Enter')
    await page.waitForFunction(() => fileFixture.calls.at(-1)?.offset === 20)
    await field.focus()
    await page.evaluate(() => fileFixture.release())
    await matches.nth(21).waitFor()
    assert.ok(await field.evaluate((el) => el === document.activeElement))
  } finally {
    await page.close()
  }
}
