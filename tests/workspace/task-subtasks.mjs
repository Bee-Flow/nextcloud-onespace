// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'

export async function taskSubtasks(fixture) {
  const page = await fixture({ width: 320, dark: true })
  const longTitle = 'Review the complete end-of-quarter summary before sharing it with the team'
  try {
    await page.evaluate((longTitle) => {
      const current = window.fetch
      const child = (href, title, status) => {
        const ical = [
          'BEGIN:VCALENDAR',
          'VERSION:2.0',
          'BEGIN:VTODO',
          'UID:' + href,
          'SUMMARY:' + title,
          'RELATED-TO;RELTYPE=PARENT:task',
          'STATUS:' + status,
          'END:VTODO',
          'END:VCALENDAR',
          '',
        ].join('\r\n')
        const url = '/remote.php/dav/calendars/test/personal/' + href + '.ics'
        return (
          '<d:response><d:href>' +
          url +
          '</d:href><d:propstat><d:prop><d:getetag>"1"</d:getetag>' +
          '<c:calendar-data>' +
          ical +
          '</c:calendar-data></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response>'
        )
      }
      window.fetch = async (path, options = {}) => {
        const response = await current(path, options)
        if (options.method !== 'REPORT' || response.status !== 207) return response
        const tasks = child('review', longTitle, 'NEEDS-ACTION') + child('draft', 'Draft the summary', 'COMPLETED')
        return new Response((await response.text()).replace('</d:multistatus>', tasks + '</d:multistatus>'), {
          status: 207,
        })
      }
      window.navigate('tasks')
    }, longTitle)

    const parentTitle = page.locator('.wt-title').getByText('Rapport', { exact: true })
    await page.locator('#wp-tasks .wt-open').filter({ has: parentTitle }).click()
    const editor = page.locator('.wt-editor[open]')
    const list = editor.getByRole('region', { name: 'Subtasks' }).getByRole('list')
    await list.waitFor()
    assert.equal(await list.getByRole('listitem').count(), 2)
    const complete = list.getByRole('button', { name: 'Complete ' + longTitle })
    const reopen = list.getByRole('button', { name: 'Reopen Draft the summary' })
    assert.equal(await complete.getAttribute('aria-pressed'), 'false')
    assert.equal(await reopen.getAttribute('aria-pressed'), 'true')
    assert.ok(await list.evaluate((el) => el.scrollWidth === el.clientWidth))
    const target = await complete.boundingBox()
    assert.ok(target.width >= 44 && target.height >= 44)

    const notes = editor.locator('[data-wt-field=description]')
    const open = list.getByRole('button', { name: longTitle, exact: true })
    await notes.fill('Review draft')
    assert.equal(await open.isDisabled(), true)
    await notes.clear()
    await open.press('Enter')
    assert.equal(await editor.locator('[data-wt-field=title]').inputValue(), longTitle)
    assert.equal(await editor.locator('.wt-parent').innerText(), 'Rapport')
  } finally {
    await page.close()
  }
}
