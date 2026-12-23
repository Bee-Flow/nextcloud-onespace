// SPDX-License-Identifier: AGPL-3.0-or-later
// Original 24-unit wire symbols. Geometry is static, including in file exports.
import { t } from '../shared/i18n.js'

const blue = '#1768db'
const cyan = '#087ea7'
const teal = '#087d74'
const purple = '#7344d1'
const pink = '#bf3670'
const red = '#ca4541'
const orange = '#b75a10'
const navy = '#334f74'
const green = '#24804d'

function icon(id, name, ink, path, aliases = '') {
  return { id, name, ink, path, width: 24, height: 24, aliases, brand: false }
}

const compute = [
  icon(
    'cloud',
    t('Cloud'),
    blue,
    'M6 19a4.5 4.5 0 0 1-.7-8.94A6.8 6.8 0 0 1 18.5 9 5 5 0 1 1 18 19Z',
    'saas public private',
  ),
  icon('api', t('API'), purple, 'M7 6 2 12l5 6m10-12 5 6-5 6M14 4l-4 16', 'rest graphql endpoint application service'),
  icon(
    'server',
    t('Server'),
    blue,
    'M4 3h16q1 0 1 1v6H3V4q0-1 1-1ZM3 14h18v6q0 1-1 1H4q-1 0-1-1ZM6 6.5h1m-1 11h1M14 6.5h4m-4 11h4',
    'host rack compute',
  ),
  icon('gateway', t('Gateway'), blue, 'M8 3H4v18h4m8-18h4v18h-4M2 12h14m-4-4 4 4-4 4', 'ingress api proxy'),
  icon(
    'cluster',
    t('Cluster'),
    blue,
    'M9 3h6v6H9ZM2 15h7v6H2Zm13 0h7v6h-7ZM12 9v3m-6.5 3v-3h13v3',
    'compute pods orchestration',
  ),
  icon(
    'container',
    t('Container'),
    cyan,
    'M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10m-5-17 9 5',
    'docker image vm',
  ),
  icon('function', t('Functie'), purple, 'M17 4q-6-4-7 4L8 17q-.8 6-6 3M5 10h10m0 4 6 6m0-6-6 6', 'lambda serverless'),
  icon('app', t('Applicatie'), teal, 'M3 4h18v16H3ZM3 9h18M6 6.5h.2M9 6.5h.2M8 13h8m-8 3h5', 'web browser client'),
  icon(
    'worker',
    t('Achtergrondtaak'),
    purple,
    'M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M5.5 12a6.5 6.5 0 1 0 13 0 6.5 6.5 0 1 0-13 0ZM10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z',
    'job worker service process',
  ),
  icon(
    'cpu',
    t('Processor'),
    navy,
    'M5 5h14v14H5ZM9 9h6v6H9ZM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
    'cpu gpu compute chip',
  ),
  icon(
    'ai',
    t('AI-model'),
    purple,
    'M10 3q0 7 8 8-8 1-8 9-1-7-8-9 7-1 8-8Zm8 0v5m-2.5-2.5h5m-1.5 10v5m-2.5-2.5h5',
    'model machine learning llm',
  ),
  icon(
    'balance',
    t('Loadbalancer'),
    teal,
    'M3 9h6v6H3Zm12-7h6v6h-6Zm0 14h6v6h-6ZM9 12h3m3-7h-3v14h3',
    'load balancer reverse proxy',
  ),
]

const data = [
  icon(
    'database',
    t('Database'),
    blue,
    'M4 6a8 3.5 0 1 1 16 0A8 3.5 0 1 1 4 6ZM4 6v12a8 3.5 0 1 0 16 0V6M4 12a8 3.5 0 1 0 16 0',
    'sql mysql oracle',
  ),
  icon(
    'storage',
    t('Objectopslag'),
    teal,
    'M3 5q9-4 18 0l-2 14q-7 4-14 0ZM3 5q9 5 18 0M5 14q7 6 14 0',
    'storage bucket blob s3',
  ),
  icon(
    'redis',
    'Redis',
    red,
    'M2 6.5 12 2l10 4.5L12 11ZM2 11.5 12 16l10-4.5M2 16.5 12 21l10-4.5',
    'cache memory key-value data',
  ),
  icon('cache', t('Cache'), orange, 'M4 4h16v16H4Zm9 3-4 6h5l-3 4', 'memory key-value'),
  icon(
    'queue',
    t('Wachtrij'),
    orange,
    'M3 5h18M3 19h18M3 9h4v6H3Zm7 0h4v6h-4Zm7 0h4v6h-4Z',
    'jobs events rabbitmq queue',
  ),
  icon(
    'events',
    t('Gebeurtenissen'),
    pink,
    'M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0ZM7.5 7.5q-5 4.5 0 9M16.5 7.5q5 4.5 0 9M4.6 4.5q-7 7.5 0 15M19.4 4.5q7 7.5 0 15',
    'kafka streaming topic pubsub events',
  ),
  icon(
    'warehouse',
    t('Datawarehouse'),
    cyan,
    'M3 21V8l9-5 9 5v13ZM7 21V11h10v10M7 15h10m-10 3h10',
    'analytics warehouse',
  ),
  icon('table', t('Tabel'), green, 'M3 4h18v16H3ZM3 9h18M3 15h18M10 9v11', 'table entity relation sql'),
  icon('folder', t('Map'), orange, 'M3 5h7l2 3h9v12H3ZM3 11h18', 'folder files'),
  icon('backup', t('Back-up'), teal, 'M4 7a9 9 0 1 1-1 8m1-12v5h5m3-1v6l4 2', 'restore history archive'),
  icon('search', t('Zoeken'), blue, 'M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0Zm12 5 6 6', 'elasticsearch index search'),
  icon('metrics', t('Monitoring'), teal, 'M2 12h5l3-8 4 16 3-8h5', 'observability logs prometheus grafana telemetry'),
]

