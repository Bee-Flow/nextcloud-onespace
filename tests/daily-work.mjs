// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'

// Wrap the workspace fixture's DAV implementation so the views and their
// lifecycle run normally and responses can arrive deliberately out of order.
function calendars() {
  const request = window.fetch
  const root = '/remote.php/dav/calendars/test/personal/'
  const secondary = '/remote.php/dav/calendars/test/secondary/'
  const resource = (href, props) =>
    '<d:response><d:href>' +
    href +
    '</d:href><d:propstat><d:prop>' +
    props +
    '</d:prop>' +
    '<d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response>'
  const xml = (href, props, other = '') =>
    new Response(
      '<d:multistatus xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav" xmlns:oc="http://owncloud.org/ns">' +
        resource(href, props) +
        other +
        '</d:multistatus>',
      { status: 207 },
    )
  const data = (lines) =>
    '<c:calendar-data>' +
    ['BEGIN:VCALENDAR', 'VERSION:2.0', ...lines, 'END:VCALENDAR', ''].join('\r\n') +
    '</c:calendar-data>'
  const day = (window.dayFixture = {
    count: 0,
    readable: true,
    access: true,
    enabled: true,
    tasks: 0,
    revision: 1,
    writes: [],
    done: false,
  })
  window.fetch = async (path, options = {}) => {
    if (new URL(path, location.href).searchParams.get('assigned') === '1') {
      return Response.json({
        boards: [
          {
            id: 'atlas',
            title: 'Project Atlas',
            role: 'owner',
            labels: [],
            lists: [{ id: 'todo' }],
            cards: [
              {
                id: 'review',
                title: 'Review final deck',
                status: 'todo',
                list: 'todo',
                priority: 'high',
                labels: [],
                assignees: ['test'],
                due: '2026-03-29',
              },
            ],
          },
        ],
      })
    }
    if (options.method === 'PROPFIND') {
      mock.discovery++
      if (!day.access) return new Response('', { status: 403 })
      const other = day.secondary
        ? resource(
            secondary,
            '<d:displayname>Production</d:displayname>' +
              '<c:supported-calendar-component-set><c:comp name="VTODO"/></c:supported-calendar-component-set>',
          )
        : ''
      return xml(
        root,
        '<d:displayname>Project</d:displayname>' +
          '<c:supported-calendar-component-set><c:comp name="VTODO"/><c:comp name="VEVENT"/></c:supported-calendar-component-set>' +
          '<oc:calendar-enabled>' +
          (day.enabled ? '1' : '0') +
          '</oc:calendar-enabled>' +
          '<d:current-user-privilege-set><d:privilege><d:write/></d:privilege></d:current-user-privilege-set>',
        other,
      )
    }
    if (options.method === 'REPORT' && options.body.includes('VEVENT')) {
      day.count++
      if (!day.readable) return new Response('', { status: 403 })
      const start = options.body.match(/c:expand start="(\d+)T/)?.[1]
      const dates = {
        20260328: ['20260329', 'Planning session'],
        20260329: ['20260330', 'Late response'],
        20260330: ['20260331', 'Team demo'],
      }
      const [date, title] = dates[start] || ['20260404', 'Outside selected day']
      if (title === 'Late response') {
        day.pending = options.signal
        await new Promise((resolve) => {
          day.release = resolve
        })
      }
      return xml(
        root + date + '.ics',
        data([
          'BEGIN:VEVENT',
          'UID:event',
          'DTSTART:' + date + 'T090000Z',
          'DTEND:' + date + 'T110000Z',
          'SUMMARY:' + title,
          'LOCATION:Studio two',
          'DESCRIPTION:Keep these notes in Calendar',
          'ATTENDEE:mailto:participant@example.invalid',
          'END:VEVENT',
        ]),
      )
    }
    if (options.method === 'REPORT') {
      if (new URL(path, location.href).pathname === secondary) {
        if (day.secondary !== 200) return new Response('', { status: day.secondary })
        return xml(
          secondary + 'ship.ics',
          '<d:getetag>"1"</d:getetag>' +
            data([
              'BEGIN:VTODO',
              'UID:ship',
              'SUMMARY:Check inventory',
              'DUE;VALUE=DATE:20260329',
              'URL:https://outside.invalid/f/44',
              'END:VTODO',
            ]),
        )
      }
      day.tasks++
      return xml(
        root + 'task.ics',
        '<d:getetag>"' +
          day.revision +
          '"</d:getetag>' +
          data([
            'BEGIN:VTODO',
            'UID:task',
            'SUMMARY:Check budget',
            'DUE;VALUE=DATE:20260329',
            'URL:https://onespace.invalid/f/44',
            'STATUS:' + (day.done ? 'COMPLETED' : 'NEEDS-ACTION'),
            'END:VTODO',
          ]),
      )
    }
    if (options.method === 'PUT' && new URL(path, location.href).pathname === root + 'task.ics') {
      day.writes.push(options.headers['If-Match'])
      if (options.headers['If-Match'] !== '"' + day.revision + '"') return new Response('', { status: 412 })
      day.revision++
      day.done = options.body.includes('STATUS:COMPLETED')
      return new Response(null, { status: 204, headers: { etag: '"' + day.revision + '"' } })
    }
    return request(path, options)
  }
}

async function linkedDraft(page) {
  const search = page.locator('.wp-file-search input')
  await page.keyboard.press('/')
  assert.ok(await search.evaluate((el) => el === document.activeElement))
  await search.fill('MISSING')
  await page.getByText('No matches in this list.').waitFor()
  await search.press('Escape')
  const preview = page.locator('.wp-resume .wp-card').first()
  const trigger = preview.locator('.wp-file-options')
  await trigger.press('ArrowDown')
  const menu = preview.locator('.wp-popover:popover-open')
  await menu.waitFor()
  const box = await menu.boundingBox()
  assert.ok(box.x > 8 && box.y > 8 && box.x + box.width <= 1440, 'Preview menu stays next to the file')
  assert.ok(
    await menu
      .locator('a')
      .first()
      .evaluate((el) => el === document.activeElement),
  )
  await menu.getByRole('button', { name: 'Create task' }).click()
  const editor = page.locator('.wt-editor[open]')
  await editor.waitFor()
  const title = editor.locator('[data-wt-field=title]')
  assert.equal(await title.inputValue(), 'Roadmap.txt')
  assert.equal(await editor.locator('.wt-file-link a').getAttribute('href'), 'https://onespace.invalid/f/1')
  assert.ok(!page.url().includes('Roadmap'))
  await editor.locator('.wt-file-link button').click()
  assert.equal(await editor.locator('.wt-file-link a').count(), 0)
  page.once('dialog', (dialog) => dialog.accept())
  await editor.locator('header button').click()
  await editor.waitFor({ state: 'detached' })
  assert.deepEqual(await page.evaluate(() => mock.writes), [])
  await page.evaluate(() => navigate('home'))
  await search.waitFor()
}

async function agenda(page, day) {
  const dates = day.locator('.wp-days button')
  assert.equal(await dates.count(), 7)
  const meeting = day.locator('.wp-meeting')
  await meeting.filter({ hasText: 'Planning session' }).waitFor()
  assert.equal(await day.locator('.wp-now').count(), 1)
  assert.equal(await page.evaluate(() => mock.discovery), 1)
  await day.getByText('Review final deck').waitFor()
  assert.equal(await day.locator('.wp-days [tabindex="0"]').count(), 1)
  await dates.first().press('ArrowRight')
  await page.waitForFunction(() => !!dayFixture.release)
  assert.equal(await dates.nth(1).getAttribute('aria-checked'), 'true')
  await page.keyboard.press('ArrowRight')
  assert.ok(await dates.nth(2).evaluate((el) => document.activeElement === el))
  await meeting.filter({ hasText: 'Team demo' }).waitFor()
  assert.ok(await page.evaluate(() => dayFixture.pending.aborted))
  await page.evaluate(() => dayFixture.release())
  await page.waitForFunction(() => document.querySelector('.wp-day-schedule')?.ariaBusy === 'false')
  assert.equal(await meeting.count(), 1)
  assert.ok((await meeting.innerText()).includes('Team demo'))
  assert.equal(await page.evaluate(() => dayFixture.tasks), 1)
  assert.equal(await day.locator('.wp-day-task').count(), 0)
  await day.locator('.wp-day-add').click()
  const editor = page.locator('.wt-editor[open]')
  await editor.waitFor()
  assert.equal(await editor.locator('[data-wt-field=due]').inputValue(), '2026-03-31')
  await editor.locator('header button').click()
  await editor.waitFor({ state: 'detached' })
  await page.evaluate(() => navigate('home'))
  await day.getByRole('button', { name: 'Create follow-up task for Team demo' }).click()
  await editor.waitFor()
  assert.equal(await editor.locator('[data-wt-field=title]').inputValue(), 'Follow up on Team demo')
  assert.equal(await editor.locator('[data-wt-field=due]').inputValue(), '2026-03-31')
  assert.equal(await editor.locator('[data-wt-field=description]').inputValue(), '')
  assert.ok(!page.url().includes('Team'))
  page.once('dialog', (dialog) => dialog.accept())
  await editor.locator('header button').click()
  await editor.waitFor({ state: 'detached' })
  assert.deepEqual(await page.evaluate(() => dayFixture.writes), [])
  await page.evaluate(() => navigate('home'))
  await dates.nth(2).press('Home')
  assert.equal(await dates.first().getAttribute('aria-checked'), 'true')
  await day.getByText('Check budget').waitFor()
}

async function editing(page, day) {
  const check = day.locator('.wp-day-check')
  const undo = day.locator('.wp-day-feedback button')
  await check.click()
  await undo.waitFor()
  assert.equal(await check.count(), 0)
  await undo.click()
  await check.waitFor()
  assert.deepEqual(await page.evaluate(() => dayFixture.writes), ['"1"', '"2"'])
  const url = 'https://onespace.invalid/f/44'
  const link = day.getByRole('link', { name: 'Open in Files · Check budget' })
  assert.equal(await link.getAttribute('href'), url)
  assert.equal(await link.getAttribute('rel'), 'noopener noreferrer')
  await day.getByText('Check budget').click()
  const editor = page.locator('.wt-editor[open]')
  await editor.waitFor()
  assert.equal(await editor.locator('[data-wt-field=title]').inputValue(), 'Check budget')
  assert.equal(await page.locator('.wt-row .wt-file-shortcut').getAttribute('href'), url)
  assert.equal(await editor.locator('.wt-file-link a').getAttribute('href'), url)
  await editor.locator('header button').click()
  await editor.waitFor({ state: 'detached' })
  await page.evaluate(() => navigate('home'))
  await page.waitForFunction(() => document.querySelector('.wp-day-tasks')?.ariaBusy === 'false')
  await page.evaluate(() => {
    dayFixture.revision++
  })
  await check.click()
  await day.locator('.wp-day-error').waitFor()
  assert.equal(await check.count(), 1)
  assert.equal(await undo.count(), 0)
  assert.equal(await page.evaluate(() => dayFixture.done), false)
}

async function permissions(page, day) {
  const refresh = day.locator('.wp-day-top button').first()
  await page.evaluate(() => {
    dayFixture.readable = false
  })
  await refresh.click()
  await day.getByText('Some events could not be loaded.', { exact: false }).waitFor()
  await day.getByText('Check budget').waitFor()
  assert.equal(await day.locator('.wp-meeting').count(), 0)
  await page.evaluate(() => {
    dayFixture.readable = true
  })
  await day.locator('.wp-day-schedule').getByRole('button', { name: 'Try again' }).click()
  await day.getByText('Planning session').waitFor()
  const count = await page.evaluate(() => {
    dayFixture.enabled = false
    return dayFixture.count
  })
  await refresh.click()
  await day.getByText('No events scheduled.').waitFor()
  assert.equal(await page.evaluate(() => dayFixture.count), count)
  await page.evaluate(() => {
    dayFixture.secondary = 200
  })
  await refresh.click()
  const inventory = day.getByText('Check inventory')
  await inventory.waitFor()
  assert.equal(await day.locator('.wp-day-task .wt-file-shortcut').count(), 1)
  await page.evaluate(() => {
    dayFixture.secondary = 503
  })
  await refresh.click()
  await day.getByText('Could not refresh Production.', { exact: false }).waitFor()
  await day.getByText('Check budget').waitFor()
  await day.getByText('Review final deck').waitFor()
  assert.equal(await inventory.count(), 0)
  await page.evaluate(() => {
    dayFixture.secondary = 200
  })
  await day.locator('.wp-day-tasks').getByRole('button', { name: 'Try again' }).click()
  await inventory.waitFor()
  await page.evaluate(() => {
    dayFixture.access = false
  })
  await refresh.click()
  await day.locator('.wp-day-tasks .wp-day-info button').waitFor()
  assert.equal(await day.getByText('Check budget').count(), 0)
  await day.getByText('Review final deck').waitFor()
  await day.getByRole('button', { name: 'Close My day' }).click()
  assert.ok(await page.locator('.wp-day-toggle').evaluate((el) => document.activeElement === el))
}

// The spring clock change deliberately produces a 23-hour first day.
export async function dailyWork(fixture) {
  const page = await fixture('en', 1440, false, false, '2026-03-29T10:20:00Z')
  try {
    assert.equal(await page.evaluate(() => mock.discovery), 0)
    await page.evaluate(calendars)
    await page.locator('.wp-day-toggle').click()
    const day = page.locator('#wp-day')
    await agenda(page, day)
    await editing(page, day)
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 820 })
      await page.waitForFunction(
        () =>
          document.getElementById('onespace-home').scrollWidth <= document.getElementById('onespace-home').clientWidth,
      )
    }
    await permissions(page, day)
    await page.evaluate(() => {
      dayFixture.access = true
    })
    await linkedDraft(page)
  } finally {
    await page.close()
  }
}
