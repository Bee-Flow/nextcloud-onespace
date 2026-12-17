// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../../shared/i18n.js'
import { generateUrl, generateOcsUrl } from '@nextcloud/router'
import { home, request } from '../../shared/nextcloud.js'
import { upload } from '../api.js'

import { number, clean, limit, deckSnapshot } from './deck-snapshot.js'

function deck(path) {
  return generateUrl('/apps/deck/api/v1.1/boards' + path)
}
const load = async (path) => (await request(deck(path))).json()

export async function listDeck() {
  const data = await load('')
  if (!Array.isArray(data)) throw new Error(t('Deze versie van Deck kan niet worden gelezen.'))
  return data.filter((b) => !b.deletedAt)
}
export async function loadDeck(id, withArchived) {
  const path = '/' + number(id)
  const [detail, source, archive] = await Promise.all([
    load(path),
    load(path + '/stacks'),
    withArchived ? load(path + '/stacks/archived') : [],
  ])

  return deckSnapshot({ path, detail, source, archive, withArchived, user: home.user })
}

async function comments(card) {
  const count = Number(card.commentsCount)
  if (!count) return []
  const all = []
  for (let offset = 0; offset < Math.min(count, 1000); offset += 100) {
    const url =
      generateOcsUrl('/apps/deck/api/v1.1/cards/' + number(card.id) + '/comments') +
      '?format=json&limit=100&offset=' +
      offset
    const response = await request(url, 'GET', null, { 'OCS-APIRequest': 'true' })
    const page = (await response.json()).ocs?.data
    if (!Array.isArray(page)) throw new Error(t('Geen reacties ontvangen.'))
    all.push(...page)
    if (page.length < 100) break
  }
  return all
    .reverse()
    .filter((m) => m.message?.trim())
    .map((m) => ({
      author: clean(m.actorDisplayName || m.actorId || t('Deck'), 255),
      text: limit(m.message, 10000),
      created: Math.floor(Date.parse(m.creationDateTime) / 1000) || Math.floor(Date.now() / 1000),
    }))
}

async function collectAttachments(root, c, card, files) {
  const path = root + '/stacks/' + number(c.stackId) + '/cards/' + number(c.id) + '/attachments'
  const items = await load(path)
  if (!Array.isArray(items)) throw new Error(t('Geen lijst met bijlagen ontvangen.'))
  for (const item of items.filter((item) => !item.deletedAt)) {
    const type = String(item.type || 'deck_file')
    if (!/^[a-zA-Z0-9_-]+$/.test(type)) throw new Error(t('Onbekend type bijlage.'))
    const name = String(item.extendedData?.name || item.data || t('Bijlage-{id}', { id: item.id }))
      .split('/')
      .at(-1)
    files.push({
      path: path + '/' + type + '/' + number(item.id),
      cardId: card.id,
      title: card.title,
      name,
    })
  }
}
export async function prepareDeck(snapshot, withComments, withFiles, update) {
  const notices = snapshot.notices.slice()
  const files = []
  const cards = snapshot.seed.cards.map((c) => ({ ...c, comments: [] }))
  for (const [i, c] of snapshot.sourceCards.entries()) {
    if (withComments && c.commentsCount) {
      update(t('Reacties lezen · {name}', { name: cards[i].title }))
      try {
        cards[i].comments = await comments(c)
        if (cards[i].comments.length < c.commentsCount)
          notices.push(t('Niet alle reacties zijn meegenomen op {name}', { name: cards[i].title }))
      } catch {
        notices.push(t('Reacties overgeslagen op {name}', { name: cards[i].title }))
      }
    }
    if (withFiles && (c.attachmentCount || c.attachments?.length)) {
      update(t('Bijlagen controleren · {name}', { name: cards[i].title }))
      try {
        await collectAttachments(snapshot.path, c, cards[i], files)
      } catch {
        notices.push(t('Bijlagen overgeslagen op {name}', { name: cards[i].title }))
      }
    }
  }
  return { seed: { ...snapshot.seed, cards }, notices, files }
}
export async function transferFiles(board, items, notices, update) {
  let current = board
  for (const [i, item] of items.entries()) {
    update(t('Bijlage {index} van {total} · {name}', { index: i + 1, total: items.length, name: item.name }))
    try {
      const response = await request(deck(item.path), 'GET', null, { Accept: '*/*' })
      if (Number(response.headers.get('Content-Length')) > 20 * 1024 * 1024) {
        await response.body?.cancel()
        throw new Error(t('Groter dan 20 MB.'))
      }
      const blob = await response.blob()
      if (blob.size > 20 * 1024 * 1024) throw new Error(t('Groter dan 20 MB.'))
      const file = new File([blob], item.name, { type: blob.type })
      current = (await upload(current, item.cardId, file)).board
    } catch {
      notices.push(t('Bijlage ‘{file}’ overgeslagen op {name}', { file: item.name, name: item.title }))
    }
  }
  return current
}
