# Codebase Map — Next.js Fullstack Template

> **For AI Agents**: Read this file before starting any task.
> **Keep this file up-to-date**: Update whenever you add, remove, or move files/directories.

## Project Overview

| Property | Value |
|----------|-------|
| Role | Fullstack Application |
| Tech Stack | Next.js 14 (App Router) + TypeScript + Prisma + PostgreSQL |
| Package Manager | pnpm |
| Last Updated | 2026-03-25 |

## Layer Architecture

```
┌──────────────────────────────────────────────┐
│            UI Layer (src/app, src/components) │ ← Pages, layouts, React components
├──────────────────────────────────────────────┤
│            Hooks Layer (src/hooks)            │ ← Custom React hooks
├──────────────────────────────────────────────┤
│  Runtime Layer (src/app/api)                  │ ← Next.js API route handlers
├──────────────────────────────────────────────┤
│  Service Layer (src/service)                  │ ← Business logic, validation
├──────────────────────────────────────────────┤
│  Repository Layer (src/repository)            │ ← Data access (Prisma queries)
├──────────────────────────────────────────────┤
│  Config Layer (src/config)                    │ ← Env vars, DB client singleton
├──────────────────────────────────────────────┤
│  Types Layer (src/types)                      │ ← Pure TypeScript types, zero deps
└──────────────────────────────────────────────┘
```

**Import rule**: Each layer may ONLY import from layers BELOW it. Never import upward.

## Directory Structure

```
src/
├── types/                    # Layer 0: Pure TypeScript types
│   └── index.ts              # User, Post, Result, PaginatedResult, etc.
│
├── config/                   # Layer 1: Configuration
│   ├── env.ts                # process.env access + Zod validation
│   └── db.ts                 # Prisma client singleton
│
├── repository/               # Layer 2: Data access
│   ├── user.repository.ts    # User CRUD via Prisma
│   ├── post.repository.ts    # Post CRUD via Prisma
│   └── index.ts              # Barrel export
│
├── service/                  # Layer 3: Business logic
│   ├── user.service.ts       # User registration, edit, delete with validation
│   ├── post.service.ts       # Post publish, edit, delete with validation
│   └── index.ts              # Barrel export
│
├── components/               # Layer 5 (UI): Reusable React components
│   └── (add components here)
│
├── hooks/                    # Layer 4: Custom React hooks
│   └── (add hooks here)
│
├── app/                      # Next.js App Router (Runtime + UI)
│   ├── layout.tsx            # Root layout
│   ├── page.tsx              # Home page
│   └── api/                  # API Routes (Runtime layer)
│       ├── users/
│       │   ├── route.ts      # GET /api/users, POST /api/users
│       │   └── [id]/
│       │       └── route.ts  # GET/PATCH/DELETE /api/users/:id
│       └── posts/
│           └── route.ts      # GET /api/posts, POST /api/posts
│
└── tests/
    └── arch/
        └── layer-violations.test.ts  # Architectural constraint tests

prisma/
└── schema.prisma             # Database schema (User, Post)

scripts/entropy/              # Entropy management scripts
├── doc-consistency.ts        # Verify MAP.md matches actual structure
├── dead-code-scanner.ts      # Find unused exports
├── naming-convention.ts      # Enforce naming rules
└── run-all.ts                # Run all entropy checks

docs/
└── MAP.md                    # (this file)

.harness/
└── manifest.json             # Harness configuration
```

## Key Conventions

- **Env vars**: Only in `src/config/env.ts` — never `process.env` elsewhere
- **DB access**: Only through `src/repository/` — never `db.xxx` in service/UI
- **Business logic**: In `src/service/` — routes delegate to services, never inline logic
- **Types**: All shared types in `src/types/` — no duplicate type declarations
- **Barrel exports**: Every module dir has `index.ts`
- **Naming**: `*.service.ts`, `*.repository.ts`, PascalCase components, `use*` hooks

## Common Tasks

| Task | Where to start |
|------|----------------|
| Add a new API endpoint | `src/app/api/`, delegate to `src/service/` |
| Add business logic | `src/service/` — call `src/repository/` |
| Add a DB query | `src/repository/` — use `db` from `src/config/db.ts` |
| Add a new DB model | `prisma/schema.prisma`, then `pnpm db:generate` |
| Add a React component | `src/components/`, PascalCase filename |
| Add a React hook | `src/hooks/`, filename starts with `use` |
| Add a new env var | `src/config/env.ts` Zod schema first |
