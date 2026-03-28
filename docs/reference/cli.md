# CLI Reference

## Installation

```bash
# One-time use (recommended)
npx create-harness@latest

# Global install
npm install -g create-harness
pnpm add -g create-harness
```

## Commands

### `create-harness` (default)

Interactive wizard to create a new project from a template.

```bash
npx create-harness@latest
# or
npx create-harness@latest create [project-name]
```

**Options:**

| Argument | Description |
|----------|-------------|
| `[project-name]` | Optional. Skips the project name prompt. |

**Flow:**

1. Prompts for project name (if not supplied)
2. Prompts to select a template
3. Copies template to `<project-name>/` directory
4. Prints next steps

**Example:**

```bash
npx create-harness@latest my-app
# Skips project name prompt, still prompts for template selection
```

---

### `create-harness inject`

Adds Harness Engineering to an **existing** project in place.

```bash
npx create-harness@latest inject
```

**What it does:**

1. Auto-detects framework, language, and package manager
2. Prompts for:
   - Project role (`fullstack` / `frontend` / `backend` / `contract`)
   - AI agent (`claude` / `codex` / `both`)
   - Harness pillars to enable
   - CI platform (`github-actions` / `gitlab-ci` / `none`)
   - Layer-to-directory mapping (pre-filled with detected paths)
3. Generates context files:
   - `CLAUDE.md`
   - `AGENTS.md`
   - `docs/MAP.md`
4. Generates CI workflow file
5. Writes `.harness/manifest.json`

**Example session:**

```
🏗️  Harness Engineering — Inject Mode

✔ Detected: Next.js · TypeScript · pnpm

? Project role: Fullstack monorepo
? AI agent: Both (Claude Code + Codex)
? Pillars: Context Engineering, Architectural Constraints, Entropy Management
? CI platform: GitHub Actions

Mapping directories to layers:
  types      → src/types
  config     → src/config
  repository → src/repository
  service    → src/service
  runtime    → src/app/api
  ui         → src/components, src/app/(routes)

✅ Harness Engineering configured!
```

---

## Generated Files

### `CLAUDE.md`

Agent context for Claude Code. Includes architecture, conventions, layer map, and common task recipes.

### `AGENTS.md`

Agent context for OpenAI Codex. Includes repo overview, critical rules, pre/post-task checklists, and allowed commands.

### `docs/MAP.md`

Living codebase map. Describes every package, directory, and key file. **Must be kept up-to-date** — entropy scripts will flag drift.

### `.github/workflows/harness.yml` (or `.gitlab-ci.yml`)

CI workflow that runs:
- `pnpm lint` — ESLint with `eslint-plugin-harness`
- `pnpm test` — Vitest including structural tests
- `pnpm entropy:check` — entropy management scripts

### `.harness/manifest.json`

Machine-readable config used by all harness tooling. Source of truth for layer mappings, role, peers, and contracts.

---

## Environment

No environment variables required. The CLI runs purely from user prompts and file system inspection.

## Compatibility

| Requirement | Version |
|-------------|---------|
| Node.js | >= 18.0.0 |
| pnpm | >= 9.0.0 |
| npm (for npx) | >= 7.0.0 |
