const tsParser = require('@typescript-eslint/parser');

module.exports = [
  { ignores: ['coverage/**', 'dist/**'] },
  { files: ['**/*.ts'], languageOptions: { parser: tsParser } },
  {
    files: ['**/*.{js,ts}'],
    rules: {
      'no-unreachable': 'error',
      'no-dupe-keys': 'error',
      'no-duplicate-case': 'error',
      'no-cond-assign': 'error',
      'no-constant-binary-expression': 'error',
      'no-async-promise-executor': 'error',
    },
  },
];
