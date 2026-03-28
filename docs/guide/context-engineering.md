# Context Engineering

Context Engineering is the first pillar of Harness Engineering. It is the discipline of writing structured, machine-readable documentation that AI agents consume **before** they write any code.

## Why Agents Need Context

When an AI agent starts a new session, it has no memory of previous work. Without context files, it:

- Guesses at architecture and creates new patterns that conflict with existing ones
- Imports from wrong layers because it doesn't know the layer map
- Reinvents naming conventions, creating inconsistency
- Misses project-specific constraints (e.g., "all env vars must go through `src/config/env.ts`")

Context files solve this by providing a **pre-flight briefing** at the start of every session.

## The Files

### `CLAUDE.md`

Claude Code reads this automatically when you run it in a project directory. Structure:

```markdown
# Project Name

## Architecture

[Layer diagram with directory-to-layer mapping]

## Conventions

- All imports use `.js` extension (ESM NodeNext)
- Named exports only — no default exports
- Tests co-located as `*.test.ts`

## Common Tasks

### Adding a new API endpoint
1. Add types to `src/types/`
2. Add repository function to `src/repository/`
3. Add business logic to `src/service/`
4. Add route handler to `src/app/api/`

## Off-Limits
- Never access `process.env` outside `src/config/env.ts`
- Never import from a higher layer
```

### `AGENTS.md`

Read by OpenAI Codex. Same information, slightly different structure (checklist-oriented):

```markdown
## Pre-Task Checklist
- [ ] Read docs/MAP.md
- [ ] Run pnpm typecheck
- [ ] Identify which layer(s) you're touching

## Post-Task Checklist
- [ ] pnpm build compiles cleanly
- [ ] pnpm test passes
- [ ] docs/MAP.md updated if files were added
```

### `docs/MAP.md`

The living codebase map. Updated whenever files are added, removed, or moved:

```markdown
# Codebase Map

| File | Layer | Purpose |
|------|-------|---------|
| src/types/index.ts | 0 - Types | Shared TS interfaces |
| src/config/env.ts  | 1 - Config | Zod-validated env |
| src/repository/    | 2 - Repository | Prisma CRUD |
| src/service/       | 3 - Service | Business logic |
| src/app/api/       | 4 - Runtime | Next.js Route Handlers |
```

## Keeping Context Fresh

Context files decay as code changes. Counter this with:

1. **Entropy scripts** — `doc-consistency.ts` detects directories not mentioned in `MAP.md`
2. **PR checklist** — require `docs/MAP.md` update in your PR template
3. **Post-task agent rule** — AGENTS.md includes "update MAP.md if files changed" in its post-task checklist

## generate context command

`create-harness inject` auto-generates all three files from your manifest. Re-run it after major refactors:

```bash
npx create-harness@latest inject --refresh
```
