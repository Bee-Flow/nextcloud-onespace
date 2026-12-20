// SPDX-License-Identifier: AGPL-3.0-or-later
import {
  ArrowUpRight,
  Circle,
  Diamond,
  Frame,
  Hand,
  MousePointer2,
  MessageCircle,
  PenLine,
  Square,
  StickyNote,
  Type,
} from '@lucide/vue'
import { t } from '../shared/i18n.js'

export const tools = {
  select: { label: t('Selecteren'), key: 'V', icon: MousePointer2 },
  hand: { label: t('Verschuiven'), key: 'H', icon: Hand },
  note: { label: t('Plaknotitie'), key: 'N', icon: StickyNote },
  text: { label: t('Tekst'), key: 'T', icon: Type },
  rectangle: { label: t('Rechthoek'), key: 'R', icon: Square },
  ellipse: { label: t('Ellips'), key: 'O', icon: Circle },
  diamond: { label: t('Ruit'), key: 'D', icon: Diamond },
  arrow: { label: t('Pijl'), key: 'A', icon: ArrowUpRight },
  pen: { label: t('Pen'), key: 'P', icon: PenLine },
  comment: { label: t('Opmerking'), key: 'C', icon: MessageCircle },
  frame: { label: t('Kader'), key: 'F', icon: Frame },
}
export const shapes = ['rectangle', 'ellipse', 'diamond']
export const shortcuts = [
  ['Ctrl / ⌘ + Z', t('Ongedaan maken')],
  ['Ctrl / ⌘ + Shift + Z', t('Opnieuw uitvoeren')],
  ['Ctrl / ⌘ + X', t('Knippen')],
  ['Ctrl / ⌘ + V', t('Plakken')],
  ['Ctrl / ⌘ + D', t('Dupliceren')],
  ['Ctrl / ⌘ + A', t('Alles selecteren')],
  ['Ctrl / ⌘ + F', t('Zoeken op bord')],
  ['Shift + 1', t('Alles in beeld')],
  ['Shift + 2', t('Inzoomen op selectie')],
  [t('Spatie + slepen'), t('Verschuiven')],
  [t('Shift + klik'), t('Meer objecten selecteren')],
  ['Enter', t('Tekst bewerken of object plaatsen')],
  ['Ctrl / ⌘ + Enter', t('Tekst opslaan')],
  ['[ / ]', t('Objecten kiezen')],
  ['Esc', t('Annuleren')],
]

export function chooseTool(board, view, tool) {
  board.select([])
  board.tool.value = tool
  view.stage.value.focus({ preventScroll: true })
}

export function makeKeyboard(props, board, view, gestures, actions, discussion) {
  const hasSelection = () => board.selected.value.length > 0
  function special(key, event) {
    const commands = {
      z: () => !props.readOnly && !actions.cancelCut() && board.reverse(event.shiftKey),
      y: () => !props.readOnly && board.reverse(true),
      d: () => !props.readOnly && hasSelection() && actions.run('duplicate'),
      a: () => board.select(board.sorted.value),
      f: () => {
        board.panel.value = 'find'
      },
    }
    return Object.hasOwn(commands, key) ? commands[key] : null
  }
  function enter() {
    const tool = board.tool.value
    if (tool === 'comment') {
      discussion.place({ x: view.camera.x, y: view.camera.y })
      return
    }
    if (!['select', 'hand', 'pen'].includes(tool)) board.create(tool)
    else if (board.selected.value.length === 1) board.edit(board.selected.value[0])
  }
  function escape() {
    gestures.cancel()
    if (board.panel.value) board.panel.value = ''
    else if (board.draft.value) board.draft.value = null
    else if (!actions.cancelCut()) board.select([])
    view.stage.value.focus({ preventScroll: true })
  }
  function arrow(key, shift) {
    const step = shift ? 10 : 1
    const dx = (Number(key === 'arrowright') - Number(key === 'arrowleft')) * step
    const dy = (Number(key === 'arrowdown') - Number(key === 'arrowup')) * step
    if (hasSelection() && !props.readOnly) actions.shift(dx, dy)
    else {
      const mid = view.middle()
      view.place(view.camera, { x: mid.x - dx * 40, y: mid.y - dy * 40 })
    }
  }
  function cycle(step) {
    const entries = board.sorted.value
    if (!entries.length) return
    const index = entries.findIndex((entry) => entry.id === board.ids.value[0])
    const next = index === -1 ? (step > 0 ? 0 : entries.length - 1) : (index + step + entries.length) % entries.length
    const target = entries[next]
    const point = view.screen(target)
    const area = view.workspace('selection')
    if (
      point.x < area.x ||
      point.y < area.y ||
      point.x + target.w * view.camera.zoom > area.x + area.width ||
      point.y + target.h * view.camera.zoom > area.y + area.height
    ) {
      board.focus(target)
    } else board.select([target])
  }
  function navigation(key, event) {
    if (key === '+' || key === '=') return () => view.zoom(view.camera.zoom * 1.25)
    if (key === '-') return () => view.zoom(view.camera.zoom / 1.25)
    if (key === '0') return () => view.zoom(1)
    if (event.shiftKey && event.code === 'Digit1') return () => view.fit(board.sorted.value)
    if (event.shiftKey && event.code === 'Digit2' && hasSelection())
      return () => view.fit(board.displayedSelection.value, 2, 'selection')
    if (key.startsWith('arrow')) return () => arrow(key, event.shiftKey)
    if (key === '[' || key === ']') return () => cycle(key === ']' ? 1 : -1)
  }
  function action(event) {
    const key = event.key.toLowerCase()
    if (key === 'escape') return escape
    if (event.ctrlKey || event.metaKey) return special(key, event)
    if (event.target !== view.stage.value || event.altKey || board.draft.value) return null
    if (key === ' ')
      return () => {
        gestures.space.value = true
      }
    if (key === '?')
      return () => {
        board.panel.value = 'shortcuts'
      }
    const navigate = navigation(key, event)
    if (navigate) return navigate
    if (key === 'enter') return enter
    if (props.readOnly && !['h', 'v'].includes(key)) return null
    if (['delete', 'backspace'].includes(key) && hasSelection()) return () => actions.run('delete')
    const tool = Object.keys(tools).find((name) => tools[name].key.toLowerCase() === key)
    if (tool) return () => chooseTool(board, view, tool)
  }
  return (event) => {
    if (!props.active || !board.ready.value || event.isComposing) return
    if (event.target.matches('input,textarea,select') && event.key !== 'Escape') return
    const handler = action(event)
    if (!handler) return
    event.preventDefault()
    event.stopPropagation()
    board.safely(handler)
  }
}
