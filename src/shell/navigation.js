// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { editorKinds } from '../shared/editor-types.js'
import { fileId } from '../shared/file-id.js'
import { taskDraft } from '../shared/task-draft.js'
import { local } from '../shared/workspace-url.js'
import { moduleId } from '../shared/initial-state.js'
import { hasEditor } from './panes.js'
import { calendarDestination, canLeaveCalendar } from './calendar-route.js'
import { usePreparedViewer } from './prepared-viewer.js'

export function createNavigation({ state, apps, session, views, panel, status, routes, mark }) {
  const { links, user, current: topKey } = state
  const { panes, preload, createPane, reveal } = views
  const { beginSwitch, waiting, stopWaiting, blocked } = status
  const { id: panelId, invoke, ready } = panel
  const { directPanel, remember } = routes
  // Keep the operation tied to this exact switch, including the cold iframe
  // path. A manual navigation (even to the same destination) changes the token.
  function openSharedApp(app, signal) {
    const info = apps.get(app)
    if (!session.allowShell || signal.aborted || !info || info.external || app === panelId || !local(info.href))
      return null
    const expected = status.token + 1
    let done = false
    void go({ app }, false, signal).then(
      () => {
        done = true
      },
      () => {
        done = true
      },
    )
    const valid = () => !signal.aborted && expected === status.token && session.allowShell
    return { valid, ready: () => valid() && done && session.entry?.app === app }
  }
  // A dismissed launcher or search popover should leave keyboard users in
  // the new workspace. Ignore delayed loads when focus has already moved.
  async function launch(input) {
    const trigger = document.activeElement
    const action = go(input)
    const expected = status.token
    await action
    requestAnimationFrame(() => {
      if (
        expected !== status.token ||
        session.entry?.app !== input.app ||
        document.body.dataset.wpView !== input.app ||
        (document.activeElement !== trigger && document.activeElement !== document.body)
      )
        return
      const frame = panes.get(session.activeKey)?.frame
      const doc = frame ? frame.contentDocument : document
      if (!doc || doc.querySelector('dialog[open],[aria-modal=true]:not([hidden])')) return
      const main = [...doc.querySelectorAll('main[tabindex="-1"]')].find((el) => el.getClientRects().length)
      ;(main || frame)?.focus({ preventScroll: true })
    })
  }

  function destination(input) {
    const view = { app: input.app, path: String(input.path || ''), original: !!input.original }
    if (input.app === 'tasks' && input.path === 'nieuw') view.draft = taskDraft(input.draft)

    return view
  }

  function revealCurrent(view, info) {
    // Files also owns documents opened directly from the start page. Return
    // to the active editor after a detour to Mail or another app. A second
    // click on Files still lets the user browse the current folder.
    const activeDocument = panes.get('document')
    if (!view.original && view.app === 'files' && session.activeKey !== 'document' && hasEditor(activeDocument)) {
      reveal(view, info, activeDocument)

      return true
    }
    if (view.original || info?.key === topKey) {
      reveal(view, info)
      return true
    }
    return false
  }

  async function go(input, fromHistory = false, signal) {
    const view = destination(input)
    const record = () => {
      if (!fromHistory) remember(view, input.replace)
    }
    const info = apps.get(view.app)
    const run = beginSwitch()
    if (!info && !view.original) return
    if (session.allowShell && ready && !panel.active && info?.id === panelId && !directPanel) {
      await ready
      if (run !== status.token) return
    }
    if (info?.id === panelId && !directPanel && invoke('open')) {
      // Keep just one assistant and one pending composer, even when switching from
      // the dock to the full app. The document underneath never reloads.
      mark(view, true)

      record()
      return
    }
    if (directPanel && view.app === panelId) view.original = true
    const dateUrl = calendarDestination(info, view.path)
    if (dateUrl && topKey === 'calendar' && location.pathname !== dateUrl.pathname) {
      if (canLeaveCalendar(document)) location.assign(dateUrl.href)
      else blocked({ ...info, href: dateUrl.href })
      return
    }
    if (revealCurrent(view, info)) return record()
    return openPane({ run, view, info: dateUrl ? { ...info, href: dateUrl.href } : info, dateUrl, record, signal })
  }

  // Cancel only this switch. A later rail click can reuse the same loading pane.
  function watchCancellation(run, signal) {
    const cancel = () => {
      if (run !== status.token) return
      beginSwitch()
      invoke('resume')
    }
    if (signal?.aborted) cancel()
    else signal?.addEventListener('abort', cancel, { once: true })
    return () => signal?.removeEventListener('abort', cancel)
  }

  async function openPane({ run, view, info, dateUrl, record, signal }) {
    if (info.external) {
      window.open(info.href, '_blank', 'noopener')
      return
    }
    const src = info.href
    if (!local(src)) return
    if (!session.allowShell && info.key !== moduleId) {
      location.assign(src)
      return
    }
    let pane = panes.get(info.key)
    try {
      if (!pane?.mounted) waiting(info)
      if (!pane) pane = createPane(info, src)
      preload.take(pane)
      pane.frame.dataset.requested = 'true'
      if (!pane.mounted) {
        const cleanup = watchCancellation(run, signal)
        try {
          await pane.ready
        } finally {
          cleanup()
        }
      }
      if (run !== status.token) return
      const doc = pane.frame.contentDocument
      if (!doc?.body?.classList.contains('wp-pane')) throw new Error(t('Andere weergave'))
      if (dateUrl && doc.location.pathname !== dateUrl.pathname) {
        // Explicit dated bookmarks may reuse a preloaded calendar. A regular
        // rail click resumes it untouched, including any open event editor.
        if (!canLeaveCalendar(doc)) return blocked(info)
        waiting(info)
        pane.frame.contentWindow.location.replace(dateUrl.href)
        pane.waitForApp(doc)
        await pane.ready
        if (run !== status.token) return
      }
      reveal(view, info, pane)
      record()
      // Files can finish selecting the row after the editor has taken focus
      // and replace our hash with the native file ID. Reconcile only that
      // selection after the native view has painted. Never override Back.
      if (topKey === 'files' && editorKinds.includes(view.app) && fileId(view.path)) {
        const restore = () => {
          if (run === status.token && !location.hash && location.pathname.endsWith('/' + view.path)) {
            remember(view, true)
          }
        }
        requestAnimationFrame(() => requestAnimationFrame(restore))
      }
      stopWaiting()
    } catch {
      if (pane?.frame.inert) {
        pane.frame.remove()
        if (panes.get(info.key) === pane) panes.delete(info.key)
      }
      if (run === status.token) blocked(info)
    }
  }

  async function openDocument({ url: href, verify }) {
    const url = local(href)
    if (!url || !links.files) return
    const info = { ...apps.get('files'), key: 'document', href }
    const run = beginSwitch()
    waiting(info)
    // Keep Files at the original folder. Let the native editor handle unsaved
    // changes when replacing a document, while the start page stays visible.
    let pane = panes.get(info.key)
    let previous
    try {
      if (!pane && verify) {
        await usePreparedViewer({ preload, panes, url, verify, user, current: () => status.token === run })
        if (run !== status.token) return
        pane = panes.get(info.key)
      }
      if (pane?.opening && pane.source === url.href) await pane.opening
      if (run !== status.token) return
      if (!pane) pane = createPane(info, href)
      else if (local(pane.source)?.href !== url.href || !hasEditor(pane)) {
        previous = pane.frame.contentDocument
        pane.frame.contentWindow.location.assign(href)
        pane.source = href
        pane.waitForApp(previous)
      }
      pane.frame.dataset.requested = 'true'
      await pane.ready
      if (run !== status.token) return
      reveal({ app: 'files', path: '' }, info, pane)
      remember({ app: 'files', path: '' }, false)
      stopWaiting()
    } catch {
      if (run !== status.token) return
      blocked(info)
      if (!pane) return
      if (previous && previous === pane.frame.contentDocument) {
        // The user may have declined an editor's beforeunload prompt.
        pane.source = null
        return
      }
      pane.frame.remove()
      panes.delete(info.key)
    }
  }

  return { go, openDocument, openSharedApp, launch }
}
