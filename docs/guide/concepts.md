# Core Concepts

## The Layer Model

Harness Engineering organises code into a strict vertical layer hierarchy. Each layer may only import from layers **below** it — never from layers above or at the same level (unless explicitly permitted).

```
┌─────────────────────────────────┐  ← Layer 5: UI (components, pages)
├─────────────────────────────────┤  ← Layer 4: Runtime (API routes, Express handlers)
├─────────────────────────────────┤  ← Layer 3: Service (business logic)
├─────────────────────────────────┤  ← Layer 2: Repository (data access)
├─────────────────────────────────┤  ← Layer 1: Config (env, DB client)
└─────────────────────────────────┘  ← Layer 0: Types (pure TypeScript interfaces)
```

### Why this matters for AI agents

Without enforced layers, agents will freely import a Prisma model directly in a UI component, or call `process.env` from a service function. Over many sessions, the architecture collapses. The layer model gives agents a clear rule: **"you are in layer X, you may only import from layers below X."**

## The Manifest File

Every harnessed project contains `.harness/manifest.json`:

```json
{
  "harness": "1.0",
  "role": "fullstack",
  "techStack": {
    "framework": "nextjs",
    "language": "typescript",
    "packageManager": "pnpm"
  },
  "layers": {
    "types":      "src/types",
    "config":     "src/config",
    "repository": "src/repository",
    "service":    "src/service",
    "runtime":    "src/app/api",
    "ui":         ["src/components", "src/app/(routes)"]
  },
  "pillars": {
    "contextEngineering":       true,
    "architecturalConstraints": true,
    "entropyManagement":        true
  },
  "agent": "both",
  "ci": "github-actions"
}
```

This file is the **single source of truth** for tooling. The ESLint plugin, structural tests, and entropy scripts all read it to understand your project's topology.

## Agent Context Files

### CLAUDE.md

Read automatically by Claude Code before every task. Contains:

- **System Context**: project role, tech stack, peer repos (for multi-repo)
- **Architecture**: layer diagram, what each directory contains
- **Cross-Repo Rules**: what APIs are shared, contract locations
- **Conventions**: naming, testing, import style
- **Common Tasks**: how to add a feature end-to-end

### AGENTS.md

Read automatically by OpenAI Codex. Mirrors CLAUDE.md but with Codex-specific formatting:

- Repo overview, tech stack, workspace layout
- Critical rules (e.g., "all imports must use `.js` extension")
- Pre-task and post-task checklists
- Allowed commands

## ESLint Rules

### `harness/no-layer-violation`

Forbids importing from a higher layer into a lower one.

```ts
// src/repository/user.ts — Layer 2
import { callApi } from '../service/api-client'; // ❌ ERROR: service is Layer 3
```

### `harness/no-raw-env`

Forbids `process.env` access outside the `config` layer.

```ts
// src/service/user.service.ts — Layer 3
const url = process.env.DATABASE_URL; // ❌ ERROR: use src/config/env.ts instead
```

### `harness/no-cross-layer-type-leak`

Warns when a type-only import crosses layer boundaries (may expose internal types to external consumers).

## Structural Tests

`@harness/structural-tests` provides ArchUnit-style tests you run with Vitest:

```ts
import { defineArchTest, runArchTests } from '@harness/structural-tests';

defineArchTest('no-fetch-in-components', {
  rule: 'fetch() must only be called in the service layer',
  type: 'no-raw-api-call',
  layers: { service: 'src/services', ui: 'src/components' },
});

describe('architecture', () => {
  it('passes all rules', () => runArchTests());
});
```
