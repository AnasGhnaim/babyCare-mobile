const { defineConfig } = require('eslint/config')
const expoConfig = require('eslint-config-expo/flat')

module.exports = defineConfig([
  expoConfig,
  { ignores: ['dist/*', '.expo/*', 'android/*', 'ios/*', 'src/api/generated/**'] },
  {
    rules: {
      // axios.create / i18n.use are the documented APIs.
      'import/no-named-as-default-member': 'off',
    },
  },
])
