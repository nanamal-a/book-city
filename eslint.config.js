// any と、型の言い切り（as・!）を止めるための規則だけを入れる。書き方の好みは見ない。
import tseslint from 'typescript-eslint'

export default tseslint.config(
  // 本文は文字列だけなので見ない（型は tsc が見る）
  { ignores: ['dist', 'src/content'] },
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { '@typescript-eslint': tseslint.plugin },
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: { project: ['./tsconfig.json', './tsconfig.node.json'], tsconfigRootDir: import.meta.dirname },
    },
    linterOptions: { noInlineConfig: true },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unsafe-assignment': 'error',
      '@typescript-eslint/no-unsafe-member-access': 'error',
      '@typescript-eslint/no-unsafe-call': 'error',
      '@typescript-eslint/no-unsafe-return': 'error',
      '@typescript-eslint/no-unsafe-argument': 'error',
      '@typescript-eslint/use-unknown-in-catch-callback-variable': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
      '@typescript-eslint/ban-ts-comment': 'error',
      'no-restricted-properties': ['error', { object: 'JSON', property: 'parse', message: 'any が入るので、utils/storage.ts の readJson を使う' }],
    },
  },
  { files: ['src/utils/storage.ts'], rules: { 'no-restricted-properties': 'off' } }
)
