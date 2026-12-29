// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'

const selectors = {
  onespace_calendar: '#onespace-mail .schil__vlak',
  onespace_mail: '#onespace-mail .schil__vlak',
  beeflow_mail: '#beeflow-mail .schil__vlak',
  onespace: '#wp-workspace[data-v-app]',
  files: '.app-files #app-navigation-vue, #content-vue.app-files',
  spreed: '.app-talk',
  contacts: '#content-vue.app-contacts',
  photos: '#content-vue, #app-content-vue',
  notes: '.app-notes #app-content-vue, #content-vue.app-notes',
  dashboard: '#app-dashboard .panels',
}
export function reloadParent() {
  // A login/expired-session page belongs at top level.
  location.reload()
}

// Each navigation gets its own observers. When an editor is replaced,
// ignore the old document and settle the previous wait before starting.
export function waitForApp(pane, previous) {
  const { frame } = pane
  pane.abortWait?.()
  pane.mounted = false
  pane.ready = new Promise((resolve, reject) => {
    let timer,
      observer,
      observed,
      rendering = false
    const expire = setTimeout(() => finish(false), 30000)
    let finished = false
    function finish(ok) {
      if (finished) return
      finished = true
      pane.abortWait = null
      pane.mounted = ok
      pane.check = null
      observer?.disconnect()
      frame.removeEventListener('load', check)
      clearTimeout(timer)
      clearTimeout(expire)
      if (ok) resolve(pane)
      else reject(new Error(t('Niet beschikbaar')))
    }
    pane.abortWait = () => finish(false)
    const check = () => {
      if (finished || !frame.isConnected) return finish(false)
      if (rendering) return
      clearTimeout(timer)
      try {
        const d = frame.contentDocument
        if (!d) return finish(false)
        if (d === previous || d.URL === 'about:blank' || !d.body) {
          timer = setTimeout(check, 240)
          return
        }
        if (d.body.id === 'body-login' || d.querySelector('#login #login-form')) {
          if (!frame.inert || frame.dataset.requested === 'true') reloadParent()
          return finish(false)
        }
        const attached = d.body.classList.contains('wp-pane')
        const app = d.body.dataset.wpApp
        if (
          attached &&
          d.querySelector(selectors[app] || 'body > #content-vue,body > #content > :not(.hidden-visually)')
        ) {
          // The app notifies the host synchronously on mount. Reveal it
          // at the next paint without a timer or an extra blank frame.
          rendering = true
          requestAnimationFrame(() => {
            rendering = false
            if (frame.contentDocument === d) finish(true)
            else check()
          })
          return
        }
        if (d.readyState === 'complete' && !attached && d.body.id !== 'body-user') return finish(false)
        if (
          attached &&
          d.readyState === 'complete' &&
          d.querySelector('#content-vue, .app-dashboard, #content>*:not(h1)') &&
          !selectors[app]
        )
          return finish(true)
        if (observed !== d) {
          observer?.disconnect()
          observed = d
          observer = new MutationObserver(check)
          observer.observe(d.body, { childList: true, subtree: true })
        }
        timer = setTimeout(check, 300)
      } catch {
        finish(false)
      }
    }
    pane.check = check
    frame.addEventListener('load', check)
    timer = setTimeout(check, 150)
  })
  // The pane can complete after the user has canceled the switch.
  pane.ready.catch(() => {})
}
