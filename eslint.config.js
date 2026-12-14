const { defineConfig } = require('eslint/config')
const expoConfig = require('eslint-config-expo/flat')

module.exports = defineConfig([
  expoConfig,
  { ignores: ['dist/*', '.expo/*', 'android/*', 'ios/*', 'src/api/generated/**'] },
  {
    rules: {
      // Components never import mocks; only src/features/*/api.ts may.
      // axios.create / i18n.use are the documented APIs.
      'import/no-named-as-default-member': 'off',
      'no-restricted-imports': ['error', { patterns: [{ group: ['@/mocks/*'], message: 'Only features/*/api.ts may import mocks.' }] }],
    },
  },
  {
    files: ['src/features/*/api.ts', 'src/mocks/**'],
    rules: { 'no-restricted-imports': 'off' },
  },
])
