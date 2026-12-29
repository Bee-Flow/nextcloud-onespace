// SPDX-License-Identifier: AGPL-3.0-or-later
import { createApp, h, shallowReactive } from 'vue'
import { styles } from './diagrams/catalog.js'
import { createPage } from './diagrams/model.js'
import { fromTemplate } from './diagrams/templates.js'
import DiagramScene from './diagrams/DiagramScene.vue'
import BoardPreview from './whiteboards/BoardPreview.vue'
import { templates, workshop } from './whiteboards/templates.js'
import { samplePhoto } from './photoeditor/sample.js'
import DocumentWindow from './editors/DocumentWindow.vue'
import Diagrams from './diagrams/Diagrams.vue'
import PhotoEditor from './photoeditor/PhotoEditor.vue'
import Whiteboard from './whiteboards/Whiteboard.vue'
import './editors/styles/window.css'
import './editors/styles/document-bar.css'
import './editors/styles/library.css'
import './editors/styles/templates.css'
import './editors/styles/library-files.css'
import './editors/styles/dialogs.css'
import './editors/styles/file-picker.css'
import './editors/styles/sharing.css'

const surfaces = { diagrams: Diagrams, photoeditor: PhotoEditor, whiteboards: Whiteboard }

function previews(kind) {
  if (kind === 'diagrams') return styles.map(({ name, id }) => ({ id, name, page: fromTemplate(createPage(), id) }))
  if (kind === 'whiteboards')
    return Object.entries(templates).map(([id, { title }]) => ({
      id,
      name: title,
      items: workshop(id, { x: 0, y: 0 }),
    }))
  return []
}

export function mount(root, options) {
  const props = shallowReactive(options)
  const surface = surfaces[options.kind]
  if (!surface) throw new Error('Unknown editor')
  const app = createApp({ render: () => h(DocumentWindow, { ...props, surface }) })
  app.provide('library', { DiagramScene, BoardPreview, previews, samplePhoto })
  app.mount(root)
  return {
    update(next) {
      Object.assign(props, next)
    },
    unmount: () => app.unmount(),
  }
}
