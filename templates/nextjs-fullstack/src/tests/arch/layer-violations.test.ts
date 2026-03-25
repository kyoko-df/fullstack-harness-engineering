/**
 * Architectural constraint tests — run with `pnpm test:arch`
 * Uses @harness/structural-tests to enforce layer boundaries.
 */
import { describe, it } from 'vitest';
import { clearArchTests, defineArchTest, runArchTests } from '@harness/structural-tests';

clearArchTests();

defineArchTest('no-layer-violations', {
  rule: 'Lower layers must not import from higher layers',
  type: 'layer-dependency',
  layers: {
    types:      'src/types',
    config:     'src/config',
    repository: 'src/repository',
    service:    'src/service',
    ui:         ['src/components', 'src/app'],
    hooks:      'src/hooks',
  },
  rootDir: new URL('../../../', import.meta.url).pathname,
  exclude: [
    '**/node_modules/**',
    '**/dist/**',
    '**/.next/**',
    '**/tests/**',
  ],
});

defineArchTest('barrel-exports', {
  rule: 'Every module directory must expose an index.ts barrel export',
  type: 'barrel-export',
  rootDir: new URL('../../../', import.meta.url).pathname,
  exclude: [
    '**/node_modules/**',
    '**/dist/**',
    '**/.next/**',
    '**/tests/**',
    '**/app/**',
  ],
});

describe('Architecture', () => {
  it('passes all structural rules', () => runArchTests({ throwOnFail: true }));
});
