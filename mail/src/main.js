// SPDX-License-Identifier: AGPL-3.0-or-later
import { createApp } from 'vue'
import Schil from './Schil.vue'
import { n, t } from './services/l10n.js'

const app = createApp(Schil)
app.config.globalProperties.t = t
app.config.globalProperties.n = n
app.mount('#onespace-mail')
