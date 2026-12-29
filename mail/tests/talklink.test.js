// SPDX-License-Identifier: AGPL-3.0-or-later
// SEC-3: de meetingknop mag alleen verschijnen voor een echte Talk-link op deze Nextcloud.
import { describe, expect, it } from 'vitest'
import { talkLink } from '../src/agenda/services/tekst.js'

const O = 'https://cloud.x'

describe('talkLink', () => {
	it('herkent een Talk-link op de eigen origin', () => {
		expect(talkLink(O, 'Zie https://cloud.x/call/abc12')).toBe('https://cloud.x/call/abc12')
		expect(talkLink(O, '', 'https://cloud.x/index.php/call/abc12')).toBe('https://cloud.x/index.php/call/abc12')
	})

	it('weigert lookalike-hosts, userinfo en andere paden', () => {
		expect(talkLink(O, 'https://cloud.x.evil.test/call/abc12')).toBe('')
		expect(talkLink(O, 'https://cloud.x@evil.test/call/abc12')).toBe('')
		expect(talkLink(O, 'https://cloud.x/apps/evil?/call/abc12')).toBe('')
		expect(talkLink(O, 'http://cloud.x/call/abc12')).toBe('')
		expect(talkLink(O, 'https://cloud.x:8443/call/abc12')).toBe('')
	})

	it('pakt de echte link als een valse ervoor staat', () => {
		expect(talkLink(O, 'https://cloud.x.evil.test/call/abc12 of https://cloud.x/call/goed1')).toBe('https://cloud.x/call/goed1')
	})
})
