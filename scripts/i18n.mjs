// SPDX-License-Identifier: AGPL-3.0-or-later
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse, parseExpression } from '@babel/parser'
import { parse as parseComponent } from 'vue/compiler-sfc'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const folder = join(root, 'onespace', 'translations')
const sections = ['navigation', 'workspace', 'tasks', 'bookings', 'planner', 'server']
const read = file => readFileSync(file, 'utf8')
const dictionary = value => Boolean(value && typeof value === 'object' && !Array.isArray(value))
const names = text => [...new Set(text.match(/\{[A-Za-z][A-Za-z0-9_]*\}/g) || [])].sort().join(' ')
const pluralKeys = new Set(['zero', 'one', 'two', 'few', 'many', 'other'])
const properNames = new Set(['OneSpace', 'PDF', 'Talk'])
const translatedAttrs = new Set(['title', 'alt', 'aria-label', 'aria-description', 'placeholder', 'label', 'summary'])

export function localeTag(value) {
  if (!value || !/^[a-z]{2,3}([-_][a-z0-9]{2,8}){0,4}$/i.test(value)) throw Error('Gebruik een taalcode, bijvoorbeeld de, fr of en-GB.')
  const [tag] = Intl.getCanonicalLocales(value.replaceAll('_', '-'))
  if (!tag || tag.toLowerCase() !== value.toLowerCase().replaceAll('_', '-')) throw Error('Gebruik de standaardtaalcode ' + tag)
  return tag.toLowerCase()
}

export function validateValue(source, value, plural = false) {
  if (plural && dictionary(value)) {
    if (!Object.hasOwn(value, 'other')) return 'De meervoudsvorm other ontbreekt.'
    for (const [form, text] of Object.entries(value)) {
      if (!pluralKeys.has(form)) return 'Onbekende meervoudsvorm ' + form
      const error = validateValue(source, text)
      if (error) return error
    }
    return ''
  }
  if (typeof value !== 'string' || value.trim() === '') return 'Geen vertaling'
  if (names(source) !== names(value)) return 'Verwachte invulvelden ' + (names(source) || 'geen')
  return ''
}

function files(dir) {
  return readdirSync(dir, {withFileTypes:true}).flatMap(entry => {
    const path = join(dir, entry.name)
    return entry.isDirectory() ? files(path) : entry.isFile() ? [path] : []
  })
}

function script(tree, register, file) {
  if (!tree || typeof tree !== 'object') return
  if (tree.type === 'CallExpression' && tree.callee.type === 'Identifier' && ['t','n'].includes(tree.callee.name)) {
    const count = tree.callee.name === 'n' ? 2 : 1
    for (let i=0; i<count; ++i) {
      const arg = tree.arguments[i]
      if (arg?.type !== 'StringLiteral') throw Error('Gebruik een vaste vertaaltekst in ' + file + ' bij ' + tree.callee.name + '().')
      register(arg.value, i === 1)
    }
  }
  for (const [key,node] of Object.entries(tree)) {
    if (!['loc','comments','leadingComments','trailingComments','extra'].includes(key)) script(node, register, file)
  }
}

