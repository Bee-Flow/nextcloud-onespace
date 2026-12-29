// SPDX-License-Identifier: AGPL-3.0-or-later

// These functions run in the page via Playwright. Keep the data and request
// handlers in browser scope so scenarios can adjust responses without a server.
export function installNextcloud({ lang, messages }) {
  window.OC = { config: { modRewriteWorking: true } }
  window._oc_webroot = ''
  window._nc_initial_state = new Map([
    [
      '#initial-state-onespace-home',
      { user: 'test', name: 'Test', creators: [], start: false, resume: true, compact: false },
    ],
    [
      '#initial-state-onespace-navigation',
      {
        user: 'test',
        current: 'onespace',
        enabled: true,
        preload: false,
        apps: [],
        links: { onespace: '/apps/onespace/', files: '/apps/files/', calendar: '/apps/calendar/' },
      },
    ],
    ['#initial-state-onespace-i18n', { language: lang, messages }],
  ])
  const xml = (href, props) =>
    new Response(
      '<d:multistatus xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">' +
        '<d:response><d:href>' +
        href +
        '</d:href><d:propstat><d:prop>' +
        props +
        '</d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response></d:multistatus>',
      { status: 207 },
    )
  const root = '/remote.php/dav/calendars/test/'
  const mock = { writes: [], fail: false, discovery: 0, slotDates: [], bookingRevocations: [] }
  window.mock = mock
  const board = {
    id: 'atlas',
    title: 'Project Atlas',
    role: 'owner',
    owner: 'test',
    version: 1,
    color: '#1463c8',
    people: [],
    members: [],
    labels: [],
    sprints: [],
    lists: [{ id: 'todo', title: 'Te doen', color: '#1463c8' }],
    cards: [
      {
        id: 'one',
        number: 1,
        type: 'task',
        title: 'Review',
        status: 'todo',
        list: 'todo',
        priority: 'normal',
        labels: [],
        assignees: [],
        depends: [],
        checks: [],
        comments: [],
        attachments: [],
      },
    ],
  }
  const booking = {
    id: 1,
    name: 'Kennismaking',
    length: 1800,
    increment: 1800,
    token: 'example',
    targetCalendarUri: 'personal',
    availability: { timezoneId: 'Europe/Amsterdam', slots: { MO: [{ start: 1705305600, end: 1705334400 }] } },
  }
  const bookings = [
    booking,
    ...[
      'Design review',
      'Project handover',
      'Team check-in',
      'Portfolio discussion',
      'Planning and roadmap review',
    ].map((name, index) => ({
      ...booking,
      id: 20 + index,
      name,
      token: 'booking-' + (20 + index),
    })),
  ]
  window.fetch = async (path, options = {}) => {
    const url = new URL(path, location.href)
    if (url.pathname.endsWith('/items/recent'))
      return Response.json({
        items: [
          {
            id: 1,
            name: 'Roadmap.txt',
            path: '/Roadmap.txt',
            size: 256,
            mtime: 1000000000,
            etag: '123',
            favorite: false,
          },
        ],
      })
    if (url.pathname.endsWith('/layout') && options.method === 'PUT') {
      mock.settings = JSON.parse(options.body)
      await new Promise((resolve) => {
        mock.resume = resolve
      })
      return Response.json({})
    }
    if (url.searchParams.get('assigned') === '1') return Response.json({ boards: [] })
    if (url.pathname.endsWith('/planner/boards')) return Response.json({ boards: [board] })
    if (url.pathname.endsWith('/planner/boards/atlas') && options.method === 'GET') {
      return mock.revoked ? new Response('{}', { status: 403 }) : Response.json({ board })
    }
    if (url.pathname.endsWith('/appointment_configs')) {
      if (mock.revoked) return new Response('{}', { status: 403 })
      if (options.method === 'POST') {
        if (mock.rejectBooking) return new Response('{}', { status: 422 })
        const created = { ...JSON.parse(options.body), id: 2, token: 'created' }
        bookings.push(created)
        return Response.json({ status: 'success', data: created })
      }
      return Response.json({ status: 'success', data: bookings })
    }
    const revokeId = url.pathname.match(/\/appointment_configs\/(\d+)$/)?.[1]
    if (revokeId && options.method === 'DELETE') {
      mock.bookingRevocations.push(Number(revokeId))
      if (mock.rejectRevoke) return new Response('{}', { status: 503 })
      if (mock.delayRevoke) await new Promise((resolve) => (mock.finishRevoke = resolve))
      const index = bookings.findIndex((booking) => booking.id === Number(revokeId))
      if (index < 0) return new Response('{}', { status: 404 })
      bookings.splice(index, 1)
      return Response.json({ status: 'success', data: null })
    }
    if (url.pathname.endsWith('/slots')) {
      mock.slotDates.push(url.searchParams.get('dateSelected'))
      return Response.json({ status: 'success', data: [] })
    }
    const list = root + (mock.moved ? 'another' : 'personal') + '/'
    if (options.method === 'PUT' && url.pathname.startsWith(list) && options.headers['If-None-Match'] === '*') {
      mock.quick = options.body
      await new Promise((resolve) => {
        mock.finishQuick = resolve
      })
      return new Response(null, { status: 201 })
    }
    if (options.method === 'PROPFIND') {
      mock.discovery++
      if (mock.fail) return new Response('{}', { status: 403 })
      return xml(
        list,
        '<d:resourcetype><c:calendar/></d:resourcetype><d:displayname>Project</d:displayname>' +
          '<c:supported-calendar-component-set><c:comp name="VTODO"/><c:comp name="VEVENT"/></c:supported-calendar-component-set>' +
          '<d:current-user-privilege-set><d:privilege><d:write/></d:privilege></d:current-user-privilege-set>',
      )
    }
    if (options.method === 'REPORT') {
      const dates = mock.showTaskDeadline ? ['DUE;VALUE=DATE:20200101'] : []
      const task = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'BEGIN:VTODO',
        'UID:task',
        'SUMMARY:Rapport',
        ...dates,
        'END:VTODO',
        'END:VCALENDAR',
        '',
      ]
      return xml(
        list + 'task.ics',
        '<d:getetag>"1"</d:getetag><c:calendar-data>' + task.join('\r\n') + '</c:calendar-data>',
      )
    }
    mock.writes.push([options.method, url.pathname])
    return new Response('{}', { status: 403 })
  }
  window.navigate = (app) => window.dispatchEvent(new CustomEvent('wp:navigate', { cancelable: true, detail: { app } }))
}

export function installSampleApps() {
  const state = window._nc_initial_state.get('#initial-state-onespace-navigation')
  state.links.beeflow_mail = '/apps/beeflow_mail/'
  for (const id of ['example', 'assistant']) {
    const href = '/apps/' + id + '/'
    state.apps.push({ id, app: id, name: id, href })
    state.links[id] = href
  }
  state.apps.push({ id: 'reports', name: 'OperationsAndProjectManagementWorkspace', href: '/apps/reports/' })
  state.panel = {
    id: 'example',
    alias: 'helper',
    name: 'Voorbeeld',
    provider: 'example',
    icon: '/apps/example/icon.svg',
    script: '/apps/example/js/assistant.js?v=1.0',
    actions: { file: 'Voorbeeldactie voor bestanden' },
  }
  window.mock.opened = 0
}
