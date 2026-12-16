// SPDX-License-Identifier: AGPL-3.0-or-later
import { t, locale } from './i18n.js'
import { loadState } from '@nextcloud/initial-state'
import { generateUrl, generateOcsUrl, generateRemoteUrl } from '@nextcloud/router'
import { fetchRequestToken, getRequestToken } from '@nextcloud/auth'

export const app = 'onespace'
export const home = loadState(app, 'home')
export const navigation = loadState(app, 'navigation')
export const filesUrl = navigation.links.files || generateUrl('/apps/files/')
export const openFile = id => generateUrl('/f/{id}', {id})
export const appUrl = path => generateUrl('/apps/' + app + '/' + path)
export const parent = file => file.path.slice(0, file.path.lastIndexOf('/')) || '/'
export const locationName = file => parent(file).split('/').pop() || t('Mijn bestanden')
export const openFolder = file => filesUrl + '?dir=' + encodeURIComponent(parent(file))
export const davUrl = path => generateRemoteUrl('dav/files/') + encodeURIComponent(home.user) + '/' + path.split('/').filter(Boolean).map(encodeURIComponent).join('/')
export const previewUrl = file => generateUrl('/core/preview') + '?' + new URLSearchParams({
  fileId:file.id, x:800, y:600, a:1, mode:'cover', etag:file.etag,
})

export async function request(url, method='GET', data, headers={}, retry=true) {
  const json = data && typeof data === 'object' && !(data instanceof Blob || data instanceof FormData)
  const response = await fetch(url, {
    method,
    headers: {
      requesttoken: getRequestToken(), Accept: 'application/json',
      ...(json && {'Content-Type':'application/json'}), ...headers,
    },
    credentials:'same-origin', mode:'same-origin', cache:'no-store',
    body:json ? JSON.stringify(data) : data,
  })
  // Only retry a request that Nextcloud explicitly rejected before handling it.
  // DAV also returns 412 for uploads with an existing filename.
  if (retry && [401,412].includes(response.status) && /CSRF/i.test(await response.clone().text())) {
    await fetchRequestToken()
    return request(url, method, data, headers, false)
  }
  if (!response.ok || response.redirected) throw new Error(t('Verzoek mislukt'), {cause:response.status})
  return response
}

export async function create(type, name) {
  if (type === 'folder') {
    await request(davUrl(name), 'MKCOL')
    return filesUrl + '?dir=' + encodeURIComponent('/' + name)
  }
  const filePath = '/' + (name.toLowerCase().endsWith(type) ? name : name + type)
  const response = await request(generateOcsUrl('/apps/files/api/v1/templates/create'), 'POST',
    {filePath}, {'OCS-APIRequest':'true'})
  const result = await response.json()
  if (!result.ocs?.data?.fileid) throw new Error(t('Aanmaken mislukt'))
  return openFile(result.ocs.data.fileid)
}

export const types = {
  doc:t('Documenten'), sheet:t('Spreadsheets'), slide:t('Presentaties'), pdf:t('Pdf-bestanden'),
  image:t('Afbeeldingen'), folder:t('Mappen'), other:t('Overige'),
}
export function kind(file) {
  if (file.folder) return 'folder'
  const extension = file.name.split('.').pop().toLowerCase()
  if (/^(docx?|odt|md|txt|rtf|ott)$/.test(extension)) return 'doc'
  if (/^(xlsx?|ods|csv|ots)$/.test(extension)) return 'sheet'
  if (/^(pptx?|odp|otp)$/.test(extension)) return 'slide'
  if (/^(png|svg|jpe?g|gif|webp|heic|avif|bmp|tiff?)$/.test(extension)) return 'image'
  return extension === 'pdf' ? 'pdf' : 'other'
}
export function fileSize(bytes) {
  if (bytes < 0) return '—'
  const n = Math.min(4, Math.floor(Math.log(Math.max(bytes, 1)) / Math.log(1024)))
  return (bytes / (1024 ** n)).toLocaleString(locale,{ maximumFractionDigits:1 }) + ' ' + ['B','kB','MB','GB','TB'][n]
}
export function changed(seconds, now) {
  const then = new Date(seconds * 1000)
  // A file's visible timestamp should stay stable while the file is unchanged.
  // Refreshing relative minutes also invalidated live Home actions every minute.
  const time = then.toLocaleTimeString(locale, {hour:'2-digit', minute:'2-digit'})
  if (then.toDateString() === now.toDateString()) return t('Vandaag, {time}', {time})
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (then.toDateString() === yesterday.toDateString()) return t('Gisteren, {time}', {time})
  return then.toLocaleDateString(locale, {day:'numeric', month:'short', year:'numeric'})
}

// Resolve the current file id at its WebDAV path before opening the native
// Viewer in a prepared Files pane. A moved or replaced file must use Nextcloud's
// original /f/{id} link. Only metadata is requested here, never file content.
export async function verifyViewerFile(file){
  if(!file?.path?.startsWith('/')||file.folder||file.path.split('/').some(s=>s==='.'||s==='..'))return null
  const body='<?xml version="1.0"?><d:propfind xmlns:d="DAV:" xmlns:oc="http://owncloud.org/ns"><d:prop><oc:fileid/><d:getcontenttype/><d:resourcetype/></d:prop></d:propfind>'
  const response=await request(davUrl(file.path),'PROPFIND',body,{Depth:'0',Accept:'application/xml','Content-Type':'application/xml'},false)
  if(response.status!==207)return null
  const doc=new DOMParser().parseFromString(await response.text(),'application/xml')
  const rows=doc.getElementsByTagNameNS('DAV:','response')
  if(rows.length!==1||doc.querySelector('parsererror')||doc.getElementsByTagNameNS('DAV:','collection').length)return null
  const id=doc.getElementsByTagNameNS('http://owncloud.org/ns','fileid')[0]?.textContent
  const type=doc.getElementsByTagNameNS('DAV:','getcontenttype')[0]?.textContent
  if(id!==String(file.id)||!type)return null
  return {id,path:file.path,type}
}
