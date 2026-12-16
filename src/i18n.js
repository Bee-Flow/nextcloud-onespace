// SPDX-License-Identifier: AGPL-3.0-or-later
import { loadState } from '@nextcloud/initial-state'

// Only fixed UI text goes through this module. Substitutions remain plain text
// so Vue and DOM textContent apply their usual escaping exactly once.
const token = /\{([A-Za-z][A-Za-z0-9_]*)\}/g
function format(message, values) {
  if (!values) return message
  return message.replace(token, (match, key) =>
    Object.hasOwn(values, key) ? String(values[key] ?? '') : match)
}

function languageTag(value, fallback) {
  if (!value || typeof value !== 'string') return fallback
  try {
    return Intl.getCanonicalLocales(value.replaceAll('_', '-'))[0] || fallback
  } catch {
    return fallback
  }
}

export function createTranslator(catalog = {}, region) {
  const language = languageTag(catalog?.language, 'nl')
  const locale = languageTag(region, language === 'nl' ? 'nl-NL' : language)
  const messages = catalog?.messages || {}
  const lookup = key => Object.hasOwn(messages, key) ? messages[key] : undefined
  const rules = new Intl.PluralRules(language)
  const numbers = new Intl.NumberFormat(locale)
  const t = (source, values) => {
    const value = lookup(source)
    return format(typeof value === 'string' && value ? value : source, values)
  }
  const n = (one, other, count, values) => {
    const category = rules.select(count)
    const singular = lookup(one)
    const plural = lookup(other)
    const forms = plural && typeof plural === 'object' ? plural : {}
    const text = forms[category] || (category === 'one' ? singular : forms.other || plural)
    const source = Number(count) === 1 ? one : other
    return format(typeof text === 'string' && text ? text : source, { ...values, count:numbers.format(count) })
  }
  return { language, locale, t, n }
}

// Nextcloud exposes language and regional preferences separately. Model tests
// also run in plain Node, where the source language is the default.
const state = typeof document === 'undefined' ? {} : loadState('onespace', 'i18n', {})
const region = typeof document === 'undefined' ? undefined : document.documentElement.dataset.locale
export const { t, n, language, locale } = createTranslator(state, region)
