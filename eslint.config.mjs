import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTypeScript from 'eslint-config-next/typescript'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import { defineConfig, globalIgnores } from 'eslint/config'

const eslintConfig = defineConfig([
  globalIgnores([
    '.next/',
    'coverage/',
    'playwright-report/',
    'test-results/',
    'reference/',
    'src/payload-types.ts',
    'src/payload-generated-schema.ts',
    'src/app/(payload)/',
    'src/migrations/',
  ]),
  ...nextVitals,
  ...nextTypeScript,
  // The full recommended accessibility set; next/core-web-vitals only turns on a few of these rules.
  { files: ['**/*.{jsx,tsx}'], rules: jsxA11y.flatConfigs.recommended.rules },
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-ignore': 'allow-with-description', minimumDescriptionLength: 10 },
      ],
      '@typescript-eslint/no-empty-object-type': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          vars: 'all',
          args: 'after-used',
          ignoreRestSiblings: false,
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          destructuredArrayIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^(_|ignore)',
        },
      ],
      // CLAUDE.md code style: named exports only.
      'import/no-default-export': 'error',
    },
  },
  {
    // Next.js route files, Payload's config, tool configs and Playwright's global setup require
    // default exports.
    files: [
      'src/app/**/{page,layout,not-found,error,global-error,loading,template,default,route,sitemap,robots,manifest,opengraph-image,icon}.{ts,tsx}',
      'src/payload/payload.config.ts',
      '*.config.{ts,mts,js,mjs,cjs}',
      'tests/e2e/warm-up.ts',
    ],
    rules: { 'import/no-default-export': 'off' },
  },
  {
    // CLAUDE.md content rule 1: no literal user-facing text in blocks, design primitives or motion.
    // Tests are exempt: they render components with fixture text, which isn't user-facing copy.
    files: ['src/blocks/**/*.tsx', 'src/design/**/*.tsx', 'src/motion/**/*.tsx'],
    ignores: ['**/*.test.tsx'],
    rules: { 'react/jsx-no-literals': ['error', { noStrings: true, ignoreProps: true }] },
  },
])

export default eslintConfig
