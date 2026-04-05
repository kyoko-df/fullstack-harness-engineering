# Codebase Map — Fullstack Harness Engineering

> **For AI Agents**: Read this file before starting any task.
> **Keep this file up-to-date**: Update it whenever you add, remove, or move files or directories.

## Project Overview

| Property | Value |
|----------|-------|
| Role | Monorepo — CLI Tool + Supporting Packages |
| Tech Stack | TypeScript (ESM, NodeNext) + pnpm workspaces + Turborepo |
| Last Updated | 2026-04-05 |

## Workspace Layout

```
fullstack-harness-engineering/
├── packages/
│   ├── core/               # @harness/core — schema, detection, template engine
│   ├── cli/                # create-harness — interactive CLI tool
│   ├── linters/            # eslint-plugin-harness — custom ESLint rules
│   └── structural-tests/   # @harness/structural-tests — ArchUnit-style tests
├── templates/              # Full project templates scaffolded by CLI
│   ├── nextjs-fullstack/   # ✅ Next.js App Router + Prisma + layered architecture
│   └── react-node/         # ✅ React/Vite + Express monorepo (pnpm workspaces)
├── docs/                   # ✅ VitePress documentation site
│   ├── .vitepress/
│   │   └── config.ts       # Site config (EN + zh-CN locales, sidebar, nav)
│   ├── guide/              # EN — What is Harness, Getting Started, Concepts, Pillars, Multi-Repo
│   ├── reference/          # EN — CLI commands reference
│   ├── templates/          # EN — Template guides (nextjs-fullstack, react-node)
│   ├── zh-CN/              # 中文 — 完整镜像英文结构
│   ├── index.md            # EN landing page (hero + features)
│   ├── tsconfig.json       # Docs TypeScript config
│   └── MAP.md              # (this file)
├── shared/                 # Reference CI configs, git hooks
├── CLAUDE.md               # Agent instructions for this project
├── AGENTS.md               # Codex instructions for this project
├── package.json            # Root workspace package.json
├── pnpm-workspace.yaml     # pnpm workspace definition
├── turbo.json              # Turborepo pipeline configuration
└── tsconfig.base.json      # Shared TypeScript configuration
```

## Package: `@harness/core` (`packages/core/`)

The pure library. Contains no CLI-specific code or side effects.

```
packages/core/
├── src/
│   ├── schema.ts           # All TypeScript types — the single source of truth
│   ├── detector.ts         # Auto-detects framework, language, directory structure
│   ├── layer-mapper.ts     # Maps existing dirs to harness layers; layer descriptions
│   ├── template-engine.ts  # Handlebars rendering (reads from templates/)
│   ├── manifest.ts         # Read/write .harness/manifest.json
│   └── index.ts            # Public barrel export
└── templates/              # Handlebars .hbs files (bundled with the npm package)
    ├── agent-configs/
    │   ├── claude.md.hbs   # CLAUDE.md template
    │   └── agents.md.hbs   # AGENTS.md template
    └── docs/
        ├── MAP.md.hbs      # docs/MAP.md template
        └── architecture/
            └── overview.md.hbs
```

**Package boundary**: Must NEVER import from `packages/cli`.

## Package: `create-harness` (`packages/cli/`)

The CLI entry point. The only package that writes to disk during interactive sessions.

```
packages/cli/
└── src/
    ├── index.ts              # CLI entry (shebang, Commander.js setup, --only flag)
    ├── commands/
    │   ├── inject.ts         # --inject flow: detect → prompt → generate → write manifest (supports --only)
    │   └── create.ts         # create flow: select template → copySync → print next steps
    ├── prompts/
    │   └── index.ts          # @inquirer/prompts wrappers (typed prompt functions)
    └── generators/
        └── context.ts        # Builds template context + calls generateContextFiles()
```

**Package boundary**: May import from `@harness/core` and `fs-extra`. Must NOT import from `packages/linters` or `packages/structural-tests`.

## Package: `eslint-plugin-harness` (`packages/linters/`)

Custom ESLint rules that enforce Harness architectural constraints at lint time.

