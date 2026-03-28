# React + Node.js Template

## Overview

A pnpm monorepo with a React/Vite frontend, Express backend, and shared types package. Clean frontend/backend separation in a single repository with all three Harness Engineering pillars configured.

## Quick Start

```bash
npx create-harness@latest my-app
# Select: React + Node.js

cd my-app
pnpm install
pnpm dev        # starts both frontend (port 3000) and backend (port 3001)
```

## Directory Structure

```
my-app/
├── packages/
│   ├── shared/
│   │   └── src/
│   │       └── index.ts        # Layer 0 — shared types (User, Post, Result<T>, ApiError)
│   ├── backend/
│   │   └── src/
│   │       ├── types/
│   │       │   └── index.ts    # Re-exports from @app/shared
│   │       ├── config/
│   │       │   └── env.ts      # Layer 1 — Zod-validated env
│   │       ├── repository/
│   │       │   ├── user.repository.ts  # Layer 2 — in-memory CRUD
│   │       │   └── index.ts
│   │       ├── service/
│   │       │   ├── user.service.ts     # Layer 3 — business logic
│   │       │   └── index.ts
│   │       ├── routes/
│   │       │   └── users.ts    # Runtime — Express Router handlers
│   │       └── index.ts        # Express app entry point
│   └── frontend/
│       └── src/
│           ├── services/
│           │   └── api.ts      # ONLY place fetch() is called
│           ├── App.tsx
│           └── main.tsx
├── .harness/
│   └── manifest.json
├── CLAUDE.md
├── AGENTS.md
├── pnpm-workspace.yaml
└── turbo.json
```

## Layer Rules

### Backend

| From ↓ / To → | types | config | repository | service | routes |
|--------------|-------|--------|------------|---------|--------|
| **config** | ✅ | — | ❌ | ❌ | ❌ |
| **repository** | ✅ | ✅ | — | ❌ | ❌ |
| **service** | ✅ | ✅ | ✅ | — | ❌ |
| **routes** | ✅ | ✅ | ✅ | ✅ | — |

### Frontend

- Components may import from `src/services/` (service layer)
- Components must **never** call `fetch()` directly
- All API calls go through `src/services/api.ts`

## Shared Types Pattern

`packages/shared` is the single source of truth for types used by both packages:

```ts
// packages/shared/src/index.ts
export interface User { id: string; email: string; name: string | null; }
export interface Result<T> {
  ok: true; data: T;
} | {
  ok: false; error: ApiError;
}
```

Backend services return `Result<T>`, Express routes unwrap them:

```ts
// routes/users.ts
const result = getUserById(req.params.id);
if (!result.ok) return res.status(result.error.statusCode).json(result.error);
res.json(result.data);
```

## Replacing the In-Memory Store

The repository layer ships with an in-memory store for zero-dependency demos. Replace it with Prisma:

1. `cd packages/backend && pnpm add @prisma/client`
2. `pnpm add -D prisma`
3. `npx prisma init`
4. Rewrite `src/repository/user.repository.ts` using `prismaClient`

No other layer needs to change — the service and routes are decoupled from the data access implementation.

## Available Scripts

```bash
# Root (runs both packages via Turborepo)
pnpm dev              # frontend + backend in parallel
pnpm build            # build all packages
pnpm test             # run all tests
pnpm lint             # lint all packages

# Backend only
pnpm -F backend dev
pnpm -F backend test

# Frontend only
pnpm -F frontend dev
pnpm -F frontend build
```

## Environment Variables

| Variable | Package | Required | Description |
|----------|---------|----------|-------------|
| `PORT` | backend | — | Server port (default: 3001) |
| `DATABASE_URL` | backend | if using DB | DB connection string |
| `VITE_API_URL` | frontend | — | Backend URL (default: http://localhost:3001) |
