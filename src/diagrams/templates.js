// SPDX-License-Identifier: AGPL-3.0-or-later
import { t } from '../shared/i18n.js'
import { makeConnector, makeShape } from './model.js'

const cool = { fill: '#f2f7ff', stroke: '#9ebce9', color: '#24558e' }
const neutral = { fill: '#f8fafc', stroke: '#b9c9dc', color: '#405875' }
const mint = { fill: '#f0faf7', stroke: '#8dcabf', color: '#14665d' }
const lilac = { fill: '#f7f5ff', stroke: '#b8a8ed', color: '#5d4297' }
const complete = { fill: '#e5f8ee', stroke: '#7fc3a5', color: '#146241' }
const pending = { fill: '#fff1ef', stroke: '#e9a29e', color: '#8a3633' }
const muted = { stroke: '#7990aa', dashed: true }

function architecture({ title, zone, system, link }) {
  title(t('Architectuur van de webwinkel'))
  zone('edge', t('Toegang'), 'internet', 24, 108, 264, 584, neutral)
  zone('apps', t('Kubernetes-cluster'), 'kubernetes', 316, 108, 568, 584, cool)
  zone('managed', t('Beheerde diensten'), 'cloud', 912, 108, 264, 584, mint)
  system('web', 'app', t('Webwinkel'), t('Browser'), 49, 190)
  system('front', 'cloudflare', 'Cloudflare', t('Firewall en TLS'), 49, 372)
  system('mobile', 'phone', t('Mobiele app'), 'iOS / Android', 49, 554)
  system('auth', 'identity', t('Identiteit'), 'OpenID Connect', 341, 190)
  system('gateway', 'gateway', t('API-gateway'), t('Verkeer regelen'), 341, 372)
  system('metrics', 'metrics', t('Monitoring'), t('Logs en metingen'), 341, 554)
  system('catalog', 'nodejs', t('Catalogus-API'), 'Node.js', 645, 190)
  system('orders', 'order', t('Bestel-API'), t('Winkelwagen'), 645, 372)
  system('queue', 'queue', t('Wachtrij'), t('Bestelberichten'), 645, 554)
  system('cache', 'redis', 'Redis', t('Productcache'), 937, 190)
  system('db', 'postgresql', 'PostgreSQL', t('Bestellingen'), 937, 372)
  system('mail', 'email', t('E-maildienst'), t('Ontvangstbewijzen'), 937, 554)
  link('web', 'front', 'HTTPS')
  link('mobile', 'front', 'HTTPS')
  link('front', 'gateway', 'TLS')
  link('gateway', 'auth', 'OIDC', 'both')
  link('gateway', 'metrics', t('Loggen'), 'end', muted)
  link('gateway', 'orders', 'POST')
  link('orders', 'catalog', 'GET')
  link('catalog', 'cache', t('Lezen'))
  link('orders', 'db', 'SQL')
  link('orders', 'queue', t('Publiceren'))
  link('queue', 'mail', t('Taak'))
}

function flowchart({ title, system, add, link }) {
  title(t('Aanvragen goedkeuren'))
  system('a', 'inbox', t('Nieuw verzoek'), t('Webformulier'), 36, 190, 224, cool)
  system('b', 'review', t('Controleer gegevens'), t('Servicedesk'), 328, 190, 248)
  add('c', 'decision', t('Compleet?'), 650, 157, 184, 154, { fontSize: 20, bold: true })
  system('d', 'worker', t('Verwerk verzoek'), t('Operaties'), 924, 190, 236, mint)
  system('e', 'message', t('Vraag aanvulling'), t('Aanvrager'), 328, 492, 248, pending)
  system('f', 'check', t('Afgerond'), t('Bevestiging verstuurd'), 924, 492, 236, complete)
  link('a', 'b')
  link('b', 'c')
  link('c', 'd', t('Ja'), 'end', { stroke: '#17856b' })
  link('c', 'e', t('Nee'), 'end', { stroke: '#c44c5a' })
  link('e', 'b', t('Opnieuw indienen'), 'end', muted)
  link('d', 'f', t('Bevestigen'))
}

function network({ title, zone, system, link }) {
  title(t('Bedrijfsnetwerk'))
  zone('private', t('Privénetwerk'), 'lock', 310, 112, 868, 572, cool)
  zone('servers', t('Datacenter'), 'building', 623, 168, 534, 454, neutral)
  system('internet', 'internet', t('Internet'), t('Openbaar netwerk'), 42, 182)
  system('branch', 'building', t('Vestiging'), 'VPN', 42, 378)
  system('work', 'laptop', t('Thuiswerkplek'), t('Medewerkers'), 42, 564)
  system('wall', 'firewall', t('Firewall'), 'WAN', 338, 182)
  system('switch', 'switch', t('Switch'), 'LAN', 338, 378)
  system('remote', 'lock', t('VPN-gateway'), 'IPsec', 338, 564)
  system('a', 'linux', t('Webserver'), 'Linux', 648, 255)
  system('b', 'server', t('Bestandsserver'), 'SMB', 648, 462)
  system('c', 'postgresql', 'PostgreSQL', t('Database'), 922, 255)
  system('d', 'backup', t('Back-up'), t('Nachtelijke kopie'), 922, 462)
  link('internet', 'wall', 'TLS', 'both')
  link('wall', 'switch', '', 'both')
  link('branch', 'switch', 'VPN', 'both')
  link('work', 'remote', '', 'both')
  link('remote', 'switch', '', 'both')
  link('switch', 'a', '', 'both')
  link('switch', 'b', '', 'both')
  link('a', 'c', 'SQL', 'both')
  link('b', 'd')
  link('c', 'd', '', 'end', muted)
}

