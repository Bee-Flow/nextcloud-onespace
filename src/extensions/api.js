// SPDX-License-Identifier: AGPL-3.0-or-later
import axios from '@nextcloud/axios'
import { generateUrl } from '@nextcloud/router'
import { withStrictPasswordConfirmation, PasswordConfirmationCancelledError } from '@nextcloud/password-confirmation'
import { readInitialState } from '../shared/initial-state.js'
import { createTranslator } from '../shared/i18n.js'

export const { t } = createTranslator(readInitialState('extensions', {}))
const base = generateUrl('/apps/onespace/extensions')
const url = (item) => base + '/' + encodeURIComponent(item.id)
export const listExtensions = async () => (await axios.get(base)).data
export const findGroups = async (search) => (await axios.get(base + '/groups', { params: { search } })).data
export const checkRelease = async (item) => (await axios.post(url(item) + '/check')).data

export async function changeExtension(item, action, settings) {
  return withStrictPasswordConfirmation(async (client) => {
    const data = { ...settings, action, revision: item.revision }
    return (await client.post(url(item) + '/change', data)).data
  })
}

export function failure(error) {
  if (error instanceof PasswordConfirmationCancelledError) return ''
  const code = error?.response?.data?.code
  const messages = {
    admin: t('Alleen beheerders kunnen extensies beheren.'),
    groups: t('Kies minstens één bestaande groep.'),
    source: t('De download van GitHub is niet gelukt. Controleer de verbinding en probeer het opnieuw.'),
    rate_limit: t('GitHub beperkt tijdelijk het aantal verzoeken. Probeer het later opnieuw.'),
    offline: t('Deze server staat geen downloads van extensies toe.'),
    signature: t('De handtekening van het pakket is ongeldig. De installatie is gestopt.'),
    package: t('De inhoud van het pakket klopt niet. De installatie is gestopt.'),
    incompatible: t('Deze versie is niet geschikt voor je Nextcloud-server.'),
    version: t('Deze versie is niet beschikbaar voor installatie. Controleer opnieuw op updates.'),
    requirements: t('Activeer de PHP-modules Zip en Sodium om extensies te installeren.'),
    storage: t('Nextcloud kan niet naar de appmap schrijven. Controleer de rechten en de vrije ruimte.'),
    unmanaged: t('De bestanden zijn buiten OneSpace gewijzigd. Controleer de installatie op de server.'),
    stale: t('De instellingen zijn intussen gewijzigd. Vernieuw de pagina en controleer de toegang.'),
    busy: t('Een andere wijziging wordt nog uitgevoerd. Probeer het zo opnieuw.'),
    recovery: t('Controleer de herstelmap in het Nextcloud-logboek voordat je verdergaat.'),
    registration: t('Nextcloud kon de extensie niet laden. De vorige versie is hersteld.'),
  }
  return Object.hasOwn(messages, code)
    ? messages[code]
    : t('De actie is niet bevestigd. Vernieuw de status en controleer het Nextcloud-logboek.')
}
