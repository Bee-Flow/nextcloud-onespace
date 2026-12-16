import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => ({
  plugins: [vue()],
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    outDir: 'onespace/js', emptyOutDir: false,
    lib: {
      entry: 'src/' + mode + '.js',
      name: 'OneSpace',
      formats: ['iife'],
      fileName: () => mode + '.js',
    },
    rollupOptions: { output: { banner: '/* SPDX-License-Identifier: AGPL-3.0-or-later */' } },
  },
}))
