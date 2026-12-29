// SPDX-License-Identifier: AGPL-3.0-or-later
export function modified(e) {
  return e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button
}

export function bindLauncher(view, apps, go, draw) {
  const { top, menu, shortcuts, more, panel, close, search, choices } = view
  function activate(event) {
    const link = event.target.closest('a[data-app]')
    const info = apps.get(link?.dataset.app)
    if (!info || modified(event) || info.external) return
    event.preventDefault()
    const fromLauncher = panel.open
    if (fromLauncher) panel.close()
    const target = apps.get(link.dataset.view)
    go(target?.parent === info.id ? target.id : info.id, '', fromLauncher)
  }
  for (const root of [top, shortcuts, choices]) root.addEventListener('click', activate)
  function toggle() {
    if (panel.open) {
      panel.close()
      return
    }
    search.value = ''
    draw()
    panel.showModal()
    choices.scrollTop = 0
    search.focus({ preventScroll: true })
    for (const el of [more, menu]) el.setAttribute('aria-expanded', 'true')
  }
  for (const btn of [more, menu]) {
    btn.setAttribute('aria-haspopup', 'dialog')
    btn.setAttribute('aria-expanded', 'false')
    btn.setAttribute('aria-controls', panel.id)
    btn.addEventListener('click', toggle)
  }
  close.addEventListener('click', () => panel.close())
  panel.addEventListener('close', () => {
    for (const el of [more, menu]) el.setAttribute('aria-expanded', 'false')
  })
  panel.addEventListener('click', (e) => {
    if (e.target !== panel) return
    const rect = panel.getBoundingClientRect()
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
      panel.close()
  })
  function filter() {
    draw()
    choices.scrollTop = 0
  }
  search.addEventListener('input', filter)
  view.clear.addEventListener('click', () => {
    search.value = ''
    filter()
    search.focus()
  })
  panel.addEventListener('keydown', (event) => navigateGrid(event, view))
  view.rail.addEventListener('keydown', (event) => navigateRail(event, view.rail))
  return toggle
}

function navigateGrid(event, { panel, search, choices }) {
  if (event.isComposing || modified(event)) return
  const { key, target } = event
  if (key === 'Escape') {
    event.preventDefault()
    event.stopPropagation()
    panel.close()
    return
  }
  if (target === search) {
    if (key !== 'Enter' && key !== 'ArrowDown') return
    event.preventDefault()
    const first = choices.querySelector('a')
    if (key === 'Enter') first?.click()
    else first?.focus()
    return
  }
  const tile = target.closest('.wp-app-tile')
  if (!tile || !key.startsWith('Arrow')) return
  const style = getComputedStyle(choices)
  const columns = style.gridTemplateColumns.split(' ').length
  const forward = style.direction === 'rtl' ? -1 : 1
  const step = { ArrowUp: -columns, ArrowDown: columns, ArrowLeft: -forward, ArrowRight: forward }
  const next = [...choices.children].indexOf(tile) + step[key]
  event.preventDefault()
  if (next < 0) return search.focus()
  const destination = choices.children[Math.min(next, choices.childElementCount - 1)]
  const pin = target.matches('.wp-pin') && destination.querySelector('.wp-pin')
  const control = pin || destination.querySelector('a')
  control.focus()
}

function navigateRail(event, rail) {
  if (modified(event)) return
  const style = getComputedStyle(rail)
  const forward = style.direction === 'rtl' ? -1 : 1
  const steps =
    style.flexDirection === 'row' ? { ArrowLeft: -forward, ArrowRight: forward } : { ArrowUp: -1, ArrowDown: 1 }
  const links = [...rail.querySelectorAll('a,button')].filter((el) => el.offsetWidth)
  const step = steps[event.key]
  const index = links.indexOf(event.target)
  if (index < 0 || !step) return
  event.preventDefault()
  links[(index + step + links.length) % links.length].focus()
}
