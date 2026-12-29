import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import metadata from './package.json' with { type: 'json' }

export default defineConfig(({ mode }) => ({
  plugins: [vue()],
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
    ...(mode === 'mail' && { appName: JSON.stringify('onespace'), appVersion: JSON.stringify(metadata.version) }),
  },
  build: {
    outDir: 'onespace', emptyOutDir: false,
    lib: {
      entry: ({ mail: 'mail/src/main.js', 'mail-share': 'mail/src/geheim.js' })[mode] ?? 'src/' + mode + '.js',
      name: 'OneSpace',
      formats: [mode === 'editors' ? 'es' : 'iife'],
      fileName: () => 'js/' + mode + '.js',
      cssFileName: 'css/' + (mode === 'home' ? 'home-admin' : mode),
    },
    rollupOptions: { output: { inlineDynamicImports: mode === 'mail', banner: '/* SPDX-License-Identifier: AGPL-3.0-or-later */' } },
  },
}))
