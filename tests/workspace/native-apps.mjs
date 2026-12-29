// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'

export async function calendarLinks(fixture) {
  const dates = await fixture({ width: 1180 })
  try {
    await dates.route('https://onespace.invalid/apps/calendar/**', (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><body id="body-user" class="wp-pane" data-wp-app="calendar"><main id="content-vue">Calendar</main></body>',
      }),
    )
    const openDate = async (path) =>
      dates.evaluate(
        (path) =>
          window.dispatchEvent(new CustomEvent('wp:navigate', { cancelable: true, detail: { app: 'calendar', path } })),
        path,
      )
    // Start with an in-flight root and redirect before it mounts, as with preloading.
    await dates.evaluate(() => {
      navigate('calendar')
      window.dispatchEvent(
        new CustomEvent('wp:navigate', { cancelable: true, detail: { app: 'calendar', path: 'week/2026-12-16' } }),
      )
    })
    const visibleDate = async (path) =>
      dates.waitForFunction(
        (path) =>
          document.querySelector('iframe[data-wp-pane=calendar]:not([inert])')?.contentDocument?.location.pathname ===
          '/apps/calendar/' + path,
        path,
      )
    await visibleDate('timeGridWeek/2026-12-16')
    await dates.waitForTimeout(1000) // The delayed loading banner must stay dismissed after 900 ms.
    assert.equal(await dates.locator('#wp-wait').isVisible(), false)
    await dates.evaluate(() => navigate('home'))
    await openDate('dag/2026-12-20')
    await visibleDate('timeGridDay/2026-12-20')
    await dates.evaluate(() => {
      document
        .querySelector('iframe[data-wp-pane=calendar]')
        .contentWindow.history.replaceState({}, '', '/apps/calendar/timeGridDay/2026-12-20/edit/full/1/next')
      navigate('home')
    })
    await openDate('week/2026-12-23')
    await dates.locator('#wp-wait.wp-wait-error').waitFor()
    assert.ok(dates.frames().some((frame) => frame.url().endsWith('/edit/full/1/next')))
    assert.ok((await dates.locator('#wp-wait a').getAttribute('href')).endsWith('/timeGridWeek/2026-12-23'))
  } finally {
    await dates.close()
  }
}

// A separately installed panel must work without any particular provider.
// Registering it must not remove another app from the user's catalogue.
export async function panelActions(fixture) {
  const example = await fixture({ lang: 'nl', width: 1380, sample: true })
  try {
    await example.waitForFunction(() => window.oneSpaceHost.assistantReady)
    await example.locator('#wp-rail .wp-all').click()
    const launcher = example.locator('#wp-launcher')
    for (const id of ['assistant', 'example']) {
      assert.equal(await launcher.locator('[data-app="' + id + '"]').count(), 1, id)
    }
    await example.keyboard.press('Escape')
    await example.getByRole('button', { name: 'Meer opties voor Roadmap.txt' }).click()
    await example.getByRole('button', { name: 'Voorbeeldactie voor bestanden' }).click()
    const context = await example.evaluate(() => mock.draft)
    assert.equal(context.kind, 'file')
    assert.equal(context.title, 'Roadmap.txt')
    assert.ok(context.href.endsWith('/f/1'))
    await example.evaluate(() => navigate('example'))
    await example.waitForFunction(() => mock.opened === 1)
    assert.equal(new URL(example.url()).hash, '#/helper')
  } finally {
    await example.close()
  }
}

export async function nativeTitles(fixture) {
  const page = await fixture({
    width: 1400,
    native: { current: 'settings', path: '/settings/user', title: 'Personal settings - Nextcloud' },
  })
  try {
    const current = page.locator('.wp-current')
    assert.equal(await current.innerText(), 'Personal settings')
    assert.equal(await page.title(), 'Personal settings · OneSpace')
    await page.evaluate(() => (document.title = 'Security – Nextcloud'))
    assert.equal(await current.innerText(), 'Security')
    assert.equal(await page.title(), 'Security · OneSpace')
    await page.route('https://onespace.invalid/apps/files/**', (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: '<body id="body-user" class="wp-pane" data-wp-app="files"><main id="content-vue" class="app-files"></main></body>',
      }),
    )
    await page.locator('#wp-rail [data-app=files]').click()
    await page.waitForFunction(() => document.title === 'Files · OneSpace')
    await page.evaluate(() => (document.title = 'Privacy - Nextcloud'))
    assert.equal(await page.title(), 'Files · OneSpace')
    await page.goBack()
    await page.waitForFunction(() => document.title === 'Privacy · OneSpace')
    assert.equal(await current.innerText(), 'Privacy')
  } finally {
    await page.close()
  }
}
