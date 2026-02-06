module.exports = {
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:@typescript-eslint/recommended',
  ],
  globals: {
    enableRskChatbot: 'readonly',
  },
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaFeatures: {
      jsx: true,
    },
    ecmaVersion: 13,
  },
  plugins: ['react', '@typescript-eslint'],
  rules: {
    '@typescript-eslint/no-var-requires': 0,
    '@typescript-eslint/no-extra-semi': 0,
    'react/prop-types': 0,
    'react/display-name': 0,
    'react/react-in-jsx-scope': 0,
    'no-useless-escape': 'off',
    'no-irregular-whitespace': 'off',
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: ['../**'],
            message: '请使用 @/ 别名，禁止使用相对路径（如 ../../）',
          },
        ],
      },
    ],
  },
}
