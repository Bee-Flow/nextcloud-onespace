// SPDX-License-Identifier: AGPL-3.0-or-later
// Served by Playwright in place of an installed panel provider.
export const apiVersion = 1

export function connect() {
  return {
    change() {},
    open() {
      window.mock.opened++
    },
    draft(context) {
      window.mock.draft = context
    },
    suspend() {},
    resume() {},
    setEnabled() {},
  }
}
