// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { launch } from './launch.mjs'

const css = ['layout', 'shell', 'apps'].map((name) => readFileSync('onespace/css/' + name + '.css', 'utf8')).join('\n')
const browser = await launch()
try {
  const page = await browser.newPage({ viewport: { width: 320, height: 640 } })
  await page.setContent(`<!doctype html><html dir="rtl" lang="en"><style>${css}
    body { margin:0; --color-main-background:#1c2330; --color-main-text:#eef3ff }
    input { width:340px }
    .app-navigation { width:240px }
    .app-navigation-entry.active { background:purple!important }
    .active .app-navigation-entry-link { color:white!important }
    .app-navigation-entry-link { display:flex; min-height:44px }
    .app-navigation-entry__name { white-space:nowrap; overflow:hidden }
  </style><body id="body-user" data-theme-dark>
    <header id="header"><div class="header-start"></div></header>
    <main id="app-content" class="app-content">
      <section class="section"><h2>Personal information</h2>
        <div class="settings-section"><label>Name<input type="text"></label></div>
      </section>
      <section class="settings-section"><h2>Administration</h2></section>
      <div class="section" id="onespace-extensions"><h2>Extensions</h2></div>
    </main>
    <div id="content-vue" class="app-settings">
      <nav class="app-navigation">
        <div class="app-navigation-caption"><h2 class="app-navigation-caption__name">Personal</h2></div>
        <ul class="app-navigation-list">
          <li class="app-navigation-entry active">
            <a class="app-navigation-entry-link" href="#personal" aria-current="page">
              <span class="app-navigation-entry__name">Personal information and profile visibility</span>
            </a>
          </li>
        </ul>
        <div class="app-navigation-caption"><h2 class="app-navigation-caption__name">Administration</h2></div>
      </nav>
      <table class="user-list">
        <thead class="user-list__header"><tr class="header"><th class="header__cell">Account</th><th class="header__cell">Actions</th></tr></thead>
        <tbody><tr class="user-list__row" style="height:54px">
          <td class="row__cell">Sam</td><td class="row__cell row__cell--actions"><button>Edit</button></td>
        </tr></tbody>
      </table>
    </div></body></html>`)
  await page.evaluate(() => {
    window._nc_initial_state = new Map([
      ['#initial-state-onespace-navigation', { current: 'settings', links: { onespace: '/apps/onespace/' } }],
    ])
  })
  await page.addScriptTag({ path: 'onespace/js/layout.js' })
  const style = (selector, property) => page.locator(selector).evaluate((el, key) => getComputedStyle(el)[key], property)
  assert.equal(await style('section.section', 'backgroundColor'), 'rgb(28, 35, 48)')
  assert.equal(await style('section.settings-section', 'borderTopWidth'), '1px')
  assert.equal(await style('.section .settings-section', 'borderTopWidth'), '0px')
  assert.equal(await style('#onespace-extensions', 'borderTopWidth'), '0px')
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.keyboard.press('Tab')
  assert.equal(await style('input', 'outlineWidth'), '2px')
  await page.keyboard.press('Tab')
  const active = '[aria-current=page]'
  assert.equal(await style(active, 'outlineOffset'), '-2px')
  assert.equal(await style(active, 'color'), 'rgb(133, 186, 255)')
  assert.notEqual(await style('.app-navigation-entry', 'backgroundColor'), 'rgb(128, 0, 128)')
  assert.equal(await style('.app-navigation-list + .app-navigation-caption', 'borderTopWidth'), '1px')
  assert.ok(await page.locator('.app-navigation-entry__name').evaluate((el) => el.scrollWidth <= el.clientWidth))
  const normal = await style('.row__cell--actions', 'backgroundColor')
  assert.notEqual(await style('.header__cell:first-child', 'backgroundColor'), normal)
  assert.equal(await style('.user-list__header th:last-child', 'color'), await style('.header__cell:first-child', 'color'))
  await page.keyboard.press('Tab')
  assert.notEqual(await style('.row__cell--actions', 'backgroundColor'), normal)
  assert.equal(await style('.user-list__row', 'height'), '54px')
  await page.locator('#content-vue').evaluate((el) => { el.className = 'app-files' })
  assert.equal(await style('.app-navigation-entry', 'backgroundColor'), 'rgb(128, 0, 128)')
  await page.evaluate(() => { document.body.dataset.wpApp = 'files' })
  assert.equal(await style('section.section', 'borderTopWidth'), '0px')
} finally {
  await browser.close()
}
