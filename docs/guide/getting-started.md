# Getting Started

## Prerequisites

- Node.js >= 18
- pnpm >= 9 (`npm install -g pnpm`)

## Option A: New Project

Run the interactive wizard:

```bash
npx create-harness@latest
```

You will be asked:

1. **Project name** — used for the new directory
2. **Template** — Next.js Fullstack or React + Node.js

The CLI copies the template, sets up `.harness/manifest.json`, and prints next steps.

```
✅ Project ready!

  Next steps:

    cd my-app
    pnpm install
    cp .env.example .env   # set DATABASE_URL
    pnpm db:generate
    pnpm dev
```

## Option B: Inject into an Existing Project

If you already have a project and want to add Harness Engineering to it:

```bash
cd my-existing-project
npx create-harness@latest inject
```

The `inject` command:

1. **Detects** your framework, language, and package manager automatically
2. **Prompts** for your project's role, AI agent preference, CI platform, and layer mappings
3. **Generates** `CLAUDE.md`, `AGENTS.md`, `docs/MAP.md`, and a CI workflow file
4. **Writes** `.harness/manifest.json` to record your configuration

### Example inject session

```
🏗️  Harness Engineering — Inject Mode

✔ Detected: Next.js · TypeScript · pnpm

? Project role: › Fullstack monorepo
? AI agent: › Both (Claude Code + Codex)
? Enable pillars: › Context Engineering, Architectural Constraints, Entropy Management
? CI platform: › GitHub Actions
? Map directories to layers …
  types     → src/types
  config    → src/config
  repository → src/repository
  service   → src/service
  runtime   → src/app/api

✅ Harness Engineering configured!
   CLAUDE.md         written
   AGENTS.md         written
   docs/MAP.md       written
   .github/workflows/harness.yml  written
   .harness/manifest.json  written
```

## Verify the Setup

After setup, run:

```bash
pnpm lint          # checks architectural constraints
pnpm test          # runs unit + structural tests
pnpm entropy:check # checks doc consistency and naming
```

## Next Steps

- Read [Core Concepts](/guide/concepts) to understand the layer model
- Browse the [CLI Reference](/reference/cli) for all available commands
- See the [Templates](/templates/overview) for what each scaffold provides
