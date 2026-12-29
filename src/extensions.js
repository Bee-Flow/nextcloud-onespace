// SPDX-License-Identifier: AGPL-3.0-or-later
import { createApp } from 'vue'
import '@nextcloud/password-confirmation/style.css'
import './extensions/styles/base.css'
import './extensions/styles/cards.css'
import './extensions/styles/forms.css'
import ExtensionSettings from './extensions/ExtensionSettings.vue'

const root = document.getElementById('onespace-extensions')
if (root) createApp(ExtensionSettings).mount(root)
