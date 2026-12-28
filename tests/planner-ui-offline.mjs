// SPDX-License-Identifier: AGPL-3.0-or-later
// Exercise the real Planner components in an isolated OneSpace workspace.
// Playwright intercepts every request. No user account or server is involved.
import assert from 'node:assert/strict'
import { engine, launch } from './launch.mjs'
import { createWorkspace } from './planner/fixture.mjs'
import { checkViews } from './planner/views.mjs'
import { checkFilters } from './planner/filters.mjs'
import { checkCardEditor } from './planner/card-editor.mjs'
import { checkInlineEdits } from './planner/inline-edits.mjs'
import { checkBoardSwitching } from './planner/board-switching.mjs'
import { checkBacklogSelection } from './planner/backlog-selection.mjs'
import { checkPoker } from './planner/poker.mjs'
import { checkYouTrackImport } from './planner/youtrack-import.mjs'

const browser = await launch()
try {
  // These steps share a browser session and build on the same board edits.
  const workspace = await createWorkspace(browser)
  await checkViews(workspace)
  await checkFilters(workspace)
  await checkCardEditor(workspace)
  await checkInlineEdits(workspace)
  await checkBoardSwitching(workspace)
  await checkYouTrackImport(workspace)
  await checkBacklogSelection(browser)
  await checkPoker(browser)

  const { errors, failures, sizes } = workspace
  if (failures.length) console.log(JSON.stringify(failures, null, 1))
  assert.deepEqual(errors, [])
  assert.equal(failures.length, 0)
  console.log(
    '✓',
    engine,
    '·',
    sizes.length,
    'layouts · keyboard, columns, filters, rows, card editor, roles and YouTrack import',
  )
} finally {
  await browser.close()
}
