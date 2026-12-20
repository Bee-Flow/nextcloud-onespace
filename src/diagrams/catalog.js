// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'

export const stencils = [
  { type: 'process', name: t('Proces'), style: 'rounded=1;arcSize=20;osType=process' },
  { type: 'terminator', name: t('Start / einde'), style: 'rounded=1;arcSize=100' },
  { type: 'decision', name: t('Beslissing'), style: 'rhombus', w: 160, h: 110 },
  { type: 'data', name: t('Invoer / uitvoer'), style: 'shape=parallelogram', w: 180 },
  { type: 'database', name: t('Database'), style: 'shape=cylinder3', w: 120, h: 100 },
  { type: 'document', name: t('Document'), style: 'shape=document' },
  { type: 'subprocess', name: t('Subproces'), style: 'shape=process' },
  { type: 'preparation', name: t('Voorbereiding'), style: 'shape=hexagon' },
  { type: 'delay', name: t('Vertraging'), style: 'shape=mxgraph.flowchart.delay' },
  { type: 'ellipse', name: t('Ellips'), style: 'ellipse' },
  { type: 'cloud', name: t('Cloud'), style: 'ellipse;shape=cloud', w: 170, h: 100 },
  { type: 'server', name: t('Server'), style: 'shape=mxgraph.networks.server', w: 120, h: 100 },
  { type: 'screen', name: t('Werkstation'), style: 'shape=mxgraph.networks.pc', w: 130, h: 100 },
  { type: 'actor', name: t('Actor'), style: 'shape=umlActor;verticalLabelPosition=bottom', w: 100, h: 120 },
  { type: 'note', name: t('Notitie'), style: 'shape=note', w: 160, h: 120 },
  { type: 'text', name: t('Tekst'), style: 'text' },
  {
    type: 'system',
    name: t('Systeem'),
    style: 'shape=label;rounded=1;arcSize=28;osType=system;align=left',
    w: 220,
    h: 90,
  },
  {
    type: 'symbol',
    name: t('Los icoon'),
    style: 'shape=image;osType=symbol;verticalLabelPosition=bottom;align=center',
    w: 120,
    h: 112,
  },
  { type: 'heading', name: t('Titel'), style: 'text;osType=heading;align=left', w: 420, h: 70 },
  {
    type: 'zone',
    name: t('Systeemgroep'),
    style: 'rounded=1;arcSize=8;osType=zone;align=left;verticalAlign=top;spacing=16',
    w: 460,
    h: 320,
  },
  { type: 'lane', name: t('Zwembaan'), style: 'swimlane;startSize=32', w: 600, h: 220 },
]

export const canHaveIcon = (type) => ['system', 'symbol', 'zone'].includes(type)
export const canHaveDetail = (type) => ['system', 'heading'].includes(type)
export const symbols = new Map(stencils.map((item) => [item.type, item]))
export const palettes = [
  ['#eef5ff', '#7aa8e8', '#173b6d'],
  ['#e2f8f2', '#51b39e', '#104d45'],
  ['#fff4d8', '#dfaa45', '#754110'],
  ['#ffedf1', '#da8196', '#8c3049'],
  ['#f3efff', '#a48ae0', '#4d307c'],
  ['#eff3f7', '#657789', '#2a394a'],
  ['#1c3859', '#1c3859', '#ffffff'],
  ['#ffffff', '#647182', '#1f2c42'],
]

export function palette(index) {
  const [fill, stroke, color] = palettes[index]
  return { fill, stroke, color }
}

export const styles = [
  { name: t('Cloudarchitectuur'), id: 'architecture' },
  { name: t('Stroomschema'), id: 'flowchart' },
  { name: t('Netwerk'), id: 'network' },
  { name: t('Softwarelevering'), id: 'delivery' },
  { name: t('Zwembanen'), id: 'swimlane' },
  { name: t('Organigram'), id: 'organization' },
]
