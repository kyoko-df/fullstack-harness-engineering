# Codebase Map — Fullstack Harness Engineering

> **For AI Agents**: Read this file before starting any task.
> **Keep this file up-to-date**: Update it whenever you add, remove, or move files or directories.

## Project Overview

| Property | Value |
|----------|-------|
| Role | Monorepo — CLI Tool + Supporting Packages |
| Tech Stack | TypeScript (ESM, NodeNext) + pnpm workspaces + Turborepo |
| Last Updated | 2026-03-22 |

## Workspace Layout

```
fullstack-harness-engineering/
├── packages/
│   ├── core/               # @harness/core — schema, detection, template engine
│   ├── cli/                # create-harness — interactive CLI tool
│   ├── linters/            # eslint-plugin-harness — custom ESLint rules (Phase 2)
│   └── structural-tests/  # @harness/structural-tests — ArchUnit-style tests (Phase 2)
├── templates/              # Full project templates scaffolded by CLI (Phase 2+)
│   ├── nextjs-fullstack/
│   ├── react-springboot/
│   └── react-node/
├── docs/                   # VitePress documentation site (Phase 4)
│   └── MAP.md              # (this file)
├── shared/                 # Reference CI configs, hooks (populated in Phase 3)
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
    ├── index.ts              # CLI entry (shebang, Commander.js setup)
    ├── commands/
    │   ├── inject.ts         # --inject flow: detect → prompt → generate → write manifest
    │   └── create.ts         # create flow: stub (Phase 2)
    ├── prompts/
    │   └── index.ts          # @inquirer/prompts wrappers (typed prompt functions)
    └── generators/
        └── context.ts        # Builds template context + calls generateContextFiles()
```

**Package boundary**: May import from `@harness/core`. Must NOT import from `packages/linters` or `packages/structural-tests`.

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
