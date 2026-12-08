import { FlatCompat } from '@eslint/eslintrc'
import typescriptPlugin from '@typescript-eslint/eslint-plugin'
import typescriptParser from '@typescript-eslint/parser'
import importPlugin from 'eslint-plugin-import'
import prettierPlugin from 'eslint-plugin-prettier'
import { dirname } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const compat = new FlatCompat({ baseDirectory: __dirname })

/** @type {import('eslint').Linter.FlatConfig[]} */
const config = [
  // Base Next.js config
  ...compat.extends('next/core-web-vitals', 'next/typescript'),

  // Global ignores
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'out/**',
      'dist/**',
      'coverage/**',
      '*.config.mjs',
      '*.config.js',
    ],
  },

  // Main rules for all TS/TSX files
  {
    files: ['**/*.ts', '**/*.tsx'],
    plugins: {
      '@typescript-eslint': typescriptPlugin,
      import: importPlugin,
      prettier: prettierPlugin,
    },
    languageOptions: {
      parser: typescriptParser,
      parserOptions: {
        project: './tsconfig.json',
        tsconfigRootDir: __dirname,
      },
    },
    rules: {
      // ─── File & function size ───────────────────────────────────────────
      'max-lines': ['error', { max: 350, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': [
        'error',
        { max: 40, skipBlankLines: true, skipComments: true, IIFEs: true },
      ],
      'max-params': ['error', 3],
      complexity: ['error', 10],
      'max-depth': ['error', 3],

      // ─── TypeScript strict ──────────────────────────────────────────────
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/explicit-function-return-type': [
        'error',
        { allowExpressions: true, allowTypedFunctionExpressions: true },
      ],
      '@typescript-eslint/no-non-null-assertion': 'warn',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
      '@typescript-eslint/no-misused-promises': 'error',

      // ─── Imports ────────────────────────────────────────────────────────
      // Import order is handled by @trivago/prettier-plugin-sort-imports (.prettierrc);
      // running import/order as well makes the two fixers fight and corrupt files.
      'import/order': 'off',
      'import/no-default-export': 'error',
      'import/no-duplicates': 'error',

      // ─── General quality ────────────────────────────────────────────────
      'no-console': 'error',
      'no-debugger': 'error',
      'no-alert': 'error',
      'prefer-const': 'error',
      'no-var': 'error',
      eqeqeq: ['error', 'always'],
      'no-nested-ternary': 'error',

      // ─── Prettier ───────────────────────────────────────────────────────
      'prettier/prettier': 'error',
    },
  },

  // Allow default exports in Next.js App Router files
  {
    files: ['app/**/*.tsx', 'app/**/*.ts', 'middleware.ts'],
    rules: {
      'import/no-default-export': 'off',
    },
  },

  // Icons follow the established default-export pattern (see CLAUDE.md), re-exported by name from icons/index.ts
  {
    files: ['icons/**/*.tsx'],
    rules: {
      'import/no-default-export': 'off',
    },
  },

  // App Router loads fonts in app/layout.tsx; this rule only applies to the Pages Router's _document
  {
    files: ['app/**/*.tsx'],
    rules: {
      '@next/next/no-page-custom-font': 'off',
    },
  },

  // Relax function length for test files
  {
    files: ['**/*.test.ts', '**/*.test.tsx', '**/*.spec.ts', '**/*.spec.tsx'],
    rules: {
      'max-lines': ['error', { max: 400, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': 'off',
      '@typescript-eslint/explicit-function-return-type': 'off',
    },
  },
]

export default config