const network = [
  icon(
    'internet',
    t('Internet'),
    blue,
    'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0ZM12 2q-9 10 0 20 9-10 0-20ZM2 12h20',
    'web public world dns',
  ),
  icon(
    'firewall',
    t('Firewall'),
    red,
    'M2 5h20v14H2ZM2 10h20M2 14h20M7 5v5m9-5v5m-4 0v4M7 14v5m9-5v5',
    'waf network security',
  ),
  icon(
    'identity',
    t('Identiteit'),
    purple,
    'M12 2 3 6v5q1 8 9 11 8-3 9-11V6ZM8 12l3 3 5-6',
    'identity login user authentication oidc sso oauth',
  ),
  icon('key', t('Sleutel'), orange, 'M14 11a5 5 0 1 0-1-1L3 20v1h4v-3h3v-3Zm3-4h.3', 'key encryption secret vault'),
  icon('lock', t('Beveiliging'), teal, 'M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3M12 14v3', 'lock vpn tls secure'),
  icon('router', t('Router'), cyan, 'M3 13h18v7H3ZM6 16.5h1m3 0h1m3 0h4M5 13V4m14 9V4', 'router network lan wan'),
  icon('wifi', t('Wifi'), blue, 'M2 8q10-9 20 0M5 12q7-7 14 0M8 16q4-4 8 0m-4 4h.2', 'wireless access point'),
  icon('switch', t('Switch'), purple, 'M3 6h18v12H3ZM6 10h2m2 0h2m2 0h2m-10 4h2m2 0h2m2 0h2', 'network lan hub'),
  icon(
    'desktop',
    t('Werkstation'),
    navy,
    'M2 4h20v13H2ZM12 17v4M8 21h8M2 14h20',
    'desktop windows computer pc display',
  ),
  icon('laptop', t('Laptop'), cyan, 'M5 5h14v11H5ZM5 16l-3 3h20l-3-3', 'notebook computer'),
  icon(
    'phone',
    t('Telefoon'),
    teal,
    'M7 2h10q1 0 1 1v18q0 1-1 1H7q-1 0-1-1V3q0-1 1-1ZM10 5h4m-3 14h2',
    'mobile smartphone device app',
  ),
  icon(
    'building',
    t('Kantoor'),
    navy,
    'M5 21V3h14v18M2 21h20M9 7h1m4 0h1M9 11h1m4 0h1M10 21v-6h4v6',
    'office company datacenter',
  ),
]

const office = [
  icon('person', t('Persoon'), blue, 'M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0ZM4 21q0-7 8-7t8 7', 'user customer actor role'),
  icon(
    'team',
    t('Team'),
    purple,
    'M5 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0ZM2 20q0-6 6-6t6 6M15 4q5 3 0 6m2 4q5 0 5 6',
    'users people department group',
  ),
  icon('inbox', t('Postvak IN'), blue, 'M3 13 6 4h12l3 9v7H3ZM3 13h6q3 6 6 0h6', 'request ticket inbox'),
  icon('review', t('Beoordeling'), purple, 'M8 5H5v16h14V5h-3M8 3h8v4H8ZM9 12h6m-6 4h4', 'checklist review approval'),
  icon(
    'check',
    t('Goedgekeurd'),
    green,
    'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0Zm5 0 3 3 7-7',
    'approved done success',
  ),
  icon('alert', t('Waarschuwing'), orange, 'M12 3 2 21h20ZM12 9v5m0 3h.1', 'warning issue error'),
  icon('message', t('Bericht'), pink, 'M3 4h18v13H10l-5 4v-4H3ZM7 9h10m-10 4h6', 'comment chat feedback'),
  icon('email', t('E-mail'), blue, 'M3 5h18v14H3ZM3 6l9 7 9-7', 'email notification message smtp'),
  icon('calendar', t('Agenda'), orange, 'M3 5h18v16H3ZM3 10h18M8 3v4m8-4v4M8 14h1m5 0h1m-7 3h1', 'calendar schedule'),
  icon(
    'kanban',
    t('Kanbanbord'),
    blue,
    'M2 4h20v16H2ZM9 4v16M15 4v16M5 8h1m6 0h.1m6 0h1M5 12h1m12 0h1M5 16h1',
    'planner board cards tasks workflow',
  ),
  icon('payment', t('Betaling'), teal, 'M2 5h20v14H2ZM2 10h20M6 15h3', 'credit card finance payment'),
  icon(
    'order',
    t('Bestelling'),
    teal,
    'M3 3h3l3 12h10l3-8H7M11 19a1 1 0 1 0 0 .1m7-.1a1 1 0 1 0 0 .1',
    'cart checkout order shop',
  ),
  icon(
    'delivery',
    t('Levering'),
    navy,
    'M2 5h12v12H2Zm12 4h5l3 4v4h-8M5 19a2 2 0 1 0 4 0 2 2 0 1 0-4 0Zm11 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z',
    'shipping delivery',
  ),
]

export const genericGroups = [
  { name: t('Cloud en rekenkracht'), items: compute },
  { name: t('Data en berichten'), items: data },
  { name: t('Netwerk en beveiliging'), items: network },
  { name: t('Mensen en werkstromen'), items: office },
]
