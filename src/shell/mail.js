// SPDX-License-Identifier: AGPL-3.0-or-later
export function watchMail(callback) {
  const box = document.querySelector('#beeflow-mail')
  if (!box) return
  let watcher
  const attach = () => {
    const rail = box.querySelector('.schil__rail')
    if (!rail?.querySelector('[data-rail=agenda]') || !rail.querySelector('[data-rail=mail]')) return false
    document.body.classList.add('wp-mail-integrated')
    const sync = () =>
      callback(
        document.body.dataset.mpWeergave === 'agenda' ? 'calendar' : 'mail',
        rail.querySelector('[data-rail-teller]')?.textContent?.trim() || '',
      )
    watcher = new MutationObserver(sync)
    watcher.observe(rail, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['aria-current'],
    })
    watcher.observe(document.body, { attributes: true, attributeFilter: ['data-mp-weergave'] })
    sync()
    return true
  }
  if (!attach()) {
    const waiting = new MutationObserver(() => {
      if (attach()) waiting.disconnect()
    })
    waiting.observe(box, { childList: true, subtree: true })
  }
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
