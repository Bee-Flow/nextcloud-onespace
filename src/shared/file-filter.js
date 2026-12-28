// SPDX-License-Identifier: AGPL-3.0-or-later
// Normalise both the search and path, without changing displayed filenames.
const fold = (value) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export function fileFilter(query) {
  const words = fold(query).trim().split(/\s+/).filter(Boolean)
  if (!words.length) return () => true
  return ({ path, name }) => {
    const value = fold((path || '') + ' ' + name)
    return words.every((word) => value.includes(word))
  }
}
