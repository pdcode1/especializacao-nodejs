import js from '@eslint/js'
import tseslint from 'typescript-eslint'

export default [
  js.configs.recommended,

  ...tseslint.configs.recommended,

  {
    files: ['**/*.ts'],
    languageOptions: {
      parserOptions: {
        project: false,
        sourceType: 'module',
      },
    },
    rules: {
      // Estilo alinhado com Prettier
      quotes: ['error', 'single'],
      semi: ['error', 'never'],
      indent: ['error', 2],

      // Qualidade
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': ['warn'],
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },
]
