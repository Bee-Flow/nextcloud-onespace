// SPDX-License-Identifier: AGPL-3.0-or-later
import { ref, shallowRef, watch } from 'vue'
import { generateUrl } from '@nextcloud/router'
import { navigation } from '../shared/nextcloud.js'
import { calendarDay, occurrences } from './agenda.js'
import { listCalendars, readEvents } from './dav.js'

// Nextcloud Calendar addresses objects by their account-relative DAV path.
// Use the object from this exact collection, even for a shared calendar.
function calendarLink(href, { occurrence, start }, date) {
  // A fragment identifies the selected occurrence without sending its path to the server.
  if (navigation.links.onespace_calendar)
    return navigation.links.onespace_calendar + '#/agenda/dag/' + date + '/' + start + '/' + encodeURIComponent(href)
  try {
    const path = href.slice(href.indexOf('/remote.php/dav/calendars/'))
    if (path.startsWith('/remote.php/dav/calendars/')) {
      const bytes = new TextEncoder().encode(decodeURIComponent(path))
      const id = btoa(String.fromCharCode(...bytes))
      return generateUrl('/apps/calendar/edit/{id}/{occurrence}', { id, occurrence })
    }
  } catch {
    // Exotic DAV identifiers can still open at the selected day.
  }
  return generateUrl('/apps/calendar/timeGridDay/{date}', { date })
}

async function schedule(date, signal) {
  const range = calendarDay(date)
  const pending = await listCalendars(() => !signal.aborted, 'VEVENT')
  const events = []
  let incomplete = false
  async function next() {
    while (pending.length && !signal.aborted) {
      const list = pending.shift()
      try {
        const objects = await readEvents(list, range, signal)
        for (const { href, raw } of objects) {
          const result = occurrences(raw, range)
          incomplete ||= result.incomplete
          for (const item of result.items) {
            events.push({
              ...item,
              color: list.color,
              source: list.name,
              link: calendarLink(href, item, date),
            })
          }
        }
      } catch {
        incomplete = true
      }
    }
  }
  await Promise.all([next(), next(), next()])
  events.sort((a, b) => a.start - b.start || a.end - b.end || a.title.localeCompare(b.title))
  return { events, incomplete }
}

export function useDaySchedule(active, date) {
  const items = shallowRef([])
  const loading = ref(false)
  const failed = ref(false)
  const version = ref(0)
  const available = !!(navigation.links.onespace_calendar || navigation.links.calendar)
  watch(
    [active, date, version],
    async ([show, day], previous, onCleanup) => {
      items.value = []
      failed.value = false
      loading.value = available && show
      if (!loading.value) return
      const controller = new AbortController()
      onCleanup(() => controller.abort())
      try {
        const result = await schedule(day, controller.signal)
        if (controller.signal.aborted) return
        items.value = result.events
        failed.value = result.incomplete
      } catch {
        if (!controller.signal.aborted) failed.value = true
      } finally {
        if (!controller.signal.aborted) loading.value = false
      }
    },
    { immediate: true },
  )
  return {
    available,
    items,
    loading,
    failed,
    refresh: () => {
      version.value++
    },
  }
}
