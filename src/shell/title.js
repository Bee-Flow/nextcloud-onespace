// SPDX-License-Identifier: AGPL-3.0-or-later
// Native pages own the localized section, folder and unread count. Only
// replace the product suffix, never a matching word inside the page name.
function nativeName() {
  return document.title.replace(/(?:^|\s+[-–—·|]\s+)(?:Nextcloud|OneSpace)$/i, '').trim()
}

export function connectTitle(currentLabel, nativeHost) {
  let native = nativeName()
  let label = ''
  let page = ''
  function render() {
    // Settings may have no launcher entry. Use its own translated title.
    const heading = label ?? native
    if (currentLabel.textContent !== heading) currentLabel.textContent = heading
    const name = page ?? (native || heading)
    const title = name ? name + ' · OneSpace' : 'OneSpace'
    if (document.title !== title) {
      document.title = title
      observer.takeRecords()
    }
  }

  // A background app can still update its title. Remember it for Back,
  // while keeping the visible pane's name on the browser tab.
  const observer = new MutationObserver(() => {
    native = nativeName()
    render()
  })
  const element = document.head.querySelector('title')
  if (nativeHost && element) observer.observe(element, { childList: true, characterData: true, subtree: true })

  return (appLabel, pageName) => {
    if (observer.takeRecords().length) native = nativeName()
    label = appLabel
    page = pageName
    render()
  }
}
