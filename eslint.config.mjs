import eslintConfigPrettier from 'eslint-config-prettier/flat';

import withNuxt from './.nuxt/eslint.config.mjs';

export default withNuxt(
  {
    rules: {
      'vue/no-v-html': 'error',
      'id-length': ['error', { min: 2, exceptions: ['_'] }],
    },
  },
  eslintConfigPrettier,
);
