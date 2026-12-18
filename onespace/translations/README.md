# Translating OneSpace

OneSpace uses the **language** you select in your personal Nextcloud settings. Reload the page after changing it. The separate **locale** setting controls dates, times and numbers. For example, you can use English labels and Dutch date formatting.

OneSpace stores Dutch source strings in the code and English translations in [en.json](en.json). The workspace, booking links, My tasks, Planner and the shared navigation use the same local catalog. Other Nextcloud apps and Calendar’s public booking page manage their own translations.

## Add a language

Run the following commands from the repository root, next to `package.json`. On a fresh checkout, install the development dependencies with `npm ci` first.

1. Create a catalog with `npm run i18n -- add de`.
2. Fill in the empty values in `onespace/translations/de.json`. Keep the Dutch keys and section names intact.
3. Check progress with `npm run i18n -- report de`.
4. Run `npm run i18n -- check de` to find missing translations, placeholder errors and invalid plurals.
5. Include the catalog in your installation or build the app with `npm run package`. Select German in Nextcloud and reload OneSpace.

A German translation in the `navigation` section looks like this.

```json
{
  "navigation": {
    "Mijn taken": "Meine Aufgaben",
    "{name} openen…": "{name} wird geöffnet…"
  }
}
```

PHP reads the JSON files on the next page load. Changes confined to catalogs can use the existing JavaScript build. Install new releases through your usual Nextcloud update process.

## Regional variants

Run `npm run i18n -- add en-GB` to create `en-gb.json`. Translate only the entries that differ. A blank entry inherits the base language. OneSpace checks British English, then English, then the Dutch source string.

## Update or import translations

- `npm run i18n -- sync` adds new source strings and moves existing ones to the correct section. Append a language code to update just one language.
- `npm run i18n -- import de translations.json` accepts a grouped catalog or a flat object such as `{"Nieuw":"Neu"}`. It ignores empty values. Unknown keys and mismatched placeholders stop the import before it writes to disk.
- `npm run i18n -- check` validates every catalog and flags visible Vue text and attributes that lack a translation function.
- `npm run i18n -- sync de --prune` removes unused translations. Without `--prune`, the `unused` section retains them for reuse.

## Placeholders and plurals

Keep named placeholders such as `{name}` and `{count}`. You can move them within the sentence. Use plain text. OneSpace inserts names, titles and other values when rendering the interface.

The singular and plural each have their own key. Languages with additional plural forms can use an object for the plural key. This example uses Polish.

```json
{
  "{count} kaart": "{count} karta",
  "{count} kaarten": {
    "few": "{count} karty",
    "many": "{count} kart",
    "other": "{count} karty"
  }
}
```

The `Intl.PluralRules` categories are `zero`, `one`, `two`, `few`, `many` and `other`. Always include `other` when using an object. An explicit `one` overrides the singular key.

## Add a source string

Import the helpers from `src/shared/i18n.js`. Write a complete Dutch source string with named placeholders in the component that displays it. For a component in a direct subdirectory of `src`, use the following import.

```vue
<script setup>
import { t, n, locale } from '../shared/i18n.js'
defineProps({ name: String, cards: Array, modified: Date })
</script>

<template>
  <button :title="t('{name} openen…', { name })">{{ t('Openen') }}</button>
  <span>{{ n('{count} kaart', '{count} kaarten', cards.length) }}</span>
  <time>{{ modified.toLocaleDateString(locale) }}</time>
</template>
```

The CLI extracts literal strings from `t()` and the first two arguments of `n()` in JavaScript and Vue. Give each dynamic option its own call. Pass file names, card titles, messages and other user input as values. Render the result with Vue interpolation or `textContent`. Preserve URLs, status codes and CalDAV dates.

Shared navigation takes precedence when the same string appears in multiple sections. Only the `navigation` section loads on other Nextcloud pages. Planner uses `LanguageCatalog::t()` to translate fixed text, errors and new activity templates when displaying them. Existing column names, labels, files, cards and historical activity text retain their original language.

After changing a source string, run `npm run i18n -- sync`, `npm run i18n -- check`, `node --test tests/i18n.mjs` and `npm run build`. CLI tests use a temporary project and leave installed catalogs untouched.
