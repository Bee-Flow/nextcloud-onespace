import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => ({
  plugins: [vue()],
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    outDir: 'onespace', emptyOutDir: false,
    lib: {
      entry: 'src/' + mode + '.js',
      name: 'OneSpace',
      formats: [mode === 'editors' ? 'es' : 'iife'],
      fileName: () => 'js/' + mode + '.js',
      cssFileName: 'css/' + (mode === 'home' ? 'home-admin' : mode),
    },
    rollupOptions: { output: { banner: '/* SPDX-License-Identifier: AGPL-3.0-or-later */' } },
  },
}))
