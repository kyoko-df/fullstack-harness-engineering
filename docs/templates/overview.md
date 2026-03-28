# Templates Overview

`create-harness` ships two production-ready templates. Both implement all three Harness Engineering pillars out of the box.

## Available Templates

### [Next.js Fullstack](/templates/nextjs-fullstack)

**Best for:** Teams building a single fullstack app with API routes in the same repo.

| Property | Value |
|----------|-------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Database | PostgreSQL via Prisma |
| Package manager | pnpm |
| Layers | types → config → repository → service → API routes → UI |

### [React + Node.js](/templates/react-node)

**Best for:** Teams that want a clean frontend/backend split in a single monorepo.

| Property | Value |
|----------|-------|
| Frontend | React 19 + Vite |
| Backend | Node.js + Express |
| Language | TypeScript |
| Package manager | pnpm workspaces |
| Layers | shared types → config → repository → service → routes / services → UI |

---

## Common Features

Both templates include:

- ✅ **Layered architecture** with ESLint rules enforcing boundaries
- ✅ **`CLAUDE.md` + `AGENTS.md`** pre-configured for the project structure
- ✅ **`docs/MAP.md`** with layer diagram and directory descriptions
- ✅ **`scripts/entropy/`** with all four entropy check scripts
- ✅ **`.harness/manifest.json`** with full layer mappings
- ✅ **Vitest** for unit tests and structural tests
- ✅ **GitHub Actions** CI workflow

## Choosing a Template

```
Do you want frontend and backend in the same codebase?
  Yes → Next.js Fullstack
  No  → React + Node.js (or add multi-repo support later)

Do you need a database?
  Yes, relational (Postgres) → Next.js Fullstack (Prisma included)
  Yes, other / No → React + Node.js (add your own)

Do you prefer Express for the API?
  Yes → React + Node.js
  No (Next.js Route Handlers are fine) → Next.js Fullstack
```
