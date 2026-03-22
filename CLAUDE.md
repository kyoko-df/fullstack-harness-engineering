# Project: Fullstack Harness Engineering

## What This Project Is

A monorepo containing the `create-harness` CLI tool, reusable packages, Handlebars templates,
and documentation for bootstrapping Harness Engineering in fullstack projects.

- **Tech Stack**: TypeScript (Node.js ESM) + pnpm workspaces + Turborepo
- **Published Packages**: `@harness/core`, `create-harness` (CLI)

## Architecture

### Dependency Layer Rule (within each package)

```
Types/Schema → Utils → Core Logic → Entry Point (index.ts)
```

Each layer can ONLY import from layers to its left. Never violate this within a package.

### Package Boundaries (CRITICAL — cross-package rules)

| Package | May depend on | Must NOT depend on |
|---------|--------------|-------------------|
| `packages/core` | Node built-ins, handlebars, fs-extra | `packages/cli`, `packages/linters` |
| `packages/cli` | `@harness/core`, inquirer, chalk, commander | `packages/linters`, `packages/structural-tests` |
| `packages/linters` | ESLint peer deps only | `packages/core`, `packages/cli` |
| `packages/structural-tests` | Vitest/Jest, ts-morph | `packages/cli` |

### Template Ownership

All `.hbs` Handlebars templates live in `packages/core/templates/` — they are published
with the `@harness/core` package. Never inline template strings in TypeScript source.

### Single Sources of Truth

| Concern | Location |
|---------|---------|
| Harness config schema | `packages/core/src/schema.ts` |
| Framework detection rules | `packages/core/src/detector.ts` |
| Layer detection rules | `packages/core/src/layer-mapper.ts` |
| Handlebars templates | `packages/core/templates/` |

## Code Conventions

- **Language**: TypeScript strict mode, target ES2022, module NodeNext (ESM)
- **Imports**: Always use `.js` extension (e.g., `import { x } from './schema.js'`)
- **Exports**: Named exports only — no default exports
- **Barrel exports**: Every `src/` directory exposes its public API via `src/index.ts`
- **Tests**: Co-located as `*.test.ts` next to source files, run with Vitest
- **Dependencies**: Document every new dependency addition in the relevant package README

## Before Every Task

1. Read `docs/MAP.md` for current directory structure
2. Identify which package(s) the task touches
3. Verify the package boundary rules above still hold for your changes
4. Run `pnpm typecheck` — must pass before you start

## After Every Task

1. Update `docs/MAP.md` if you added, removed, or moved any files
2. Run `pnpm build` — must compile cleanly
3. Run `pnpm typecheck` — must pass
4. Run `pnpm test` — all tests must pass
5. Export any new public APIs from the package's `src/index.ts`

## Architectural Constraints

- `packages/core` MUST remain a pure library with no CLI-specific side effects
- All Handlebars templates MUST live in `packages/core/templates/` as `.hbs` files
- The `.harness/manifest.json` schema is ONLY defined in `packages/core/src/schema.ts`
- Detection heuristics are ONLY in `packages/core/src/detector.ts` and `layer-mapper.ts`
- `packages/cli` is the ONLY package allowed to write to disk during interactive sessions

## Do NOT

- Import `packages/cli` from `packages/core` (violates package boundary)
- Inline Handlebars template strings in TypeScript — always use `.hbs` files
- Add `process.exit()` calls in `packages/core` — only in `packages/cli`
- Use `require()` / CommonJS — this project is fully ESM
- Skip the `.js` extension in import paths — TypeScript NodeNext requires it
