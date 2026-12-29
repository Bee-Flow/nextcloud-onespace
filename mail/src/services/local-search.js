// SPDX-License-Identifier: AGPL-3.0-or-later
import axios from '@nextcloud/axios'
import { generateUrl } from '@nextcloud/router'

/**
 * @param {object} state current view; the server resolves identity and access independently
 * @param {number[]} folders visible search scope
 * @param {boolean} body search message text
 * @param {number} offset next page
 * @param {AbortSignal} signal cancelled by typing or navigation
 */
export async function localSearch(state, folders, body, offset, signal) {
	const { tekst, van, aan, onderwerp, vanaf, tot, bijlage } = state.zoek
	const { ongelezen, vlag, aanMij, label } = state.snel
	const { data } = await axios.post(generateUrl('/apps/onespace/mail/search'), {
		query: tekst,
		folders,
		sort: state.smart.sort,
		timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
		filters: { van, aan, onderwerp, vanaf, tot, bijlage: bijlage || state.snel.bijlage, ongelezen, vlag, aanMij, label, body, fuzzy: offset > 0 && state.smart.fuzzy },
		offset,
	}, { signal, timeout: 10000 })
	if (!Array.isArray(data?.items)) {
		throw new Error('Search unavailable')
	}
	return data
}
