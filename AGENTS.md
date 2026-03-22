# Project: Fullstack Harness Engineering

## Repository Overview

Monorepo for the `create-harness` CLI tool and supporting packages. Helps teams bootstrap
Harness Engineering (Context Engineering + Architectural Constraints + Entropy Management)
for fullstack projects across multiple tech stacks.

## Tech Stack

- **Language**: TypeScript 5.x (strict, ESM, NodeNext module resolution)
- **Runtime**: Node.js >= 18
- **Package manager**: pnpm 9.x with workspaces
- **Build orchestration**: Turborepo
- **Testing**: Vitest

## Workspace Layout

```
packages/core/          # @harness/core — schema, detection, template engine
packages/cli/           # create-harness — interactive CLI tool
packages/linters/       # eslint-plugin-harness — custom ESLint rules (Phase 2)
packages/structural-tests/ # @harness/structural-tests — ArchUnit-style tests (Phase 2)
templates/              # Full project templates scaffolded by CLI (Phase 2+)
docs/                   # VitePress documentation site (Phase 4)
shared/                 # Reference copies of templates and CI configs
```

## Critical Rules

1. All `.js` extensions required in import paths (ESM NodeNext requirement)
2. `packages/core` must never import from `packages/cli`
3. All Handlebars templates live in `packages/core/templates/` as `.hbs` files
4. Named exports only — no default exports anywhere

## Pre-Task Checklist

- [ ] Read `docs/MAP.md`
- [ ] Run `pnpm typecheck`
- [ ] Identify which package(s) you're touching

## Post-Task Checklist

- [ ] Updated `docs/MAP.md` if files were added/removed/moved
- [ ] `pnpm build` compiles cleanly
- [ ] `pnpm typecheck` passes
- [ ] `pnpm test` passes
- [ ] New public exports added to `src/index.ts`

## Allowed Commands

```bash
pnpm install          # Install dependencies
pnpm build            # Build all packages
pnpm typecheck        # Type check all packages
pnpm test             # Run all tests
pnpm lint             # Lint all packages
pnpm -F @harness/core build    # Build a specific package
pnpm -F create-harness start   # Run CLI locally
```
