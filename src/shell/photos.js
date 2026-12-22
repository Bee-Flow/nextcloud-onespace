// SPDX-License-Identifier: AGPL-3.0-or-later
import { fileId } from '../shared/file-id.js'
import { local } from '../shared/workspace-url.js'

// Viewer.fileInfo is the photo that opened the slideshow. The active slide
// changes independently, and neighbouring images can already be in the DOM.
function activePhoto(viewer) {
  const slide = viewer.querySelector('.viewer__file--active.image_container')
  const image = slide?.querySelector('img')
  const url = local(image?.getAttribute('src') || slide?.querySelector('video')?.getAttribute('poster'))
  if (!url) return ''
  const preview = url.pathname.match(/\/apps\/photos\/api\/v1\/preview\/(\d+)$/)
  if (preview) return fileId(preview[1])
  if (url.pathname.endsWith('/core/preview')) return fileId(url.searchParams.get('fileId'))

  // If a preview failed, Viewer may show the original DAV resource instead.
  const files = window.OCA?.Viewer?.files
  const file = Array.isArray(files) && files.find((item) => local(item.source)?.href === url.href)
  return fileId(file?.fileid)
}

export function connectPhotos() {
  document.addEventListener(
    'click',
    (event) => {
      if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)
        return
      const edit = event.target.closest('#viewer .header-actions button.action-item--single:enabled')
      if (!edit?.querySelector('.pencil-outline-icon')) return
      const viewer = edit.closest('#viewer')
      const close = viewer.querySelector('button.header-close:enabled')
      const id = activePhoto(viewer)
      if (!id || !close) return
      const request = new CustomEvent('wp:navigate', { detail: { app: 'photoeditor', path: id }, cancelable: true })
      if (window.dispatchEvent(request)) return
      event.preventDefault()
      event.stopPropagation()
      close.click()
    },
    true,
  )
}
