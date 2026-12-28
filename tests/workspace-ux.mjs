// SPDX-License-Identifier: AGPL-3.0-or-later
// Browser regression tests with both real entry points and no live Nextcloud.
import assert from 'node:assert/strict'
import { engine, launch } from './launch.mjs'
import { homeFiles } from './workspace/home-files.mjs'
import { recentFiles } from './workspace/recent-files.mjs'
import { fileLookup } from './workspace/file-lookup.mjs'
import { dailyWork } from './workspace/daily-work.mjs'
import { taskSubtasks } from './workspace/task-subtasks.mjs'
import { unifiedPlanner } from './workspace/planner-unified.mjs'
import { plannerLauncher } from './workspace/planner-launcher.mjs'
import { launcherControls, mailBadge, switchNotices } from './workspace/launcher.mjs'
import { createWorkspace } from './workspace/fixture.mjs'
import { calendarLinks, nativeTitles, panelActions } from './workspace/native-apps.mjs'
import { mobileWorkspace } from './workspace/mobile.mjs'

const browser = await launch()
try {
  const { fixture, errors } = await createWorkspace(browser)
  await nativeTitles(fixture)
  await calendarLinks(fixture)
  console.log('✓ ' + engine + ' · Calendar date links, reused pane and open editor protection')
  await switchNotices(fixture)
  await launcherControls(fixture)
  await mailBadge(fixture)
  await plannerLauncher(fixture)
  console.log('✓ ' + engine + ' · Planner shortcuts, old pins, draft resume and quick commands')
  await homeFiles(fixture)
  console.log('✓ ' + engine + ' · Home file types, mobile sorting, tiles and creation menu')
  await recentFiles(fixture)
  console.log('✓ ' + engine + ' · Recent file links, touch targets and focus in both reading directions')
  await fileLookup(fixture)
  console.log('✓ ' + engine + ' · File lookup, cancellation, pagination and retry')
  await unifiedPlanner(fixture)
  console.log('✓ ' + engine + ' · Combined Planner, task links, permissions, My day and sprints')
  await dailyWork(fixture)
  console.log(
    '✓ ' + engine + ' · My day, concurrent calendars, access changes, linked file drafts and keyboard filters',
  )
  await taskSubtasks(fixture)
  console.log('✓ ' + engine + ' · Subtask names, touch targets, dirty drafts and keyboard navigation')
  await mobileWorkspace(fixture)
  await panelActions(fixture)
  console.log('✓ ' + engine + ' · Separate preview pane, file actions, native route and other apps')
  assert.deepEqual(errors, [])
  console.log(
    '✓ ' + engine + ' · Appearance, mobile task menu, draft retention, access loss and time slots in Dutch and English',
  )
} finally {
  await browser.close()
}
