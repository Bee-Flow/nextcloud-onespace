// SPDX-License-Identifier: AGPL-3.0-or-later
import { home } from '../../shared/nextcloud.js'

const storageId = 'onespace.planner.' + home.user
export function setting(property, fallback) {
  try {
    return JSON.parse(localStorage.getItem(storageId + '.' + property)) ?? fallback
  } catch {
    return fallback
  }
}
export function remember(property, value) {
  try {
    localStorage.setItem(storageId + '.' + property, JSON.stringify(value))
  } catch {
    /* browseropslag niet beschikbaar */
  }
}
