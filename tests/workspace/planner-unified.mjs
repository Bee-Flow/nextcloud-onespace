// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'

// Reuse the workspace fixture's DAV list. Both board reads and the assigned
// feed must describe the same card, including a change in effective access.
async function assignCard() {
  const request = window.fetch
  const path = '/apps/onespace/planner/boards'
  const { board } = await (await request(path + '/atlas', { method: 'GET' })).json()
  const card = board.cards[0]
  Object.assign(card, { title: 'Review release notes', assignees: ['test'], priority: 'high', due: '2026-04-15' })
  board.lists.push({ id: 'done', title: 'Done', done: true, color: '#008363' })
  board.role = 'viewer'
  mock.board = board
  mock.boardWrites = []
  window.fetch = async (input, options = {}) => {
    const { pathname } = new URL(input, location.href)
    if (options.method === 'REPORT' && options.body.includes('VEVENT')) {
      const event = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'BEGIN:VEVENT',
        'UID:release',
        'SUMMARY:Release demo',
        'DTSTART:20260416T090000Z',
        'DTEND:20260416T100000Z',
        'END:VEVENT',
        'END:VCALENDAR',
        '',
      ].join('\r\n')
      return new Response(
        `<d:multistatus xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">
           <d:response><d:href>${pathname}release.ics</d:href><d:propstat>
             <d:prop><c:calendar-data>${event}</c:calendar-data></d:prop>
             <d:status>HTTP/1.1 200 OK</d:status>
           </d:propstat></d:response>
         </d:multistatus>`,
        { status: 207 },
      )
    }
    if (pathname === path && options.method === 'GET') return Response.json({ boards: [board] })
    if (pathname === path + '/atlas') {
      if (options.method === 'POST') {
        const change = JSON.parse(options.body)
        mock.boardWrites.push(change)
        if (board.role === 'viewer' || change.version !== board.version) return new Response('', { status: 403 })
        Object.assign(card, change.data)
        board.version++
      }
      return Response.json({ board })
    }
    return request(input, options)
  }
}

async function launcher(page) {
  const rail = page.locator('#wp-rail')
  assert.equal(await rail.locator('[data-app=planner]').count(), 1)
  assert.equal(await rail.locator('[data-app=tasks]').count(), 0)
  await rail.locator('.wp-all').click()
  const menu = page.locator('#wp-launcher')
  assert.equal(await menu.locator('[data-app=tasks]').count(), 0)
  await menu.getByRole('searchbox').fill('My tasks')
  assert.equal(await menu.locator('[data-app=planner]').count(), 1)
  await page.keyboard.press('Escape')
}

async function quickDrafts(page, select) {
  const form = page.locator('#wp-tasks .wt-quick')
  const quick = form.locator('input')
  const destination = form.locator('.wt-destination')
  await select('Project')
  const viewport = page.viewportSize()
  await page.setViewportSize({ width: 320, height: 820 })
  await quick.fill('Project notes')
  assert.equal(await destination.innerText(), 'Add to Project')
  assert.equal(await quick.getAttribute('aria-describedby'), await destination.getAttribute('id'))
  assert.ok(await form.evaluate((el) => el.scrollWidth === el.clientWidth))
  assert.ok(await form.getByRole('button', { name: 'Add', exact: true }).isVisible())
  await page.setViewportSize(viewport)
  await select('My day')
  assert.equal(await quick.inputValue(), '')
  await quick.fill('Today only')
  await page.locator('.wp-days [aria-current=date]').press('ArrowRight')
  assert.equal(await quick.inputValue(), '')
  await quick.fill('Tomorrow only')
  await select('Boards')
  await select('Project')
  assert.equal(await quick.inputValue(), 'Project notes')
  await select('My day')
  assert.equal(await quick.inputValue(), 'Tomorrow only')
  await page.locator('.wp-days [aria-checked=true]').press('Home')
  assert.equal(await quick.inputValue(), 'Today only')
  await quick.clear()
  assert.equal(await page.evaluate(() => mock.quick), undefined)
}

