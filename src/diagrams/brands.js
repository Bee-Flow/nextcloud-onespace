// SPDX-License-Identifier: AGPL-3.0-or-later
// Named imports only. Font Awesome Free glyphs by Fonticons, Inc. (CC BY 4.0).
// The marks identify the corresponding products. See docs/diagrams.md.
import {
  faAndroid,
  faApple,
  faAws,
  faBitbucket,
  faChrome,
  faCloudflare,
  faConfluence,
  faDebian,
  faDigitalOcean,
  faDocker,
  faDropbox,
  faFigma,
  faGitAlt,
  faGithub,
  faGitlab,
  faGolang,
  faGoogle,
  faGoogleDrive,
  faJava,
  faJenkins,
  faJira,
  faKubernetes,
  faLinux,
  faMicrosoft,
  faNextcloud,
  faNodeJs,
  faNotion,
  faNpm,
  faOpenai,
  faPhp,
  faPostgresql,
  faPython,
  faRaspberryPi,
  faReact,
  faRedhat,
  faRust,
  faSalesforce,
  faSlack,
  faStripe,
  faUbuntu,
  faVuejs,
  faWindows,
  faWordpress,
} from '@fortawesome/free-brands-svg-icons'
import { t } from '../shared/i18n.js'

export const brandCredit =
  'Font Awesome Free 7.3.1 by Fonticons, Inc. (https://fontawesome.com), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Brand glyphs scaled and colored for identification.'

function brand(id, name, ink, symbol, aliases = '') {
  const [width, height, , , path] = symbol.icon
  return { id, name, ink, path, width, height, aliases, brand: true }
}

export const platformIcons = [
  brand('kubernetes', 'Kubernetes', '#326ce5', faKubernetes, 'k8s pods cluster container'),
  brand('docker', 'Docker', '#086dd7', faDocker, 'container registry'),
  brand('postgresql', 'PostgreSQL', '#336791', faPostgresql, 'postgres db sql database'),
  brand('github', 'GitHub', '#24292f', faGithub, 'git repository'),
  brand('linux', 'Linux', '#22272f', faLinux, 'os kernel'),
  brand('aws', 'AWS', '#263651', faAws, 'amazon cloud s3 ec2 lambda'),
  brand('nextcloud', 'Nextcloud', '#0082c9', faNextcloud, 'files storage cloud'),
  brand('cloudflare', 'Cloudflare', '#ec7625', faCloudflare, 'cdn firewall edge'),
  brand('gitlab', 'GitLab', '#e24329', faGitlab, 'git repository'),
  brand('digitalocean', 'DigitalOcean', '#0069ff', faDigitalOcean, 'droplet cloud'),
  brand('windows', 'Windows', '#0078d4', faWindows, 'microsoft os'),
  brand('ubuntu', 'Ubuntu', '#e95420', faUbuntu, 'linux os'),
  brand('debian', 'Debian', '#a80030', faDebian, 'linux os'),
  brand('redhat', 'Red Hat', '#ee0000', faRedhat, 'linux os rhel'),
  brand('android', 'Android', '#238358', faAndroid, 'mobile os'),
  brand('apple', 'Apple', '#303844', faApple, 'mac ios os'),
  brand('raspberry', 'Raspberry Pi', '#bd164b', faRaspberryPi, 'iot device'),
  brand('chrome', 'Chrome', '#246cd1', faChrome, 'google browser'),
]
export const developerIcons = [
  brand('git', 'Git', '#e34c2d', faGitAlt, 'repository'),
  brand('bitbucket', 'Bitbucket', '#0052cc', faBitbucket, 'git repository'),
  brand('jenkins', 'Jenkins', '#b83934', faJenkins, 'pipeline CI CD'),
  brand('nodejs', 'Node.js', '#337f39', faNodeJs, 'javascript api runtime'),
  brand('python', 'Python', '#2f6d9d', faPython, 'api worker'),
  brand('react', 'React', '#087ca8', faReact, 'frontend web application'),
  brand('vue', 'Vue.js', '#248462', faVuejs, 'frontend web application'),
  brand('php', 'PHP', '#626aa0', faPhp, 'server'),
  brand('java', 'Java', '#dc4b26', faJava, 'jvm server'),
  brand('go', 'Go', '#0087a2', faGolang, 'golang server'),
  brand('rust', 'Rust', '#3b3634', faRust, 'systems'),
  brand('npm', 'npm', '#cb3837', faNpm, 'registry javascript'),
]
export const enterpriseIcons = [
  brand('microsoft', 'Microsoft', '#176cc8', faMicrosoft, 'azure office 365'),
  brand('google', 'Google', '#2876d6', faGoogle, 'gcp cloud'),
  brand('slack', 'Slack', '#501949', faSlack, 'chat'),
  brand('google-drive', 'Google Drive', '#218958', faGoogleDrive, 'files'),
  brand('dropbox', 'Dropbox', '#0061ff', faDropbox, 'files'),
  brand('jira', 'Jira', '#0052cc', faJira, 'atlassian tickets'),
  brand('confluence', 'Confluence', '#0052cc', faConfluence, 'wiki'),
  brand('notion', 'Notion', '#25272b', faNotion, 'notes'),
  brand('figma', 'Figma', '#833cce', faFigma, 'design'),
  brand('salesforce', 'Salesforce', '#0074a9', faSalesforce, 'crm'),
  brand('stripe', 'Stripe', '#635bff', faStripe, 'payment'),
  brand('wordpress', 'WordPress', '#21759b', faWordpress, 'cms'),
  brand('openai', 'OpenAI', '#121619', faOpenai, 'llm ai'),
]
export const brandGroups = [
  { name: t('Platforms en infrastructuur'), items: platformIcons },
  { name: t('Ontwikkeltools'), items: developerIcons },
  { name: t('Apps en diensten'), items: enterpriseIcons },
]
