// SPDX-License-Identifier: AGPL-3.0-or-later
// Presentation only. Calendar owns all requests, form data and booking controls.
;(() => {
  function start() {
    const root = document.querySelector('#appointment-booking')
    if (!root) return
    // Keep an organisation's custom logo, title and links intact.
    const header = document.querySelector('#body-public #header #nextcloud')
    if (header && !header.querySelector('.bk-public-brand')) {
      const brand = document.createElement('span')
      brand.className = 'bk-public-brand'
      brand.textContent = 'OneSpace'
      if (!header.querySelector('a') && header.querySelector('.header-title')?.textContent.trim() === 'Nextcloud') {
        header.classList.add('bk-standard')
      }
      header.prepend(brand)
    }
    const locale = document.documentElement.lang || navigator.language
    const day = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' })
    const duration = new Intl.NumberFormat(locale, { style: 'unit', unit: 'minute', unitDisplay: 'long' })

    // Use only details already published on Calendar's public page.
    const details = []
    try {
      const field = document.getElementById('initial-state-calendar-config')
      const bytes = Uint8Array.from(atob(field.value), (character) => character.charCodeAt(0))
      const data = JSON.parse(new TextDecoder().decode(bytes))
      if (data.length > 0) details.push(['clock', duration.format(data.length / 60)])
      const place = data.createTalkRoom ? 'Talk' : data.location
      if (place) details.push([data.createTalkRoom ? 'video' : 'pin', place])
      const zone = data.availability?.timezoneId
      if (data.start && data.end && zone) {
        const dates = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: zone })
        const first = new Date(data.start * 1000)
        const last = new Date((data.end - 1) * 1000)
        details.push(['date', dates.formatRange(first, last) + ' (' + zone + ')'])
      }
    } catch {
      /* Missing or changed Calendar metadata leaves the native view. */
    }

    function present() {
      // The datepicker may start its week on Monday while aria-labels still
      // start on Sunday. Map each heading to the actual date in its column.
      for (const grid of root.querySelectorAll('.dp__calendar')) {
        const cells = grid.querySelectorAll('.dp__calendar_item')
        const headers = grid.querySelectorAll('.dp__calendar_header_item')
        headers.forEach((header, index) => {
          const iso = cells[index]?.id.match(/^dp-(\d{4}-\d{2}-\d{2})$/)?.[1]
          if (!iso) return
          const date = new Date(iso + 'T12:00:00Z')
          if (isNaN(date.getTime())) return
          // Keep the visible abbreviation verbatim for speech input.
          const label = header.textContent.trim()
          const weekday = day.format(date)
          const name = label && label !== weekday ? label + ' (' + weekday + ')' : weekday
          if (header.getAttribute('aria-label') !== name) header.setAttribute('aria-label', name)
        })
      }
      if (!details.length) return
      for (const info of root.querySelectorAll('.booking__config-user-info,.booking-details')) {
        const title = info.querySelector('.booking__name')
        if (!title || info.querySelector('.bk-public-info')) continue
        const summary = document.createElement('div')
        summary.className = 'bk-public-info'
        for (const [type, value] of details) {
          const row = document.createElement('span')
          row.className = 'bk-public-' + type
          row.textContent = value
          summary.append(row)
        }
        title.after(summary)
      }
    }
    present()
    new MutationObserver(present).observe(root, { childList: true, subtree: true })
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true })
  else start()
})()
