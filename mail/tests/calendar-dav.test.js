// SPDX-License-Identifier: AGPL-3.0-or-later
import { expect, it, vi } from 'vitest'
import axios from '@nextcloud/axios'
import { bewaarObject, verplaatsObject, verwijderObject } from '../src/agenda/services/dav.js'

vi.mock('@nextcloud/axios', () => ({ default: { request: vi.fn() } }))
vi.mock('@nextcloud/router', () => ({}))

it('treats a different revision between PUT and GET as an already-written conflict', async () => {
	axios.request.mockResolvedValueOnce({ headers: { etag: '"mine"' } })
		.mockResolvedValueOnce({ headers: { etag: '"other"' }, data: 'changed by another editor' })
	await expect(bewaarObject('/test.ics', 'my change', '"old"')).rejects.toMatchObject({
		putSucceeded: true, response: { status: 412 },
	})
	expect(axios.request.mock.calls[0][0].headers['If-Match']).toBe('"old"')
	expect(axios.request.mock.calls[1][0].method).toBe('GET')
})

it('never sends unconditional MOVE or DELETE to a server without a validator', async () => {
	axios.request.mockClear()
	await expect(verplaatsObject('/test.ics', '/moved.ics', null)).rejects.toMatchObject({ response: { status: 412 } })
	await expect(verwijderObject('/test.ics', '')).rejects.toMatchObject({ response: { status: 412 } })
	expect(axios.request).not.toHaveBeenCalled()
})
