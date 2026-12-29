// SPDX-License-Identifier: AGPL-3.0-or-later
// Exercise the public booking presentation without a Nextcloud server.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { launch } from './launch.mjs'

const css = readFileSync(new URL('../onespace/css/bookings-public.css', import.meta.url), 'utf8')
const script = readFileSync(new URL('../onespace/js/bookings-public.js', import.meta.url), 'utf8')

async function checkBookingBrand(browser) {
  const page = await browser.newPage({ viewport: { width: 320, height: 800 } })
  const state = Buffer.from(JSON.stringify({ createTalkRoom: true })).toString('base64')
  for (const name of ['Nextcloud', 'Studio']) {
    await page.setContent(`<!doctype html><html lang="en"><head><style>${css}</style></head>
      <body id="body-public">
        <header id="header"><div id="nextcloud"><span class="header-title">${name}</span></div></header>
        <input type="hidden" id="initial-state-calendar-config" value="${state}">
        <main id="appointment-booking"><div class="booking-details"><h1 class="booking__name">Meeting</h1></div></main>
      </body></html>`)
    await page.addScriptTag({ content: script })
    assert.equal(await page.locator('.bk-public-brand').textContent(), 'OneSpace')
    assert.equal(await page.locator('.header-title').isVisible(), name === 'Studio')
    assert.equal(await page.locator('.bk-public-video').textContent(), 'Talk')
  }
  await page.close()
}

async function checkPublicDetails(browser) {
  const place = 'Réunion à Zürich · 東京'
  const state = Buffer.from(JSON.stringify({ length: 1800, location: place }), 'utf8').toString('base64')
  const page = await browser.newPage({ viewport: { width: 320, height: 800 } })
  await page.setContent(`<!doctype html><html lang="en"><body id="body-public">
    <input type="hidden" id="initial-state-calendar-config" value="${state}">
    <main id="appointment-booking">
      <div class="booking__config-user-info"><h1 class="booking__name">Meeting</h1></div>
      <div class="dp__calendar">
        <div class="dp__calendar_header_item" aria-label="Sunday">Mo</div>
        <div class="dp__calendar_item" id="dp-2026-12-14"></div>
      </div>
    </main></body></html>`)
  await page.addScriptTag({ content: script })
  assert.equal(await page.locator('.bk-public-pin').textContent(), place)
  assert.equal(await page.locator('.bk-public-clock').textContent(), '30 minutes')
  assert.equal(await page.locator('.dp__calendar_header_item').getAttribute('aria-label'), 'Mo (Monday)')
  await page.evaluate(() => {
    const details = document.createElement('div')
    details.className = 'booking-details'
    details.innerHTML = '<h2 class="booking__name">Meeting</h2>'
    document.querySelector('#appointment-booking').append(details)
  })
  assert.equal(await page.locator('.booking-details .bk-public-pin').textContent(), place)
  assert.equal(await page.locator('.booking__config-user-info .bk-public-info').count(), 1)
  await page.close()
}

function publicPage(direction, markup) {
  return `<!doctype html><html lang="${direction === 'rtl' ? 'ar' : 'en'}" dir="${direction}"><head><style>
    body { margin: 0; --color-main-background: white; --color-main-text: #222 }
    * { box-sizing: border-box }
    .booking__slots { display: grid }
    .button-vue { height: 44px; white-space: nowrap }
    .button-vue__text { display: block; white-space: nowrap }
    ${css}
  </style></head><body id="body-public"><div id="content" class="app-calendar">
    <main id="appointment-booking"><div class="booking__container">
      <div id="guest-content-vue">${markup}</div>
    </div></main></div></body></html>`
}

async function checkSlotLayout(page, width, direction) {
  await page.setContent(
    publicPage(
      direction,
      `<div class="booking">
      <div class="booking__config-user-info"><h1 class="booking__name">Meeting</h1></div>
      <div class="booking__date-selection"><h2 class="booking__date-header">Choose a date</h2></div>
      <div class="booking__slot-selection"><h5>Choose a time</h5><div class="booking__slots">
        <button class="appointment-slot">A very long translated appointment time</button>
      </div></div></div>`,
    ),
  )
  const slot = page.locator('.appointment-slot')
  await page.keyboard.press('Tab')
  assert.equal(await slot.evaluate((element) => document.activeElement === element), true)
  const geometry = await slot.evaluate((element) => ({
    height: element.getBoundingClientRect().height,
    scrollHeight: element.scrollHeight,
    clientHeight: element.clientHeight,
    outline: getComputedStyle(element).outlineStyle,
  }))
  assert.ok(geometry.height >= 44, `slot too short at ${width}px`)
  assert.ok(geometry.scrollHeight <= geometry.clientHeight, `slot text clipped at ${width}px`)
  assert.notEqual(geometry.outline, 'none', `keyboard focus invisible at ${width}px`)
  assert.ok(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    `horizontal overflow at ${width}px`,
  )
  const corners = await page.locator('.booking__config-user-info').evaluate((element) => {
    const style = getComputedStyle(element)
    return [style.borderStartStartRadius, style.borderStartEndRadius]
  })
  assert.deepEqual(corners, ['15px', width <= 895 ? '15px' : '0px'])
}

async function checkConfirmationLayout(page, width, direction) {
  const [back, confirm] =
    direction === 'rtl'
      ? ['العودة لاختيار موعد آخر', 'تأكيد حجز الموعد وإرسال رسالة التأكيد']
      : ['Go back to choose another appointment', 'Confirm appointment and send the confirmation email']
  await page.setContent(
    publicPage(
      direction,
      `<article class="booking-appointment-details">
      <div class="booking-appointment-wrapper">
        <div class="booking-details">Appointment details</div><div class="appointment-details">Guest details</div>
      </div>
      <div class="buttons">
        <button class="button-vue"><span class="button-vue__text">${back}</span></button>
        <button class="button-vue button-vue--primary"><span class="button-vue__text">${confirm}</span></button>
      </div></article>`,
    ),
  )
  const actions = page.locator('.booking-appointment-details .buttons')
  assert.ok(
    await actions.evaluate((element) => element.scrollWidth <= element.clientWidth),
    `actions overflow at ${width}px ${direction}`,
  )
  for (const button of await actions.getByRole('button').all()) {
    assert.ok(
      await button.evaluate((element) => {
        const label = element.querySelector('.button-vue__text')
        return element.getBoundingClientRect().height >= 44 && label.scrollWidth <= label.clientWidth
      }),
      `action text clipped or target too short at ${width}px ${direction}`,
    )
  }
  assert.equal(
    await page.locator('.booking-details').evaluate((element) => getComputedStyle(element).borderEndStartRadius),
    '0px',
  )
}

const browser = await launch()
try {
  await checkBookingBrand(browser)
  await checkPublicDetails(browser)
  for (const width of [320, 768, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 800 } })
    for (const direction of ['ltr', 'rtl']) {
      await checkSlotLayout(page, width, direction)
      await checkConfirmationLayout(page, width, direction)
    }
    await page.close()
  }
} finally {
  await browser.close()
}
