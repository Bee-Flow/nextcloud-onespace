// SPDX-License-Identifier: AGPL-3.0-or-later
export const connector = 'https://demo.youtrack.cloud'
export const emptyConnector = 'https://empty.youtrack.cloud'
export const customConnector = 'https://issues.example.test'
export const slowConnector = 'https://slow.example.test'
export const settingsUrl = '/settings/admin/onespace#onespace-youtrack-addresses'
export const secret = 'synthetic-permanent-token'
const youTrackBoards = [
  { id: 'web', title: 'Web platform', currentSprint: 'current' },
  { id: 'ops', title: 'Operations', currentSprint: '' },
  { id: 'past', title: 'Archive', currentSprint: '' },
  { id: 'empty', title: 'Empty board', currentSprint: '' },
]
const oldSprint = { id: 'old', title: 'Sprint 1', archived: true }
const activeSprint = { id: 'current', title: 'Sprint 3', archived: false }
const nextSprint = { id: 'next', title: 'Sprint 2', archived: false }
export const importSeed = {
  lists: [
    { id: 'todo', title: 'To do', done: false },
    { id: 'unmapped', title: 'Unmapped', done: false },
  ],
  cards: [],
  labels: [],
}

export function createYouTrack(url) {
  const state = { admin: false, rejectConnection: false }
  const importCalls = []
  const addressChecks = []
  const addressChanges = []
  const passwordChecks = []
  const allowedAddresses = new Set([connector, emptyConnector])

  const { promise: slowCheckStarted, resolve: startSlowCheck } = Promise.withResolvers()
  const { promise: slowCheck, resolve: releaseSlowCheck } = Promise.withResolvers()

  async function handleRequest(route, path, unexpectedRequest) {
    const req = route.request()
    if (path === url + 'planner/youtrack/check-address' && req.method() === 'POST') {
      const body = req.postDataJSON()
      addressChecks.push([req.url(), body])
      if (body.url === slowConnector) {
        startSlowCheck()
        await slowCheck
        return route.fulfill({ json: { url: body.url, approved: false, settingsUrl: null } }).catch(() => {})
      }
      return route.fulfill({
        json: {
          url: body.url,
          approved: allowedAddresses.has(body.url),
          settingsUrl: state.admin ? settingsUrl : null,
        },
      })
    }
    if (path === 'https://onespace.invalid/login/confirm' && req.method() === 'POST') {
      passwordChecks.push(req.postDataJSON())
      return route.fulfill({ json: { lastLogin: 1777777777 } })
    }
    if (path === url + 'planner/youtrack/addresses' && req.method() === 'POST') {
      const body = req.postDataJSON()
      addressChanges.push([body, (await req.allHeaders()).authorization])
      const update = body.allow ? 'add' : 'delete'
      allowedAddresses[update](body.url)
      return route.fulfill({
        json: { url: body.url, approved: body.allow, addresses: body.allow ? [{ url: body.url, managed: true }] : [] },
      })
    }
    if (path.startsWith(url + 'planner/import/youtrack/') && req.method() === 'POST') {
      const action = path.split('/').at(-1)
      const data = req.postDataJSON()
      importCalls.push([action, data])
      if (action === 'boards' && state.rejectConnection) {
        state.rejectConnection = false
        allowedAddresses.delete(data.url)
        return route.fulfill({ status: 403, json: { code: 'youtrack_unapproved' } })
      }
      if (action === 'boards' && data.token !== secret)
        return route.fulfill({ status: 403, json: { error: 'YouTrack rejected the token.' } })
      if (action === 'boards')
        return route.fulfill({ json: { boards: data.url === emptyConnector ? [] : youTrackBoards } })
      if (action === 'sprints')
        return route.fulfill({
          json: {
            sprints: {
              web: [oldSprint, nextSprint, activeSprint],
              ops: [oldSprint, nextSprint],
              past: [oldSprint],
              empty: [],
            }[data.boardId],
          },
        })
      if (action === 'preview')
        return route.fulfill({
          json: {
            title:
              data.boardId === 'empty'
                ? 'A'.repeat(119) + '🚀'
                : youTrackBoards.find((board) => board.id === data.boardId).title,
            unmapped: data.sprintId ? 1 : 0,
            assignees: data.sprintId
              ? [
                  {
                    source: 'Lotte (YouTrack)',
                    matches: [{ id: 'lotte', name: 'Lotte de Boer' }],
                    assignedToSelf: true,
                  },
                  { source: 'Noor (YouTrack)', matches: [{ id: 'noor', name: 'Noor Bakker' }], assignedToSelf: false },
                  {
                    source: 'Sanne (YouTrack)',
                    matches: [
                      { id: 'sanne', name: 'Sanne de Vries' },
                      { id: 'sanne2', name: 'Sanne Hendriks' },
                    ],
                    assignedToSelf: false,
                  },
                  { source: 'Unknown (YouTrack)', matches: [], assignedToSelf: false },
                ]
              : [],
            assigneeSearchLimited: !!data.sprintId,
            shortened: data.sprintId ? ['WEB-101'] : [],
            convertedTypes: data.sprintId ? ['Feature'] : [],
            seed: data.sprintId
              ? { ...importSeed, cards: [{ title: 'Fix billing', list: 'unmapped' }] }
              : { ...importSeed, lists: importSeed.lists.slice(0, 1) },
          },
        })
    }

    return unexpectedRequest(route)
  }
  return {
    state,
    handleRequest,
    importCalls,
    addressChecks,
    addressChanges,
    passwordChecks,
    allowedAddresses,
    slowCheckStarted,
    releaseSlowCheck,
  }
}
