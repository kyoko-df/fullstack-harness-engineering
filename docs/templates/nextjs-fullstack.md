# Next.js Fullstack Template

## Overview

A production-ready Next.js 15 App Router project with a strict layered architecture, Prisma ORM, and all three Harness Engineering pillars pre-configured.

## Quick Start

```bash
npx create-harness@latest my-app
# Select: Next.js Fullstack

cd my-app
pnpm install
cp .env.example .env        # fill in DATABASE_URL
pnpm db:generate            # generate Prisma client
pnpm db:push                # push schema to database
pnpm dev                    # http://localhost:3000
```

## Directory Structure

```
my-app/
├── prisma/
│   └── schema.prisma          # User + Post models
├── src/
│   ├── types/
│   │   └── index.ts           # Layer 0 — shared TS interfaces
│   ├── config/
│   │   ├── env.ts             # Layer 1 — Zod-validated env (ONLY process.env access)
│   │   └── db.ts              # Layer 1 — Prisma client singleton
│   ├── repository/
│   │   ├── user.repository.ts # Layer 2 — Prisma CRUD for User
│   │   ├── post.repository.ts # Layer 2 — Prisma CRUD for Post
│   │   └── index.ts           # Barrel export
│   ├── service/
│   │   ├── user.service.ts    # Layer 3 — User business logic
│   │   ├── post.service.ts    # Layer 3 — Post business logic
│   │   └── index.ts           # Barrel export
│   ├── app/
│   │   ├── api/
│   │   │   ├── users/
│   │   │   │   ├── route.ts        # GET /api/users, POST /api/users
│   │   │   │   └── [id]/route.ts   # GET/PATCH/DELETE /api/users/:id
│   │   │   └── posts/
│   │   │       └── route.ts        # GET /api/posts, POST /api/posts
│   │   ├── layout.tsx
│   │   └── page.tsx
│   └── tests/
│       └── arch/
│           └── layer-violations.test.ts  # Structural tests
├── scripts/
│   └── entropy/
│       ├── doc-consistency.ts
│       ├── dead-code-scanner.ts
│       ├── naming-convention.ts
│       └── run-all.ts
├── docs/
│   └── MAP.md                 # Living codebase map
├── .harness/
│   └── manifest.json          # Harness configuration
├── CLAUDE.md
├── AGENTS.md
├── eslint.config.mjs          # harness/no-layer-violation etc.
└── tsconfig.json
```

## Layer Rules

| From ↓ / To → | types | config | repository | service | runtime | ui |
|--------------|-------|--------|------------|---------|---------|-----|
| **types** | — | ❌ | ❌ | ❌ | ❌ | ❌ |
| **config** | ✅ | — | ❌ | ❌ | ❌ | ❌ |
| **repository** | ✅ | ✅ | — | ❌ | ❌ | ❌ |
| **service** | ✅ | ✅ | ✅ | — | ❌ | ❌ |
| **runtime** | ✅ | ✅ | ✅ | ✅ | — | ❌ |
| **ui** | ✅ | ❌ | ❌ | ✅ | ❌ | — |

✅ = allowed · ❌ = ESLint error

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `NODE_ENV` | — | `development` / `production` / `test` |

All env vars are validated at startup via Zod in `src/config/env.ts`. Adding a new env var requires updating that file.

## Available Scripts

```bash
pnpm dev              # Next.js dev server
pnpm build            # Production build
pnpm start            # Production server
pnpm lint             # ESLint with harness rules
pnpm test             # Vitest (unit + structural)
pnpm db:generate      # prisma generate
pnpm db:push          # prisma db push
pnpm db:migrate       # prisma migrate dev
pnpm db:studio        # prisma studio
pnpm entropy:check    # Run all entropy scripts
```

## Extending the Template

### Adding a new resource (e.g., `Comment`)

1. Add the Prisma model to `prisma/schema.prisma`
2. Run `pnpm db:generate`
3. Create `src/repository/comment.repository.ts` (Layer 2)
4. Export from `src/repository/index.ts`
5. Create `src/service/comment.service.ts` (Layer 3)
6. Export from `src/service/index.ts`
7. Create `src/app/api/comments/route.ts`
8. Update `docs/MAP.md`
