// SPDX-License-Identifier: AGPL-3.0-or-later

// Completed rounds can contain several historical votes with no user ID.
// Count individual ballots independently of the current participant roster.
export function pokerTotals(ballots = []) {
  const scores = ballots
    .filter((v) => v.value !== null && Number.isFinite(Number(v.value)))
    .map((v) => Number(v.value))
    .sort((a, b) => a - b)
  const count = scores.length
  if (!count) return null
  const counts = new Map()
  for (const score of scores) counts.set(score, (counts.get(score) || 0) + 1)
  return {
    count,
    avg: scores.reduce((sum, n) => sum + n, 0) / count,
    median: (scores[Math.floor((count - 1) / 2)] + scores[Math.floor(count / 2)]) / 2,
    low: scores[0],
    high: scores.at(-1),
    same: counts.size === 1 && count === ballots.length,
    distribution: Array.from(counts, ([n, count]) => ({ n, count })),
  }
}
