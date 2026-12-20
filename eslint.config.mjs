import comments from '@eslint-community/eslint-plugin-eslint-comments/configs'
import pluginQuery from '@tanstack/eslint-plugin-query'
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals'
import nextTypescript from 'eslint-config-next/typescript'
import prettier from 'eslint-config-prettier'
import perfectionist from 'eslint-plugin-perfectionist'

// Ordem dos imports, em blocos separados por linha em branco: externos, design system, alias `@/`
// e relativos, com `./styles` sempre por último. Corrige sozinho com `pnpm lint:fix`.
const importGroups = [
  ['builtin', 'external'],
  'design-system',
  'internal',
  ['parent', 'sibling', 'index'],
  { newlinesBetween: 0 },
  'styles',
  'unknown',
]

const importCustomGroups = [
  { groupName: 'design-system', elementNamePattern: '^@design-system' },
  { groupName: 'styles', elementNamePattern: '^\\./styles$' },
]

// Só `services/` fala com o Supabase (doc/tecnico/arquitetura.md).
const semSupabase = {
  group: ['@supabase/*', '@/@supabase/*'],
  message: 'Só services/ fala com o Supabase: importe de @/services/<dominio>.',
}

const eslintConfig = [
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'src/styled-system/**',
      'coverage/**',
      'modules/**',
      // Gerado por `pnpm db:types`.
      'src/@supabase/database.types.ts',
    ],
  },
  ...nextCoreWebVitals,
  ...nextTypescript,
  prettier,
  ...pluginQuery.configs['flat/recommended'],
  // Comentário de desligar regra sempre com o motivo, e nunca desligando tudo.
  comments.recommended,
  {
    rules: {
      '@eslint-community/eslint-comments/require-description': ['error', { ignore: [] }],
      '@eslint-community/eslint-comments/no-unlimited-disable': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        {
          'ts-expect-error': 'allow-with-description',
          'ts-ignore': true,
          'ts-nocheck': true,
          minimumDescriptionLength: 10,
        },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/explicit-module-boundary-types': 'error',
      // Prefixo `_` marca o que é ignorado de propósito.
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}', 'tests/**/*.ts'],
    plugins: { perfectionist },
    rules: {
      'perfectionist/sort-imports': [
        'error',
        {
          type: 'alphabetical',
          newlinesBetween: 1,
          groups: importGroups,
          customGroups: importCustomGroups,
        },
      ],
      'perfectionist/sort-named-imports': ['error', { type: 'alphabetical' }],
    },
  },
  // O tipo de queryOptions() carrega a chave por inferência: anotar o retorno o perde.
  {
    files: ['src/**/*.queries.ts'],
    rules: { '@typescript-eslint/explicit-module-boundary-types': 'off' },
  },
  // Tela fala só com a superfície pública de services/.
  {
    files: ['src/features/**/*.{ts,tsx}', 'src/components/**/*.{ts,tsx}', 'src/app/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/services/*/*'],
              message: 'Importe de @/services/<dominio>, não de um arquivo interno.',
            },
            semSupabase,
          ],
        },
      ],
    },
  },
  // Teste de tela monta o estado pela fonte em memória do domínio; o Supabase segue proibido.
  {
    files: ['src/features/**/*.test.{ts,tsx}', 'src/components/**/*.test.{ts,tsx}'],
    rules: { 'no-restricted-imports': ['error', { patterns: [semSupabase] }] },
  },
  // Arquivo interno de um domínio não importa o próprio index.ts (risco de ciclo).
  {
    files: ['src/services/*/*.ts'],
    ignores: ['src/services/*/index.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: '.', message: 'Importe do arquivo irmão, não do index.ts do domínio.' },
            { name: './index', message: 'Importe do arquivo irmão, não do index.ts do domínio.' },
          ],
        },
      ],
    },
  },
  // Design system é UI pura: sem dado e sem rota.
  {
    files: ['src/@design-system/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/services/*', '@/features/*', '@/components/*', 'next/navigation'],
              message: '@design-system é UI pura: sem dado e sem rota.',
            },
            semSupabase,
          ],
        },
      ],
    },
  },
]

export default eslintConfig
