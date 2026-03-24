import type { ESLint } from 'eslint';
import { noCrossLayerTypeLeak } from './rules/no-cross-layer-type-leak.js';
import { noLayerViolation } from './rules/no-layer-violation.js';
import { noRawEnv } from './rules/no-raw-env.js';

const plugin = {
  meta: {
    name: 'eslint-plugin-harness',
    version: '0.0.1',
  },
  rules: {
    'no-layer-violation': noLayerViolation,
    'no-raw-env': noRawEnv,
    'no-cross-layer-type-leak': noCrossLayerTypeLeak,
  },
  configs: {},
} satisfies ESLint.Plugin;

/** Convenience flat config preset: recommended rules at 'error' severity */
const recommended = {
  plugins: { harness: plugin },
  rules: {
    'harness/no-layer-violation': 'error',
    'harness/no-raw-env': 'error',
    'harness/no-cross-layer-type-leak': 'warn',
  },
} as const;

plugin.configs = { recommended };

export { plugin, recommended };
export { noLayerViolation, noRawEnv, noCrossLayerTypeLeak };
