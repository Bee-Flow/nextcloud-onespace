// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'

export function createLayoutChecks({ page, main, size }) {
  const full = process.argv.includes('--full')
  const failures = []
  const sizes = (
    full
      ? [
          320, 343, 360, 375, 390, 412, 480, 500, 550, 675, 680, 720, 721, 768, 830, 860, 920, 962, 980, 1024, 1100,
          1150, 1230, 1280, 1366, 1440, 1600, 1920,
        ]
      : [320, 390, 820, 1024, 1280, 1440]
  ).flatMap((w) =>
    w >= 800
      ? [
          [w, false],
          [w, true],
        ]
      : [[w, false]],
  )
  async function checkDialogAxe() {
    const violations = await page.evaluate(async () =>
      (
        await window.axe.run(
          { include: ['dialog[open]'] },
          {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
          },
        )
      ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    )
    assert.deepEqual(violations, [])
  }
  async function checkLayout(name, layouts = sizes) {
    for (const [w, docked] of layouts) {
      await size(w, docked)
      const problems = await main.evaluate((el) => {
        const nodes = [
          el,
          ...el.querySelectorAll('div,article,nav,form,fieldset,label,button,section,select,header,h2,h3,aside,dialog'),
        ]
        const over = nodes
          .filter(
            (n) =>
              n.clientWidth &&
              n.scrollWidth > n.clientWidth + 3 &&
              (n.classList.contains('pl-tabs') || getComputedStyle(n).overflowX !== 'auto') &&
              getComputedStyle(n).textOverflow !== 'ellipsis',
          )
          .map((n) => (n.id || n.className || n.tagName) + ' ' + n.clientWidth + '/' + n.scrollWidth)
        const editor = el.querySelector('.wp-docked-editor')
        if (editor && editor.getBoundingClientRect().right > el.getBoundingClientRect().right + 1)
          over.push('editor outside app')
        return [...new Set(over)]
      })
      if (problems.length) failures.push([name, w, docked, problems.slice(0, 5)])
    }
    if (full || ['Board', 'Card', 'List', 'Backlog'].includes(name)) {
      for (const colorScheme of ['light', 'dark']) {
        await page.emulateMedia({ colorScheme })
        for (const [w, docked] of full
          ? [
              [390, false],
              [1440, true],
            ].filter(([, dock]) => layouts.some(([, d]) => d === dock))
          : [layouts[0]]) {
          await size(w, docked)
          const violations = await page.evaluate(async () =>
            (
              await window.axe.run(
                { include: ['#wp-planner'] },
                {
                  runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
                },
              )
            ).violations.map((v) => [
              v.id,
              v.nodes.slice(0, 3).map((n) => [n.target, n.html.slice(0, 210), n.failureSummary]),
            ]),
          )
          if (violations.length) failures.push([name, w, docked, colorScheme, violations])
        }
      }
      await page.emulateMedia({ colorScheme: 'light' })
    }
  }
  const right = (el) => el.evaluate((n) => n.getBoundingClientRect().right)

  return { full, failures, sizes, checkDialogAxe, checkLayout, right }
}
