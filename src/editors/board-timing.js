// SPDX-License-Identifier: AGPL-3.0-or-later

// Busy workshop tables benefit from faster pointer and viewport updates.
// A quiet tab or a large audience should not keep every PHP worker busy.
// The scheduler waits until a response returns before starting the next read.
export function boardTiming(now = Date.now) {
  let activeUntil = 0
  let lastRead = 0
  let roster = ''
  function activity() {
    const time = now()
    const waking = time >= activeUntil
    activeUntil = time + 3500
    return waking
  }
  function received(peers, changed) {
    lastRead = now()
    // The presence cache can return the same people in heartbeat order.
    // Avoid shifting the roster and waking idle tabs when nobody moved.
    const fingerprint = JSON.stringify(peers.slice().sort((a, b) => a.id.localeCompare(b.id)))
    const moved = fingerprint !== roster
    roster = fingerprint
    if (moved || changed) activity()
    return moved
  }
  function interval(count, presenting) {
    if (!count) return 2650
    if (!presenting && now() >= activeUntil) return count < 10 ? 1400 : 2400
    if (count < 4) return 520
    if (count < 12) return 820
    return Math.min(2600, 1000 + (count - 12) * 25)
  }
  function overdue(count, presenting) {
    return now() - lastRead >= interval(count, presenting)
  }
  return { activity, received, interval, overdue }
}