function delivery({ title, zone, system, add, link }) {
  title(t('Van broncode naar productie'))
  zone('build', t('Bouwen en testen'), 'git', 24, 108, 1152, 230, neutral)
  zone('deploy', t('Uitrollen'), 'cloud', 24, 394, 1152, 284, cool)
  system('code', 'github', 'GitHub', t('Wijzigingsvoorstel'), 54, 194)
  system('ci', 'jenkins', 'Jenkins', t('Unit-tests'), 346, 194)
  system('image', 'docker', 'Docker', t('Container bouwen'), 638, 194)
  system('repo', 'container', t('Register'), t('Versie opslaan'), 908, 194)
  system('stage', 'kubernetes', t('Testomgeving'), 'Kubernetes', 908, 492)
  add('qa', 'decision', t('Test geslaagd?'), 657, 465, 176, 142, { fontSize: 18, bold: true })
  system('prod', 'kubernetes', t('Productie'), t('Gefaseerde uitrol'), 346, 492, 214, mint)
  system('observe', 'metrics', t('Monitoring'), t('Fouten en snelheid'), 54, 492)
  link('code', 'ci')
  link('ci', 'image')
  link('image', 'repo')
  link('repo', 'stage')
  link('stage', 'qa')
  link('qa', 'prod', t('Ja'), 'end', { stroke: '#17856b' })
  link('qa', 'image', t('Nee'), 'end', { stroke: '#c44c5a', dashed: true })
  link('prod', 'observe')
}

function organization({ title, system, link }) {
  title(t('Productorganisatie'))
  system('a', 'team', 'Maya Chen', t('Directie'), 480, 106, 240, cool)
  const teams = [
    ['Alex Kim', t('Product'), 'Omar Ali', t('Ontwerp'), 'Eva Vos', t('Onderzoek'), lilac],
    ['Noah Santos', t('Techniek'), 'Lin Yu', t('Platform'), 'Iris Bakker', t('Data'), cool],
    ['Sara Park', t('Operaties'), 'Elio Diaz', t('Planning'), 'Sam Lewis', t('Service'), mint],
  ]
  teams.forEach(([name, team, left, first, right, second, style], index) => {
    const x = 216 + 384 * index
    const id = 'manager' + index
    system(id, 'team', name, team, x - 108, 322, 216, style)
    system(id + 'a', 'person', left, first, x - 184, 538, 180)
    system(id + 'b', 'person', right, second, x + 4, 538, 180)
    link('a', id, '', 'none')
    link(id, id + 'a', '', 'none')
    link(id, id + 'b', '', 'none')
  })
}

function swimlane({ title, zone, system, link }) {
  title(t('Incidenten oplossen'))
  zone('requester', t('Aanvrager'), 'person', 24, 106, 1152, 180, neutral)
  zone('support', t('Servicedesk'), 'team', 24, 302, 1152, 180, cool)
  zone('ops', t('Technisch team'), 'worker', 24, 498, 1152, 180, mint)
  system('a', 'inbox', t('Melden'), t('Nieuw incident'), 119, 174, 208)
  system('b', 'review', t('Beoordelen'), t('Prioriteit kiezen'), 240, 370, 208)
  system('c', 'search', t('Onderzoeken'), t('Oorzaak vinden'), 441, 566, 208)
  system('d', 'worker', t('Oplossen'), t('Herstel testen'), 738, 566, 208)
  system('e', 'email', t('Terugkoppelen'), t('Oplossing delen'), 738, 370, 208)
  system('f', 'check', t('Bevestigen'), t('Incident sluiten'), 894, 174, 208, complete)
  link('a', 'b')
  link('b', 'c')
  link('c', 'd')
  link('d', 'e')
  link('e', 'f')
}

const templates = new Map(Object.entries({ architecture, flowchart, network, delivery, organization, swimlane }))
export function fromTemplate(page, name) {
  if (!templates.has(name) || page.shapes.length || page.connectors.length)
    throw Error(t('Kies een sjabloon voor een lege pagina.'))
  const shapes = []
  const connectors = []
  function add(id, type, label, x, y, w, h, style = {}) {
    shapes.push(makeShape(id, type, { x, y, w, h, label, ...style }))
  }
  function title(label) {
    add('title', 'heading', label, 36, 21, 1060, 61)
  }
  function system(id, icon, label, detail, x, y, w = 214, style = {}) {
    add(id, 'system', label, x, y, w, 88, { ...style, icon, detail })
  }
  function zone(id, label, icon, x, y, w, h, style) {
    add(id, 'zone', label, x, y, w, h, { ...style, icon })
  }
  function link(from, to, label = '', arrows = 'end', style = {}) {
    connectors.push(makeConnector('link' + connectors.length, from, to, { label, arrows, ...style }))
  }
  templates.get(name)({ title, system, zone, add, link })
  return { ...page, width: 1200, height: 740, shapes, connectors }
}