async function agenda(page) {
  const tasks = page.locator('#wp-tasks')
  const calendar = tasks.locator('#wt-agenda')
  await calendar.getByText('No events scheduled.').waitFor()
  await tasks.locator('.wp-days [aria-current=date]').press('ArrowRight')
  await calendar.getByRole('button', { name: 'Create follow-up task for Release demo' }).click()
  const editor = tasks.locator('dialog.wt-editor[open]')
  assert.equal(await editor.locator('[data-wt-field=title]').inputValue(), 'Follow up on Release demo')
  assert.equal(await editor.locator('[data-wt-field=due]').inputValue(), '2026-04-16')
  assert.ok(!page.url().includes('Release'))
  page.once('dialog', (dialog) => dialog.accept())
  await editor.locator('header button').click()
  await editor.waitFor({ state: 'detached' })
}

async function personal(page, select) {
  const tasks = page.locator('#wp-tasks')
  const rows = tasks.locator('.wt-row')
  const assigned = rows.filter({ hasText: 'Review release notes' })
  await page.evaluate(() => (location.hash = '/tasks'))
  await assigned.waitFor()
  await tasks.locator('.wt-row:not(.wt-project)').waitFor()
  assert.equal(await rows.count(), 2)

  const search = tasks.getByRole('searchbox', { name: 'Search tasks' })
  await tasks.focus()
  await page.keyboard.press('/')
  assert.ok(await search.evaluate((el) => document.activeElement === el))
  await search.fill('release notes')
  assert.equal(await rows.count(), 1)
  await tasks.locator('.wt-toolbar').getByRole('button', { name: 'Clear search' }).click()
  assert.equal(await search.inputValue(), '')
  assert.ok(await search.evaluate((el) => document.activeElement === el))
  await search.fill('Rapport')
  await search.press('Escape')
  assert.equal(await search.inputValue(), '')
  await search.fill('unmatched placeholder')
  await tasks.locator('.wt-empty').getByRole('button', { name: 'Clear search' }).click()
  assert.equal(await rows.count(), 2)
  assert.ok(await search.evaluate((el) => document.activeElement === el))

  await page.getByRole('button', { name: 'My tasks in Project Atlas · 1 open' }).click()
  await page.waitForURL('**/#/planner/tasks/board/atlas')
  assert.equal(await rows.count(), 1)
  await assigned.waitFor()
  assert.equal(await page.locator('#wp-rail [data-app=planner]').getAttribute('aria-current'), 'page')
  assert.equal(await page.locator('.wp-current').innerText(), 'Planner')

  await select('Project')
  await page.waitForURL('**/#/planner/tasks/list/personal')
  assert.equal(await rows.count(), 1)
  await page.evaluate(() => (location.hash = '/planner/tasks/list/no-longer-shared'))
  await tasks.getByText('This list is no longer available.').waitFor()
  await page.waitForURL('**/#/planner/tasks')
  assert.equal(await rows.count(), 2)
  await quickDrafts(page, select)
  await page.waitForURL('**/#/planner/tasks/day')
  await agenda(page)
  await select('My tasks')
  await page.waitForURL('**/#/planner/tasks')
  await page.goBack()
  await page.waitForURL('**/#/planner/tasks/day')
  await page.goForward()
  await assigned.waitFor()

  for (const name of ['Important', 'Planned', 'Assigned to me']) {
    await select(name)
    await tasks.getByRole('heading', { name, level: 2, exact: true }).waitFor()
    assert.equal(await rows.count(), 1, name)
    assert.equal(await assigned.count(), 1, name)
  }
  await page.waitForURL('**/#/planner/tasks/assigned')
  const check = assigned.locator('.wt-check')
  assert.ok(await check.isDisabled(), 'A viewer cannot complete a card from My tasks')
  await page.evaluate(() => (mock.board.role = 'editor'))
  await tasks.getByRole('button', { name: 'Refresh tasks' }).click()
  await check.click()
  await assigned.waitFor({ state: 'detached' })
  await select('Completed')
  await assigned.locator('.wt-check[aria-pressed=true]').click()
  await assigned.waitFor({ state: 'detached' })
  assert.deepEqual(await page.evaluate(() => mock.boardWrites), [
    { version: 1, action: 'card.update', data: { id: 'one', status: 'done', list: 'done' } },
    { version: 2, action: 'card.update', data: { id: 'one', status: 'todo', list: 'todo' } },
  ])
  await select('Assigned to me')
  await assigned.locator('.wt-open').click()
  await page.waitForURL('**/#/planner/atlas/kaart/one')
  const card = page.locator('#wp-planner > dialog.pl-aside[open] [data-pl-field=title]')
  assert.equal(await card.inputValue(), 'Review release notes')
  await page.keyboard.press('Escape')
  await card.waitFor({ state: 'hidden' })
}

