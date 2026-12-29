// SPDX-License-Identifier: AGPL-3.0-or-later
import { getLoggerBuilder } from '@nextcloud/logger'

// Keep HTTP payloads, event details, DAV paths and user identifiers out of diagnostics.
const log = getLoggerBuilder().setApp('onespace').build()
export default {
	warn: (message) => log.warn(message),
	error: (message) => log.error(message),
}
