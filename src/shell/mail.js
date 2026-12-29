// SPDX-License-Identifier: AGPL-3.0-or-later
export const isMailPane = (key) => key === 'onespace_mail' || key === 'beeflow_mail'
export const isMailOrCalendarPane = (key) => isMailPane(key) || key === 'onespace_calendar'
export const hasMailCalendar = (key, links) =>
  key === 'beeflow_mail' || (key === 'onespace_mail' && !!(links.onespace_calendar ?? links.calendar))
export const mailRoot = ':is(#onespace-mail,#beeflow-mail)'

export function watchMail({ current, links }, callback) {
  if (!isMailPane(current)) return
  const calendar = hasMailCalendar(current, links)
  let rail
  const sync = () => {
    if (!rail?.isConnected) return
    callback(
      calendar && document.body.dataset.mpWeergave === 'agenda' ? 'calendar' : 'mail',
      rail.querySelector('[data-rail-teller]')?.textContent?.trim() || '',
    )
  }
  const updates = new MutationObserver(sync)
  const attach = () => {
    const candidate = document.querySelector(mailRoot + ' .schil__rail')
    const ready =
      candidate?.querySelector('[data-rail=mail]') && (!calendar || candidate.querySelector('[data-rail=agenda]'))
    updates.disconnect()
    rail = ready ? candidate : null
    document.body.classList.toggle('wp-mail-integrated', Boolean(rail))
    if (!rail) return
    updates.observe(rail, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['aria-current'],
    })
    sync()
  }
  const mounts = new MutationObserver(() => {
    if (!rail?.isConnected) attach()
  })
  mounts.observe(document.body, { childList: true, subtree: true })
  const view = new MutationObserver(sync)
  view.observe(document.body, { attributes: true, attributeFilter: ['data-mp-weergave'] })
  attach()
}
export function selectMail(win, view) {
  const pane = view.app === 'calendar' ? 'agenda' : 'mail'
  const native = win.document.querySelector(mailRoot + ' .schil__rail [data-rail="' + pane + '"]')
  if (native && native.getAttribute('aria-current') !== 'page') native.click()
  const explicit =
    pane === 'mail'
      ? /^message\/\d+$/.test(view.path || '')
      : /^(dag|werkweek|week|maand|lijst)\/\d{4}-\d{2}-\d{2}$/.test(view.path || '')
  if (!explicit) return
  const hash = '#/' + pane + '/' + view.path
  // A relative URL passed by the host resolves against the host document.
  // Keep the frame on its own route, including the Nextcloud installation path.
  if (win.location.hash !== hash) win.location.replace(new URL(hash, win.location.href).href)
}