async function boards(page, select, sidebar) {
  const board = page.locator('#wp-planner')
  const card = board.locator('.pl-card-title button').filter({ hasText: 'Review release notes' })
  await select('My tasks')
  await sidebar.locator('[data-destination="sprints"]').press('Enter')
  await board.locator('.pl-sprints').waitFor()
  assert.equal(await page.evaluate(() => document.activeElement.dataset.destination), 'sprints')
  await select('Boards')
  await card.waitFor()
  await sidebar.locator('[data-destination="all"]').press('Enter')
  await page.locator('#wp-tasks').waitFor()
  assert.equal(await page.evaluate(() => document.activeElement.dataset.destination), 'all')
  await sidebar.locator('.pw-boards button').filter({ hasText: 'Project Atlas' }).click()
  await card.waitFor()

  await page.setViewportSize({ width: 390, height: 820 })
  await sidebar.waitFor({ state: 'hidden' })
  const toggle = board.locator('.pl-project .pw-toggle')
  await toggle.press('Enter')
  await sidebar.waitFor()
  assert.ok(await board.evaluate((el) => el.inert))
  await page.keyboard.press('Escape')
  await sidebar.waitFor({ state: 'hidden' })
  assert.ok(await toggle.evaluate((el) => el === document.activeElement))
  await toggle.click()
  await select('My day')
  await sidebar.waitFor({ state: 'hidden' })
  const tasks = page.locator('#wp-tasks')
  const calendar = tasks.locator('.wt-agenda-toggle')
  await tasks.locator('.wp-days [aria-current=date]').press('ArrowRight')
  await calendar.getByText('1 event', { exact: true }).waitFor()
  assert.ok(await tasks.locator('#wt-agenda-events').isHidden())
  await calendar.click()
  await tasks.locator('.wp-meeting').filter({ hasText: 'Release demo' }).waitFor()
  assert.ok(await tasks.locator('.wt-scroll').evaluate((el) => el.clientHeight > 90))
  await calendar.click()
  await tasks.locator('.wt-heading .wt-mobile').click()
  await tasks.locator('.wt-surface[inert]').waitFor()
  await select('Sprints')
  await board.locator('.pl-sprints').waitFor()
  await sidebar.waitFor({ state: 'hidden' })
  assert.ok(await board.evaluate((el) => !el.inert && el.scrollWidth <= el.clientWidth))
}

async function taskDraft(page) {
  // Old bookmarks and the one-time intent used by the Mail action both
  // open a personal task. Neither action may create a board or leak a title.
  const title = page.locator('#wp-tasks > dialog.wt-editor[open] [data-wt-field=title]')
  await page.evaluate(() => (location.hash = '/tasks/nieuw'))
  assert.equal(await title.inputValue(), '')
  await title.press('Escape')
  await title.waitFor({ state: 'hidden' })
  await page.evaluate(() => {
    window.dispatchEvent(
      new CustomEvent('wp:navigate', {
        cancelable: true,
        detail: { app: 'tasks', path: 'nieuw', draft: { title: 'Review contract' } },
      }),
    )
  })
  assert.equal(await title.inputValue(), 'Review contract')
  assert.ok(!page.url().includes('contract'))
  assert.deepEqual(await page.evaluate(() => mock.writes), [])
  assert.equal(await page.evaluate(() => mock.boardWrites.length), 2)
}

export async function unifiedPlanner(fixture) {
  const page = await fixture({ width: 1450, time: '2026-04-15T10:00:00Z' })
  const sidebar = page.locator('.wt-sidebar:visible')
  const select = (name) =>
    sidebar
      .locator('nav button')
      .filter({ has: page.getByText(name, { exact: true }) })
      .click()
  try {
    await page.evaluate(assignCard)
    await launcher(page)
    await personal(page, select)
    await boards(page, select, sidebar)
    await taskDraft(page)
  } finally {
    await page.close()
  }
}
