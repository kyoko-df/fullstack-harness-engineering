import harnessPlugin from 'eslint-plugin-harness';
import { FlatCompat } from '@eslint/eslintrc';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const compat = new FlatCompat({ baseDirectory: __dirname });

/** @type {import('eslint').Linter.Config[]} */
const config = [
  ...compat.extends('next/core-web-vitals'),
  {
    plugins: { harness: harnessPlugin },
    rules: {
      'harness/no-layer-violation': ['error', {
        layers: {
          types:      'src/types',
          config:     'src/config',
          repository: 'src/repository',
          service:    'src/service',
          ui:         ['src/components', 'src/app'],
          hooks:      'src/hooks',
        },
      }],
      'harness/no-raw-env': ['error', {
        allowedPaths: ['src/config'],
      }],
      'harness/no-cross-layer-type-leak': ['warn', {
        layers: {
          types:      'src/types',
          config:     'src/config',
          repository: 'src/repository',
          service:    'src/service',
          ui:         ['src/components', 'src/app'],
          hooks:      'src/hooks',
        },
      }],
    },
  },
];

export default config;