```
packages/linters/
└── src/
    ├── index.ts                           # Plugin export + recommended flat config preset
    ├── utils/
    │   └── layer-order.ts                 # layerRank(), resolveFileLayer() utilities
    └── rules/
        ├── no-layer-violation.ts          # Forbids lower layers importing from higher layers
        ├── no-layer-violation.test.ts
        ├── no-raw-env.ts                  # Forbids process.env outside config layer
        ├── no-raw-env.test.ts
        ├── no-cross-layer-type-leak.ts    # Warns when type-only imports cross layer boundaries
        └── no-cross-layer-type-leak.test.ts
```

**Package boundary**: ESLint peer deps only. Must NOT import from `@harness/core` or `packages/cli`.

## Package: `@harness/structural-tests` (`packages/structural-tests/`)

ArchUnit-style runtime architectural tests, designed to be used inside Vitest test files.

```
packages/structural-tests/
└── src/
    ├── types.ts              # ArchTestConfig, ArchTestResult, ArchViolation, ArchTestType
    ├── runner.ts             # defineArchTest(), runArchTests(), clearArchTests()
    ├── runner.test.ts
    ├── layer-dependency.ts   # Scans files for layer ordering violations
    ├── import-restriction.ts # Detects raw API calls outside the service layer
    ├── barrel-export.ts      # Checks that all module dirs expose an index.ts barrel
    ├── contract-sync.ts      # Validates generated API client exists and is in sync with contract
    └── no-circular.ts        # DFS-based circular import dependency detection
```

**Usage in a target project:**

```ts
// arch.test.ts
import { defineArchTest, runArchTests } from '@harness/structural-tests';
import { describe, it } from 'vitest';

defineArchTest('no-layer-violations', {
  rule: 'Service layer must not import from UI layer',
  type: 'layer-dependency',
  layers: { types: 'src/types', service: 'src/services', ui: ['src/components', 'src/pages'] },
});

describe('architecture', () => {
  it('passes all structural rules', () => runArchTests());
});
```

**Package boundary**: Vitest/glob only. Must NOT import from `packages/cli`.

## Key Conventions

- All imports use `.js` extension (ESM NodeNext requirement)
- Named exports only — no default exports
- Tests co-located as `*.test.ts` next to source files, run with Vitest
- Public APIs exported through barrel `src/index.ts` in each package
- New Handlebars templates go in `packages/core/templates/` — never inline strings in TypeScript

## Cross-Package Dependency Rule

```
Types/Schema → Core Logic → CLI (leaf)
```

`@harness/core` ← `create-harness` (one-way only)

## Templates (`templates/`)

Not pnpm workspace packages — copied verbatim into new projects by `create-harness create`.

### `templates/nextjs-fullstack/`

```
src/
├── types/          # Shared TypeScript types (Layer 0)
├── config/         # env.ts + db.ts — only process.env access (Layer 1)
├── repository/     # Prisma CRUD functions (Layer 2)
├── service/        # Business logic (Layer 3)
└── app/
    ├── api/        # Next.js Route Handlers (Runtime layer)
    ├── layout.tsx
    └── page.tsx
scripts/entropy/    # doc-consistency, dead-code-scanner, naming-convention, run-all
.harness/manifest.json
docs/MAP.md
```

### `templates/react-node/`

```
packages/
├── shared/src/     # Shared types + Result/ApiError definitions (Layer 0)
├── backend/src/
│   ├── types/      # Re-exports from @app/shared
│   ├── config/     # env.ts — Zod-validated env (Layer 1)
│   ├── repository/ # In-memory store, swap for Prisma/Drizzle (Layer 2)
│   ├── service/    # Business logic (Layer 3)
│   └── routes/     # Express Router handlers (Runtime layer)
└── frontend/src/
    ├── services/   # api.ts — the only place fetch() is called
    ├── App.tsx
    └── main.tsx
scripts/entropy/            # Entropy management checks
├── doc-consistency.ts      # Verify docs/MAP.md matches actual dirs
├── dead-code-scanner.ts    # Find exported symbols never imported
├── naming-convention.ts    # Enforce file naming rules per layer
└── run-all.ts              # Run all entropy checks
.harness/manifest.json
```

### `shared/`

Reference copies of CI configs and git hooks, not workspace packages.

```
shared/
├── ci/
│   ├── github-actions/
│   │   └── harness-checks.yml   # GitHub Actions reference workflow
│   └── gitlab-ci/
│       └── harness-checks.yml   # GitLab CI reference config
└── hooks/
    ├── pre-commit               # Runs typecheck + lint before commit
    └── commit-msg               # Enforces conventional commit format
```
