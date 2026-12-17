// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { collect, localeTag, validateValue } from '../scripts/i18n.mjs'
import { createTranslator } from '../src/shared/i18n.js'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const read = file => JSON.parse(readFileSync(file, 'utf8'))
const en = read(join(root, 'onespace', 'translations', 'en.json'))

test('Language follows the catalog, date and number formatting follow the account locale', () => {
  const nl = createTranslator()
  assert.equal(nl.language, 'nl')
  assert.equal(nl.locale, 'nl-NL')
  assert.equal(nl.t('Mijn taken'), 'Mijn taken')
  assert.equal(nl.n('{count} kaart', '{count} kaarten', 1), '1 kaart')
  assert.equal(nl.n('{count} kaart', '{count} kaarten', 2), '2 kaarten')
  const mixed = createTranslator({language:'en_GB', messages:Object.assign({}, ...Object.values(en))}, 'nl_NL')
  assert.equal(mixed.language, 'en-GB')
  assert.equal(mixed.locale, 'nl-NL')
  assert.equal(mixed.t('Mijn taken'), 'My tasks')
  assert.equal(mixed.n('{count} kaart', '{count} kaarten', 12345), '12.345 cards')
  assert.equal(createTranslator({language:'../en'}, '??').locale, 'nl-NL')
})

test('Variable order, unknown keys, markup, dollar signs and braces remain plain text', () => {
  const { t } = createTranslator({language:'en', messages:{
    'Van {a} naar {b}':'To {b} from {a}',
    'Open {name}':'Open {name} now',
    'Naam':'',
  }})
  assert.equal(t('Van {a} naar {b}', {a:'{b}', b:'OneSpace'}), 'To OneSpace from {b}')
  assert.equal(t('Open {name}', {name:'<em>$& {name}</em>'}), 'Open <em>$& {name}</em> now')
  assert.equal(t('Naam'), 'Naam')
  assert.equal(t('Onbekend {value}', {value:0}), 'Onbekend 0')
  assert.equal(t('toString'), 'toString')
})

test('Additional plural categories use Intl.PluralRules and preserve named parameters', () => {
  const one = '{count} kaart voor {name}'
  const other = '{count} kaarten voor {name}'
  const { n } = createTranslator({language:'pl', messages:{
    [one]:'{count} karta dla {name}',
    [other]:{few:'{count} karty dla {name}', many:'{count} kart dla {name}', other:'{count} karty dla {name}'},
  }})
  assert.equal(n(one, other, 1, {name:'Iza'}), '1 karta dla Iza')
  assert.equal(n(one, other, 2, {name:'Iza'}), '2 karty dla Iza')
  assert.equal(n(one, other, 5, {name:'Iza'}), '5 kart dla Iza')
  assert.equal(n(one, other, 1.5, {name:'Iza'}), '1,5 karty dla Iza')
  assert.match(validateValue(other, {few:'{count} karty dla {name}'}, true), /other/)
  assert.match(validateValue(other, {other:'{count} karty'}, true), /name/)
  assert.match(validateValue(other, {other, unknown:other}, true), /unknown/)
})

test('Catalog files use normalized locale identifiers', () => {
  assert.equal(localeTag('pt_BR'), 'pt-br')
  assert.equal(localeTag('zh-Hant-TW'), 'zh-hant-tw')
  for (const tag of ['../../en', 'en.json', 'en/GB', '..', 'x', '', 'de--AT']) assert.throws(()=>localeTag(tag))
})

test('The English catalog covers marked JavaScript, Vue, PHP and shared navigation', () => {
  const {keys, plurals, unmarked} = collect()
  assert.deepEqual(unmarked, [])
  assert.equal(keys.get('Mijn taken'), 'navigation')
  assert.equal(keys.get('heeft kaart ‘{name}’ gemaakt'), 'server')
  assert.ok(plurals.has('{count} kaarten'))
  for (const [key,section] of keys) {
    assert.equal(validateValue(key, en[section]?.[key], plurals.has(key)), '', section+' — '+key)
  }
  for (const [section,messages] of Object.entries(en)) {
    if (section !== 'unused') for (const key of Object.keys(messages)) assert.equal(keys.get(key), section, key)
  }
})

