# What is Harness Engineering?

Harness Engineering is a paradigm introduced by OpenAI to keep AI-assisted codebases maintainable as they scale. It defines three pillars that work together to give AI agents the context they need to act correctly, constrain them from violating architectural rules, and prevent entropy from accumulating over time.

## The Three Pillars

### 🧭 Context Engineering

> *"Give the agent a precise map before it drives."*

Context Engineering is the practice of writing and maintaining structured documentation that AI agents read before touching code. Without it, agents invent architecture from scratch on every task and diverge from your team's intent.

**What it produces:**
- `CLAUDE.md` — for Claude Code agents
- `AGENTS.md` — for OpenAI Codex agents
- `docs/MAP.md` — a living codebase map: layers, files, conventions

These files answer: *What layers exist? What can import what? Where does feature X live? What are the naming conventions?*

---

### 🏛️ Architectural Constraints

> *"Don't just document rules — enforce them."*

Architectural Constraints are machine-checked boundaries that prevent agents (and humans) from importing across forbidden layer boundaries, accessing raw environment variables outside the config layer, or leaking types across layers.

**What it produces:**
- Custom ESLint rules (`eslint-plugin-harness`)
- ArchUnit-style structural tests (`@harness/structural-tests`)
- CI enforcement on every pull request

---

### 🌡️ Entropy Management

> *"Measure and reduce codebase drift over time."*

Entropy Management is the practice of running periodic checks that detect when the codebase has drifted from its intended structure: dead exports, undocumented directories, naming convention violations, or stale cross-repo contracts.

**What it produces:**
- `scripts/entropy/doc-consistency.ts` — checks `docs/MAP.md` matches actual dirs
- `scripts/entropy/dead-code-scanner.ts` — detects unused exports
- `scripts/entropy/naming-convention.ts` — enforces file naming rules
- CI entropy gate that fails if drift exceeds threshold

---

## Why It Matters

Without harness engineering, AI-assisted codebases tend to:

1. **Accumulate architectural debt** — each agent session imports whatever is convenient, gradually dissolving layer boundaries.
2. **Lose context** — agents re-invent conventions that already exist elsewhere, creating inconsistency.
3. **Drift silently** — dead code and stale docs pile up between human review cycles.

Harness Engineering makes these problems visible and automatically enforceable.

## How `create-harness` Helps

The `create-harness` CLI automates the entire setup:

```bash
# New project
npx create-harness@latest

# Inject into an existing project
npx create-harness@latest inject
```

It detects your framework, maps your existing directories to harness layers, and generates all three pillars' configuration files in under a minute.
