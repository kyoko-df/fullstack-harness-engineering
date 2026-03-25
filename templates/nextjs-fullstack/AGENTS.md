# Project: Next.js Fullstack Template

## Architecture

Strict 6-layer architecture enforced by ESLint and structural tests:

```
types → config → repository → service → runtime → ui/hooks
```

**Import direction**: Left only. Service imports from repository and types. UI imports from service. Never upward.

## Layer Responsibilities

- **types** (`src/types`): Shared TypeScript interfaces and types. Zero imports.
- **config** (`src/config`): Environment variables via Zod schema. Prisma singleton.
- **repository** (`src/repository`): Prisma database queries. One file per model, named `*.repository.ts`.
- **service** (`src/service`): Business logic. One file per domain, named `*.service.ts`. Returns `Result<T>`.
- **runtime** (`src/app/api`): Next.js App Router API routes. Thin — delegates to service.
- **ui** (`src/components`, `src/app`): React components and pages. PascalCase filenames.
- **hooks** (`src/hooks`): Custom React hooks. Filenames start with `use`.

## Constraints (mechanically enforced)

1. `process.env.*` → only in `src/config/env.ts`
2. `db.*` calls → only in `src/repository/`
3. No business logic in route handlers
4. All module dirs need `index.ts` barrel export
5. Layer order must not be violated (checked by `pnpm test:arch`)

## Pre-Task Checklist

- [ ] Read `docs/MAP.md`
- [ ] Identify the target layer
- [ ] Verify no upward imports will be introduced
- [ ] `pnpm typecheck` passes

## Post-Task Checklist

- [ ] `pnpm typecheck` passes
- [ ] `pnpm test` passes
- [ ] `pnpm lint` passes (zero warnings)
- [ ] `docs/MAP.md` updated if files moved/added/removed
- [ ] `pnpm entropy:check` run if structural changes made