// Run CLI tests against a minimal, isolated project so no real translations or
// installed Nextcloud files can be changed by the test.
test('CLI adds, imports, updates, inherits and validates catalogs without losing work', ctx => {
  const project = mkdtempSync(join(tmpdir(), 'onespace-languages-'))
  ctx.after(()=>rmSync(project, {recursive:true, force:true}))
  const folder = join(project,'onespace','translations')
  const file = join(folder, 'de.json')
  const cli = join(project,'scripts','i18n.mjs')
  const component = join(project,'src','App.vue')
  const input = join(project,'translations.json')
  for (const path of ['src','scripts','onespace/lib/Service','onespace/translations']) mkdirSync(join(project,path), {recursive:true})
  symlinkSync(join(root,'node_modules'), join(project,'node_modules'), 'junction')
  copyFileSync(join(root,'scripts','i18n.mjs'), cli)
  writeFileSync(join(project,'src','layout.js'), "const title = t('Lijst')")
  writeFileSync(join(project,'onespace','lib','Service','PlannerError.php'), "<?php throw new PlannerError('Ongeldig.');")
  const template = `<script setup>const label = t('Nieuw')</script>
    <template><button :title="t('Maak {name}', {name:label})">{{ t('Lijst') }} {{ n('{count} kaart','{count} kaarten',2) }}</button></template>`
  writeFileSync(component,template)
  const run = (status,...args) => {
    const result = spawnSync(process.execPath,[cli,...args],{cwd:project, encoding:'utf8'})
    assert.equal(result.status,status, result.stdout+result.stderr)
    return result.stdout+result.stderr
  }
  run(0,'add','de')
  const initial = read(file)
  assert.equal(initial.navigation.Lijst, '')
  assert.ok(!Object.hasOwn(initial.workspace,'Lijst'))
  assert.equal(initial.workspace['Maak {name}'], '')
  assert.equal(initial.server['Ongeldig.'], '')
  run(1,'add','de')
  assert.match(run(1,'check','de'), /Geen vertaling/)
  writeFileSync(input, JSON.stringify({'Lijst':'Liste','Maak {name}':'Erstellen'}))
  assert.match(run(1,'import','de',input), /invulvelden/)
  assert.deepEqual(read(file),initial)
  writeFileSync(input, JSON.stringify({'Onbekend':'Unbekannt'}))
  assert.match(run(1,'import','de',input), /Onbekende sleutel/)
  writeFileSync(input,JSON.stringify({
    'Nieuw':'Neu', 'Lijst':'Liste', 'Maak {name}':'{name} erstellen', 'Ongeldig.':'Ungültig.',
    '{count} kaart':'{count} Karte', '{count} kaarten':{other:'{count} Karten'},
  }))
  run(0,'import','de',input)
  assert.match(run(0,'check','de'),/6\/6/)
  run(0,'add','de_CH')
  assert.match(run(0,'check','de-ch'),/6 uit basistaal/)
  run(0,'add','nl_BE')
  assert.match(run(0,'report','nl-be'),/6 uit basistaal/)
  const misplaced = read(file)
  misplaced.workspace.Lijst = misplaced.navigation.Lijst
  delete misplaced.navigation.Lijst
  writeFileSync(file,JSON.stringify(misplaced))
  assert.match(run(1,'check','de'), /Verplaats naar navigation/)
  run(0,'sync','de')
  assert.equal(read(file).navigation.Lijst,'Liste')
  writeFileSync(component,template.replace("t('Nieuw')", "'Nieuw'").replace('</button>',' Sluiten</button>'))
  assert.match(run(1,'check','de'), /Vue-tekst zonder/)
  run(0,'sync','de')
  assert.equal(read(file).unused.Nieuw,'Neu')
  run(0,'sync','de','--prune')
  assert.ok(!read(file).unused)
  writeFileSync(component,template.replace("t('Nieuw')", 't(dynamicLabel)'))
  assert.match(run(1,'check','de'), /vaste vertaaltekst/)
})
