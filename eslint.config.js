// SPDX-License-Identifier: AGPL-3.0-or-later
import js from '@eslint/js'
import { defineConfig } from 'eslint/config'
import vue from 'eslint-plugin-vue'
import globals from 'globals'

export default defineConfig([
  {
    files: ['eslint.config.js', 'scripts/styles.mjs', 'tests/architecture.mjs', 'tests/unit/*.mjs'],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
  },
  {
    files: [
      'tests/editor-library.mjs',
      'tests/editors/offline/*.mjs',
      'tests/planner-ui-offline.mjs',
      'tests/planner/*.mjs',
      'tests/workspace-ux.mjs',
      'tests/workspace/*.mjs',
    ],
    extends: [js.configs.recommended],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    rules: { 'max-lines': ['error', { max: 350, skipBlankLines: true, skipComments: true }] },
  },
  {
    files: ['tests/workspace-ux.mjs', 'tests/workspace/*.mjs'],
    languageOptions: {
      // Playwright runs callbacks in a browser with per-page fixture data.
      globals: {
        mock: 'readonly',
        navigate: 'readonly',
        dayFixture: 'readonly',
        fileFixture: 'readonly',
      },
    },
  },
  {
    files: ['src/**/*.vue'],
    plugins: { vue },
    rules: {
      'vue/no-undef-properties': 'error',
      'vue/no-unused-properties': 'error',
      'vue/no-unused-refs': 'error',
    },
  },
  {
    files: ['src/**/*.{js,vue}', 'onespace/js/bookings-public.js'],
    extends: [js.configs.recommended, ...vue.configs['flat/essential']],
    languageOptions: { globals: globals.browser },
    rules: {
      'max-lines': ['error', { max: 350, skipBlankLines: true, skipComments: true }],
      'max-statements': ['error', 50],
      'max-depth': ['error', 4],
      complexity: ['error', 25],
      'no-var': 'error',
      'prefer-const': 'error',
      'no-duplicate-imports': 'error',
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-empty': ['error', { allowEmptyCatch: true }],
    },
  },
])
