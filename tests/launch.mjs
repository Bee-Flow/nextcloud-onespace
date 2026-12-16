// SPDX-License-Identifier: AGPL-3.0-or-later
import { chromium, firefox, webkit } from 'playwright'

export const engine = process.env.BROWSER || 'chromium'

export function launch() {
  const engines = { chromium, firefox, webkit }
  if (!Object.hasOwn(engines, engine)) throw new Error('Choose chromium, firefox or webkit')
  return engines[engine].launch({ executablePath: process.env[engine.toUpperCase() + '_PATH'] })
}
