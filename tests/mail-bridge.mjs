// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { build } from 'vite'

const markup = (count) =>
  `<nav class="schil__rail"><button data-rail="mail">Mail</button><button data-rail="agenda">Calendar</button>
    <output data-rail-teller>${count}</output></nav>`

async function embedded(browser, script, current, content) {
  const host = await browser.newPage()
  host.setDefaultTimeout(4000)
  await host.setContent('<iframe></iframe>')
  await host.evaluate(() => {
    window.visits = []
    window.mailStates = []
    window.oneSpaceHost = {
      navigate: (_frame, view) => visits.push(view.app),
      mail: (_frame, app, count) => mailStates.push([app, count]),
    }
  })
  const pane = host.frames()[1]
  await pane.setContent(content)
  await pane.addScriptTag({ content: script })
  await pane.evaluate(
    (app) => Bridge.connectEmbedded({ current: app, links: { beeflow_mail: '/apps/beeflow_mail/' } }),
    current,
  )
  return { host, pane }
}

async function checkShortcuts(browser, script) {
  const { host, pane } = await embedded(browser, script, 'files', '<button>Navigation</button><input>')
  try {
    await pane.locator('button').press('Control+Shift+Digit1')
    await pane.locator('input').press('Control+Shift+Digit2')
    await pane.locator('button').press('Control+Shift+Digit2')
    assert.deepEqual(await host.evaluate(() => visits), ['mail', 'calendar'])
  } finally {
    await host.close()
  }
}

async function checkMailState(browser, script, late) {
  const app = '<main id="beeflow-mail">' + markup('1') + '</main>'
  const { host, pane } = await embedded(browser, script, 'beeflow_mail', late ? '<main></main>' : app)
  const state = (app, count) =>
    host.waitForFunction(
      ([app, count]) => {
        const current = window.mailStates.at(-1)
        return current?.[0] === app && current[1] === count
      },
      [app, count],
    )
  try {
    if (late) await pane.evaluate((html) => document.body.insertAdjacentHTML('beforeend', html), app)
    await state('mail', '1')
    assert.ok(await pane.locator('body').evaluate((el) => el.classList.contains('wp-mail-integrated')))
    await pane.evaluate(() => {
      document.body.dataset.mpWeergave = 'agenda'
      document.querySelector('[data-rail-teller]').textContent = '2'
    })
    await state('calendar', '2')

    await pane.evaluate((html) => {
      document.querySelector('.schil__rail').outerHTML = html
    }, markup('3'))
    await state('calendar', '3')
    await pane.evaluate(() => document.getElementById('beeflow-mail').remove())
    await pane.waitForFunction(() => !document.body.classList.contains('wp-mail-integrated'))
    await pane.evaluate(
      (html) => {
        document.body.insertAdjacentHTML('beforeend', html)
        document.body.dataset.mpWeergave = 'mail'
      },
      '<main id="beeflow-mail">' + markup('4') + '</main>',
    )
    await state('mail', '4')
  } finally {
    await host.close()
  }
}

export async function checkMailBridge(browser) {
  const [bridge] = await build({
    configFile: false,
    logLevel: 'error',
    build: { write: false, lib: { entry: 'src/shell/bridge.js', name: 'Bridge', formats: ['iife'] } },
  })
  const script = bridge.output[0].code
  await checkShortcuts(browser, script)
  await checkMailState(browser, script, false)
  await checkMailState(browser, script, true)
}
