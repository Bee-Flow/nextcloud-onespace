// SPDX-License-Identifier: AGPL-3.0-or-later
// Wrap the workspace fixture's DAV implementation so the views and their
// lifecycle run normally and responses can arrive deliberately out of order.
export function calendars() {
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