function template(node, register, file, unmarked) {
  const literal = node.type === 2 ? node.content : node.type === 6 && translatedAttrs.has(node.name) ? node.value?.content : ''
  if (literal && /\p{L}/u.test(literal) && !properNames.has(literal.trim())) {
    unmarked.push(file + ':' + node.loc.start.line + ' — ' + literal.trim())
  }
  const expression = node.type === 5 ? node.content : node.type === 7 ? node.exp : null
  if (expression && /\b[tn]\s*\(/.test(expression.content)) {
    const text = node.name === 'for' ? expression.content.replace(/^.*?\s+(?:in|of)\s+/, '') : expression.content
    let tree
    try { tree = parseExpression(text) } catch { tree = parse(text, {allowReturnOutsideFunction:true}) }
    script(tree, register, file)
  }
  for (const child of [...(node.props || []), ...(node.children || [])]) template(child, register, file, unmarked)
}

export function collect() {
  const keys = new Map()
  const plurals = new Set()
  const unmarked = []
  const src = join(root, 'src')
  for (const file of files(src).sort()) {
    const name = relative(src, file).split(sep).join('/')
    if (!/\.(?:js|vue)$/.test(file) || name === 'i18n.js') continue
    const group = /^(?:layout|native|files-recommendations|workspace-url|shell-dom|header|workspace-panel|topbar)\.js$/.test(name) ? 'navigation' :
      name.includes('/') ? name.split('/')[0] : 'workspace'
    const register = (text, plural) => {
      // A shared label must be present in the small navigation payload too.
      const section = sections.includes(group) ? group : 'workspace'
      if (!keys.has(text) || sections.indexOf(section) < sections.indexOf(keys.get(text))) keys.set(text, section)
      if (plural) plurals.add(text)
    }
    const source = read(file)
    const blocks = []
    if (name.endsWith('.vue')) {
      const {descriptor,errors} = parseComponent(source, {filename:name})
      if (errors.length) throw Error(name+' '+errors.join('\n'))
      if (descriptor.template?.ast) template(descriptor.template.ast, register, name, unmarked)
      for (const block of [descriptor.scriptSetup, descriptor.script]) if (block) blocks.push(block.content)
    } else blocks.push(source)
    for (const block of blocks) script(parse(block, {sourceType:'module'}), register, name)
  }
  // Planner emits complete, named message templates. Never harvest board titles,
  // file names or other user data from the database.
  for (const file of files(join(root, 'onespace', 'lib', 'Service')).filter(p=>p.endsWith('.php'))) {
    const source = read(file)
    for (const [,text] of source.matchAll(/(?:new PlannerError\(|PlannerError::size\(|->t\(|new self\()\s*'([^'\n]+)'/g)) {
      if (!keys.has(text)) keys.set(text, 'server')
    }
    for (const [,text] of source.matchAll(/'(heeft [^'\n]+)'/g)) {
      if (!keys.has(text)) keys.set(text, 'server')
    }
  }
  return {keys, plurals, unmarked}
}

const pathFor = lang => join(folder, lang + '.json')

function flatten(document) {
  if (!dictionary(document)) throw Error('Verwacht een JSON-object.')
  const entries = new Map()
  for (const [section,group] of Object.entries(document)) {
    if (![...sections,'unused'].includes(section) || !dictionary(group)) throw Error('Ongeldige groep '+section)
    for (const [key,value] of Object.entries(group)) {
      if (entries.has(key)) throw Error('Dubbele sleutel '+key)
      entries.set(key, {section, value})
    }
  }
  return entries
}

function catalog(lang) {
  const file = pathFor(lang)
  return existsSync(file) ? flatten(JSON.parse(read(file))) : new Map()
}

function parents(lang, keys) {
  const parts = lang.split('-')
  const values = new Map()
  for (let i=1; i<parts.length; i++) {
    const code = parts.slice(0,i).join('-')
    if (code === 'nl') {
      for (const key of keys.keys()) values.set(key,key)
      continue
    }
    for (const [key,{section,value}] of catalog(code)) {
      if (value && section !== 'unused') values.set(key,value)
    }
  }
  return values
}

function grouped(keys, values, prune) {
  const groups = new Map(sections.map(name=>[name,[]]))
  for (const [key,section] of keys) groups.get(section).push([key,values.get(key) ?? ''])
  if (!prune) {
    const extra = Array.from(values).filter(([key,text])=>!keys.has(key)&&text)
    if (extra.length) groups.set('unused',extra)
  }
  return Object.fromEntries([...groups].map(([name,entries])=>[name,Object.fromEntries(entries.sort(([a],[b])=>a<b?-1:a>b?1:0))]))
}

function importFile(file, values, {keys, plurals}) {
  if (!file) throw Error('Geef het JSON-bestand met vertalingen op.')
  const data = JSON.parse(read(resolve(file)))
  if (!dictionary(data)) throw Error('Verwacht een JSON-object.')
  const pairs = Object.keys(data).every(key=>[...sections,'unused'].includes(key))
    ? [...flatten(data)].filter(([,entry])=>entry.section !== 'unused').map(([key,{value}])=>[key,value])
    : Object.entries(data)
  for (const [key,text] of pairs) {
    if (text === '') continue
    if (!keys.has(key)) throw Error('Onbekende sleutel '+key)
    const error = validateValue(key,text,plurals.has(key))
    if (error) throw Error(error+' — '+key)
    values.set(key,text)
  }
}

function usage() {
  console.log(`npm run i18n -- add de
npm run i18n -- sync [de] [--prune]
npm run i18n -- import de vertalingen.json
npm run i18n -- check [de]
npm run i18n -- report [de]`)
}

function run(args) {
  const [command, code, input, ...extra] = args.filter(a=>a !== '--prune')
  if (!command || ['-h','--help','help'].includes(command)) return usage()
  if (!['add','sync','import','check','report'].includes(command)) throw Error('Onbekende opdracht. Bekijk npm run i18n -- --help.')
  if (extra.length || (input && command !== 'import') || (args.includes('--prune') && command !== 'sync')) {
    throw Error('Onverwacht argument. Bekijk npm run i18n -- --help.')
  }
  const tags = code || ['add','import'].includes(command) ? [localeTag(code)] :
    readdirSync(folder).filter(name=>name.endsWith('.json')).map(name=>localeTag(name.slice(0,-5)))
  const source = collect()
  const {keys, plurals, unmarked} = source
  if (command === 'check' && unmarked.length) {
    console.error('Vue-tekst zonder t() of n()\n' + unmarked.join('\n'))
    process.exitCode = 1
  }
  for (const lang of tags) {
    const file = pathFor(lang)
    if (lang === 'nl') throw Error('De Nederlandse bronteksten staan in de code.')
    if (command === 'add' && existsSync(file)) throw Error('Taal bestaat al. Gebruik sync om deze bij te werken.')
    if (!['add','import'].includes(command) && !existsSync(file)) throw Error('Onbekende taal '+lang+'. Gebruik eerst add.')
    const entries = catalog(lang)
    const values = new Map([...entries].map(([key,{value}])=>[key,value]))
    const inherited = parents(lang,keys)
    if (command === 'import') importFile(input,values,source)
    if (['add','sync','import'].includes(command)) {
      const result = grouped(keys,values,args.includes('--prune'))
      writeFileSync(file,JSON.stringify(result,null,2)+'\n',{flag:command==='add'?'wx':'w'})
    }
    const issues = []
    let missing = 0, inheritedCount = 0
    for (const [key,section] of keys) {
      const own = values.get(key)
      const value = own === undefined || own === '' ? inherited.get(key) : own
      const error = validateValue(key,value,plurals.has(key))
      if (error) {
        issues.push(error+' — '+key)
        if (error === 'Geen vertaling') ++missing
      } else if (['check','report'].includes(command) && own && entries.get(key).section !== section) {
        issues.push('Verplaats naar '+section+' met sync — '+key)
      } else if (own !== value) ++inheritedCount
    }
    console.log(lang+' · '+(keys.size-issues.length)+'/'+keys.size+' vertaald, '+inheritedCount+' uit basistaal, '+missing+' ontbrekend, '+(issues.length-missing)+' ongeldig.')
    if (command === 'check' && issues.length) {
      console.error(issues.join('\n'))
      process.exitCode = 1
    }
  }
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  try { run(process.argv.slice(2)) } catch(error) { console.error(error.message);process.exitCode=1 }
}
