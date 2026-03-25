# Project: Next.js Fullstack Template

## Architecture

### Dependency Layer Rule

```
Types → Config → Repository → Service → Runtime/UI
```

Each layer may ONLY import from layers to its left. This is enforced by:
- ESLint rule: `harness/no-layer-violation`
- Structural tests: `pnpm test:arch`

### Layer Mapping

| Layer | Directory | Responsibility |
|-------|-----------|----------------|
| types | `src/types` | Pure TypeScript types — zero runtime deps |
| config | `src/config` | Env validation (Zod), Prisma client singleton |
| repository | `src/repository` | Prisma queries — data access only |
| service | `src/service` | Business logic, validation, error handling |
| runtime | `src/app/api` | Next.js API route handlers |
| ui | `src/app`, `src/components` | React components, pages |
| hooks | `src/hooks` | Custom React hooks |

### Critical Rules

- `process.env` is **only** allowed in `src/config/env.ts`
- Database (`db.xxx`) is **only** allowed in `src/repository/`
- API route handlers must **delegate** to the service layer — no inline business logic
- All new DB models go in `prisma/schema.prisma` first, then run `pnpm db:generate`
- Every module directory must have an `index.ts` barrel export

## Before Every Task

1. Read `docs/MAP.md` for the current directory structure and layer responsibilities
2. Identify which layer(s) the task touches
3. Verify the layer rule still holds for your planned changes
4. Run `pnpm typecheck` — must pass before you start

## After Every Task

1. Run `pnpm typecheck` — must pass
2. Run `pnpm test` — must pass
3. Run `pnpm lint` — must pass (zero warnings)
4. Update `docs/MAP.md` if you added/moved/removed any files
5. Run `pnpm entropy:check` if you made structural changes

## Common Commands

```bash
pnpm dev              # Start dev server
pnpm typecheck        # Type check
pnpm lint             # ESLint (includes harness rules)
pnpm test             # Run all tests
pnpm test:arch        # Run architectural constraint tests only
pnpm db:generate      # Regenerate Prisma client after schema change
pnpm db:migrate       # Run DB migrations
pnpm entropy:check    # Run all entropy management checks
```

## Do NOT

- Import `process.env` outside `src/config/env.ts`
- Call `db.*` outside `src/repository/`
- Put business logic in API route handlers
- Skip updating `docs/MAP.md` when adding new files
- Create types inline in service/repository files — put them in `src/types/`
- Add raw `fetch()` or `axios()` calls — use the service layer
