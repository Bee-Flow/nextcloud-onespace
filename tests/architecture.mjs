// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, sep } from 'node:path'
import { test } from 'node:test'
import { parse } from '@babel/parser'
import { parse as parseComponent } from 'vue/compiler-sfc'

const read = (file) => readFileSync(file, 'utf8')
function files(root, extension) {
  return readdirSync(root, { recursive: true })
    .filter((name) => extension.test(name))
    .map((name) => join(root, name).split(sep).join('/'))
}

function dependencies(file) {
  let source = read(file)
  if (file.endsWith('.vue')) {
    const { descriptor, errors } = parseComponent(source, { filename: file })
    assert.deepEqual(errors, [], file)
    source = [descriptor.script?.content, descriptor.scriptSetup?.content].join('\n')
  }
  return parse(source, { sourceType: 'module' })
    .program.body.map((statement) => statement.source?.value)
    .filter((path) => path?.startsWith('.') && !path.endsWith('.svg?raw') && !path.endsWith('.css'))
    .map((path) => join(dirname(file), path).split(sep).join('/'))
}

const modules = new Map(files('src', /\.(js|vue)$/).map((file) => [file, dependencies(file)]))
test('Features only use shared code or explicit public interfaces', () => {
  for (const [file, imports] of modules) {
    const owner = file.split('/')[1]
    for (const path of imports) {
      assert.ok(modules.has(path), 'Unknown source module ' + file + ' -> ' + path)
      const target = path.split('/')[1]
      if (target === owner || target === 'shared') continue
      if (owner === 'layout.js' && target === 'shell') continue
      if (owner === 'extensions.js' && target === 'extensions') continue
      if (owner === 'editors.js' && ['editors', 'diagrams', 'photoeditor', 'whiteboards'].includes(target)) continue
      if (owner === 'editors' && path === 'src/whiteboards/model.js') continue
      if (owner === 'home.js' && target === 'WorkspaceSuite.vue') continue
      if (owner === 'WorkspaceSuite.vue' && ['home', 'PlannerWorkspace.vue', 'tasks', 'bookings'].includes(target))
        continue
      if (owner === 'PlannerWorkspace.vue' && ['planner', 'tasks'].includes(target)) continue
      // Tasks displays assigned Planner cards alongside CalDAV tasks.
      if (owner === 'tasks' && path === 'src/planner/tasks.js') continue
      assert.fail('Unexpected feature dependency ' + file + ' -> ' + path)
    }
  }
})

test('All source modules are reachable from application entry points without import cycles', () => {
  const visited = new Set()
  function visit(file, stack) {
    if (stack.includes(file)) assert.fail('Import cycle ' + [...stack, file].join(' -> '))
    if (visited.has(file)) return
    visited.add(file)
    for (const child of modules.get(file)) visit(child, [...stack, file])
  }
  visit('src/layout.js', [])
  visit('src/file-actions.js', [])
  visit('src/home.js', [])
  visit('src/editors.js', [])
  visit('src/extensions.js', [])
  assert.deepEqual(
    [...modules.keys()].filter((file) => !visited.has(file)),
    [],
    'Unreachable modules',
  )
})

test('Nextcloud can resolve each PHP class from its namespace and file name', () => {
  for (const file of files('onespace/lib', /\.php$/)) {
    const code = read(file)
    const namespace = /^namespace (.+);$/m.exec(code)?.[1]
    const name = /^(?:final |abstract )?(?:class|interface|enum|trait) (\w+)/m.exec(code)?.[1]
    const path = file.slice('onespace/lib/'.length, -4)
    assert.equal(namespace + '\\' + name, 'OCA\\OneSpace\\' + path.replaceAll('/', '\\'), file)
  }
})

test('Handwritten PHP and style modules stay under 350 nonblank lines', () => {
  const attributes = read('.gitattributes').split('\n')
  const sources = [...files('onespace/lib', /\.php$/), ...files('src', /\.css$/), ...files('onespace/css', /\.css$/)]
  for (const file of sources) {
    if (attributes.includes(file + ' linguist-generated')) continue
    const lines = read(file)
      .split('\n')
      .filter((line) => line.trim()).length
    assert.ok(lines <= 350, file + ' has ' + lines + ' nonblank lines')
  }
})
