// SPDX-License-Identifier: AGPL-3.0-or-later
export function watchMail(callback) {
  let rail
  const sync = () => {
    if (!rail?.isConnected) return
    callback(
      document.body.dataset.mpWeergave === 'agenda' ? 'calendar' : 'mail',
      rail.querySelector('[data-rail-teller]')?.textContent?.trim() || '',
    )
  }
  const updates = new MutationObserver(sync)
  const attach = () => {
    const candidate = document.querySelector('#beeflow-mail .schil__rail')
    const ready = candidate?.querySelector('[data-rail=agenda]') && candidate.querySelector('[data-rail=mail]')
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
  const native = win.document.querySelector('#beeflow-mail .schil__rail [data-rail="' + pane + '"]')
  if (native && native.getAttribute('aria-current') !== 'page') native.click()
  if (pane === 'agenda' && /^(dag|werkweek|week|maand|lijst)\/\d{4}-\d{2}-\d{2}$/.test(view.path || '')) {
    const hash = '#/agenda/' + view.path
    if (win.location.hash !== hash) win.location.replace(hash)
  }
}
