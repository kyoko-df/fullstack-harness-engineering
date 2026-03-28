# Architectural Constraints

Architectural Constraints are the second pillar of Harness Engineering. While Context Engineering tells agents *what the rules are*, Architectural Constraints *enforce* them automatically — at lint time and in CI.

## ESLint Plugin

`eslint-plugin-harness` ships three rules. Add it to your project:

```bash
pnpm add -D eslint-plugin-harness
```

```js
// eslint.config.mjs
import harness from 'eslint-plugin-harness';

export default [
  ...harness.configs.recommended,
  {
    rules: {
      'harness/no-layer-violation': ['error', {
        layers: {
          types:      'src/types',
          config:     'src/config',
          repository: 'src/repository',
          service:    'src/service',
          runtime:    'src/app/api',
          ui:         'src/components',
        },
      }],
    },
  },
];
```

### Rule: `no-layer-violation`

Prevents any file in layer N from importing from layer N+1 or higher.

```ts
// src/repository/user.ts (Layer 2)
import { sendEmail } from '../service/email'; // ❌ ESLint error
import { UserInput } from '../types';          // ✅ OK — Layer 0 is below Layer 2
```

### Rule: `no-raw-env`

Prevents `process.env` access outside the `config` layer.

```ts
// src/service/user.service.ts (Layer 3)
const key = process.env.SECRET_KEY; // ❌ ESLint error
import { env } from '../config/env'; // ✅ use the config layer
const key = env.SECRET_KEY;
```

### Rule: `no-cross-layer-type-leak`

Warns when a type-only import crosses a layer boundary in a way that could couple consumers to internal implementation types.

```ts
// src/app/api/users/route.ts (Runtime)
import type { PrismaClient } from '@prisma/client'; // ⚠️ Warning — leaks infra type
```

## Structural Tests

`@harness/structural-tests` lets you write ArchUnit-style tests that run in your Vitest suite:

```bash
pnpm add -D @harness/structural-tests
```

```ts
// src/tests/arch/layer-violations.test.ts
import { defineArchTest, runArchTests } from '@harness/structural-tests';
import { describe, it } from 'vitest';

defineArchTest('service-layer', {
  rule: 'Service must not call fetch() directly',
  type: 'no-raw-api-call',
  layers: {
    service: 'src/service',
    ui: ['src/components', 'src/pages'],
  },
});

defineArchTest('barrel-exports', {
  rule: 'All layer directories must expose an index.ts barrel',
  type: 'barrel-export',
  dirs: ['src/types', 'src/service', 'src/repository'],
});

describe('architecture', () => {
  it('passes all structural rules', () => runArchTests());
});
```

## CI Enforcement

The generated GitHub Actions workflow runs both checks on every PR:

```yaml
- name: Lint (architectural constraints)
  run: pnpm lint

- name: Structural tests
  run: pnpm test --reporter=verbose
```

A failing layer import will block merge. This means agents can never silently introduce an architectural violation — it will always surface in CI before code reaches `main`.
