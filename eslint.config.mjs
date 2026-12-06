/*
 * ESLint flat config: Next.js core web vitals and TypeScript rules.
 *
 * Plain <img> is allowed because a static export has no image optimiser, and
 * the covers come straight from the Steam CDN. The <head> rule targets the
 * Pages Router; an App Router root layout writes its own <head>.
 */

import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

const eslintConfig = [
  { ignores: ['out/**', '.next/**', 'node_modules/**', 'next-env.d.ts', 'public/support/**'] },
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    rules: {
      '@next/next/no-img-element': 'off',
      '@next/next/no-head-element': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
];

export default eslintConfig;
