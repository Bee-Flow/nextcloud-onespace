// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { editorFor } from '../shared/editor-types.js'
import { fileId } from '../shared/file-id.js'

export const formats = {
  diagrams: {
    extensions: '.graphml,.vsdx,.diagram.svg,.xml,.drawio,.drawio.svg',
    suffix: '.graphml',
    max: 12 * 1024 * 1024,
  },
  whiteboards: { extensions: '.osboard', suffix: '.osboard', max: 4 * 1024 * 1024 },
  photoeditor: { extensions: '.png,.jpg,.jpeg,.webp', suffix: '.png', max: 32 * 1024 * 1024 },
}
export function accepts(kind, name) {
  return typeof name === 'string' && (kind === editorFor(name) || (kind === 'diagrams' && /\.xml$/i.test(name)))
}

export function untitled(kind) {
  if (kind === 'diagrams') return t('Nieuw diagram')
  if (kind === 'photoeditor') return t('Bewerkte foto')
  return t('Nieuw whiteboard')
}

export function checkSource(kind, name, size) {
  if (!accepts(kind, name)) throw new Error(t('Kies een ondersteund bestand voor deze bewerker.'))
  if (!Number.isSafeInteger(size) || size < 0 || size > formats[kind].max)
    throw new Error(t('Kies een bestand van maximaal {max} MB.', { max: formats[kind].max / 1024 / 1024 }))
}

// Keep the stored name for file operations and show a neutral title for legacy diagrams.
export function displayName(name) {
  return name.replace(/\.drawio(\.svg)?$/i, '$1') || untitled('diagrams')
}

export function fileStem(name) {
  return name.replace(/\.(?:(?:diagram|drawio)\.svg|drawio|vsdx|graphml|xml|png|jpe?g|webp|osboard)$/i, '')
}

export function saveName(kind, value) {
  let base = value.trim()
  if (kind === 'diagrams' && accepts(kind, base)) base = fileStem(base).trim()
  const suffix = formats[kind].suffix
  if (base.toLowerCase().endsWith(suffix)) base = base.slice(0, -suffix.length).trim()
  if (
    !validSegment(base) ||
    base.startsWith('.') ||
    base.endsWith('.') ||
    /[<>:"|?*]/.test(base) ||
    new TextEncoder().encode(base + suffix).byteLength > 255
  )
    return ''
  return base + suffix
}

export function validSegment(segment) {
  return (
    typeof segment === 'string' &&
    segment.length > 0 &&
    segment !== '.' &&
    segment !== '..' &&
    !/[/\\\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(segment)
  )
}

export function checkPath(path) {
  if (
    typeof path !== 'string' ||
    (path !== '/' && (!path.startsWith('/') || !path.slice(1).split('/').every(validSegment)))
  )
    throw new Error(t('De bestandslocatie is niet geldig.'))
  return path
}

export const parent = (path) => path?.slice(0, path.lastIndexOf('/')) || '/'
export const child = (path, name) => checkPath((path === '/' ? '' : path) + '/' + name)

export function checkFile(meta, id) {
  if (
    !fileId(id) ||
    fileId(meta?.id) !== String(id) ||
    !validSegment(meta.name) ||
    !checkPath(meta.path).endsWith('/' + meta.name) ||
    typeof meta.etag !== 'string' ||
    !/^[^\s"\p{Cc}]{1,256}$/u.test(meta.etag) ||
    typeof meta.editable !== 'boolean'
  )
    throw new Error(t('Bestandsgegevens zijn gewijzigd. Open het bestand opnieuw.'))
  return meta
}

export function errorMessage(error) {
  const code = error?.cause
  if ([401, 403, 404].includes(code)) return t('Geen toegang meer. Controleer of het bestand nog wordt gedeeld.')
  if ([409, 412].includes(code))
    return t('Het bestand bestaat al of is gewijzigd. Sla een kopie met een andere naam op.')
  if ([413, 507].includes(code)) return t('Het bestand is te groot of er is onvoldoende opslagruimte.')
  if (code === 423) return t('Het bestand is in gebruik. Probeer het zo opnieuw.')
  if (code === 422) return t('Het document kon niet worden gevalideerd. Controleer de inhoud en probeer het opnieuw.')
  if (error?.name === 'Error' && !code && error.message) return error.message
  return t('Kan Nextcloud niet bereiken. Controleer je verbinding en probeer het opnieuw.')
}
