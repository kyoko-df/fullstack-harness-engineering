**English** | [中文](./README.zh-CN.md)

# Fullstack Harness Engineering

> A scaffold & toolkit to help teams quickly and painlessly adopt the **Harness Engineering** paradigm for fullstack projects.
>
> Based on the [OpenAI Harness Engineering](https://openai.com/index/harness-engineering/) methodology.
> Provides a CLI generator + multi-stack reference templates + best-practice documentation site.

---

## What is Harness Engineering?

Harness Engineering is an engineering methodology proposed by OpenAI's Codex team — **human engineers no longer write code directly; instead, they design a "harness" to steer AI agents toward producing high-quality code**.

Core metaphor: The AI model is a powerful but directionless horse. The harness is the reins and saddle. The human is the rider providing direction.

### Three Pillars

| Pillar | Core Idea | Coverage in This Project |
|--------|-----------|------------------------|
| **Context Engineering** | Ensure agents get the right information at the right time | AGENTS.md / CLAUDE.md generation, structured docs, observability integration |
| **Architectural Constraints** | Mechanically enforce code quality instead of relying on agent "self-discipline" | Dependency layering rules, custom linters, structural tests, CI validation |
| **Entropy Management** | Combat entropy accumulation in AI-generated codebases over time | Periodic cleanup agents, doc consistency checks, pattern violation scanning |

---

## Project Goals

Help any team set up a complete Harness Engineering infrastructure in **1–2 hours** (individual) or **1–2 days** (team):

1. **CLI Scaffold** (`create-harness`) — Interactively generate harness configurations for new or existing projects
2. **Multi-Stack Templates** — Production-ready fullstack reference implementations
3. **Documentation Site** — A zero-to-one Harness Engineering guide

---

## Technical Plan

### 1. Overall Project Architecture

```
fullstack-harness-engineering/
├── packages/
│   ├── cli/                          # CLI scaffold tool (create-harness)
│   ├── core/                         # Core abstraction layer (template engine, config schema, validation)
│   ├── linters/                      # Reusable custom lint rule set
│   └── structural-tests/            # Reusable architectural constraint test library
│
├── templates/                        # Tech stack templates (generated via CLI selection)
│   ├── nextjs-fullstack/            # Next.js App Router + TypeScript + Prisma
│   ├── react-springboot/            # React + Java Spring Boot
│   └── react-node/                  # React + Node.js (Express/Fastify)
│
├── docs/                            # Documentation site source (VitePress)
│   ├── guide/                       # Zero-to-one guides
│   ├── reference/                   # API & configuration reference
│   └── examples/                    # Real-world examples
│
├── shared/                          # Cross-template shared resources
│   ├── agent-configs/               # AI agent configuration templates
│   │   ├── claude.md.hbs            # CLAUDE.md template
│   │   └── agents.md.hbs            # AGENTS.md template
│   ├── ci/                          # CI/CD configuration templates
│   │   ├── github-actions/
│   │   └── gitlab-ci/
│   ├── docs-templates/              # Structured documentation templates
│   │   ├── architecture.md.hbs
│   │   ├── api-contracts.md.hbs
│   │   └── execution-plan.md.hbs
│   └── hooks/                       # Git hooks templates
│       ├── pre-commit
│       └── commit-msg
│
├── CLAUDE.md                        # This project's own harness (dogfooding)
├── AGENTS.md
├── turbo.json                       # Turborepo configuration
├── pnpm-workspace.yaml
└── package.json
```

### 2. CLI Scaffold Design (`create-harness`)

#### 2.1 Usage

```bash
# Initialize a complete harness in a new project
npx create-harness@latest

# Inject harness layer into an existing project
npx create-harness@latest --inject

# Generate configuration for a specific pillar only
npx create-harness@latest --only context        # Context Engineering only
npx create-harness@latest --only constraints     # Architectural Constraints only
npx create-harness@latest --only entropy         # Entropy Management only
```

#### 2.2 Interactive Flow

```
? Select project mode
  ❯ New project (generate full template + harness)
    Existing project (inject harness layer into current codebase)

? Select tech stack
  ❯ Next.js Fullstack (App Router + TypeScript + Prisma)
    React + Java Spring Boot
    React + Node.js (Express/Fastify/Hono)

? Select AI Agent platform
  ❯ Claude Code (CLAUDE.md)
    Codex (AGENTS.md)
    Both

? Select harness pillars to enable (multi-select)
  ✓ Context Engineering — Structured docs + agent config
  ✓ Architectural Constraints — Linter + structural tests + CI
  ✓ Entropy Management — Cleanup agents + consistency checks

? CI/CD platform
  ❯ GitHub Actions
    GitLab CI
    Skip for now

? Project name: my-awesome-app
```

#### 2.3 Technical Implementation

- **Runtime**: Node.js >= 18
- **CLI Framework**: [citty](https://github.com/unjs/citty) or [Commander.js](https://github.com/tj/commander.js)
- **Interactive Prompts**: [@inquirer/prompts](https://github.com/SBoudrias/Inquirer.js)
- **Template Engine**: [Handlebars](https://handlebarsjs.com/) — Renders `.hbs` templates to final files
- **File Operations**: [fs-extra](https://github.com/jprichardson/node-fs-extra)
- **Output Formatting**: [chalk](https://github.com/chalk/chalk) + [ora](https://github.com/sindresorhus/ora)

### 3. Detailed Implementation of the Three Pillars

#### 3.1 Context Engineering

**Goal**: Ensure AI agents can find all necessary information within the repo — the repo is the single source of truth.

##### Generated File Structure

```
project-root/
├── CLAUDE.md                    # Project-level directives for Claude Code
├── AGENTS.md                    # Project-level directives for Codex
├── docs/
│   ├── MAP.md                   # Codebase map (directory structure + module responsibilities)
│   ├── architecture/
│   │   ├── overview.md          # Architecture overview
│   │   ├── dependency-layers.md # Dependency layering rules
│   │   └── decisions/           # ADR (Architecture Decision Records)
│   │       └── 001-template.md
│   ├── api/
│   │   └── contracts.md         # API contract definitions
│   ├── execution-plans/         # Task execution plan templates
│   │   └── template.md
│   └── style-guide.md           # Code style guide
```

##### CLAUDE.md Template Core Content

```markdown
# Project: {{projectName}}

## Architecture
- Tech Stack: {{techStack}}
- Dependency Layer Rule: Types → Config → Repository → Service → Runtime → UI
- Each layer can ONLY import from layers to its left. NEVER violate this.

## Code Conventions
- Language: TypeScript (strict mode)
- Style: {{styleGuide}}
- Tests: Co-located with source files as `*.test.ts`

## Before Every Task
1. Read `docs/MAP.md` to understand the codebase structure
2. Read relevant `docs/architecture/*.md` for the area you're working in
3. Run the test suite to verify current state: `{{testCommand}}`

## After Every Task
1. Update `docs/MAP.md` if you added/removed/moved files
2. Ensure all tests pass: `{{testCommand}}`
3. Run linting: `{{lintCommand}}`
4. Update relevant documentation if behavior changed

## Architectural Constraints
{{#each constraints}}
- {{this}}
{{/each}}

## Do NOT
- Import from a higher layer to a lower layer
- Add new dependencies without documenting the reason in an ADR
- Skip tests — every new function needs at least one test
- Modify generated files in `{{generatedDir}}` directly
```

##### Dynamic Context Integration

The CLI can optionally generate observability integration configs:
- **Logging**: Structured JSON logging (pino / winston / SLF4J)
- **Metrics**: OpenTelemetry base configuration
- **Tracing**: Distributed tracing base setup

#### 3.2 Architectural Constraints

**Goal**: Mechanically enforce code quality so that agent-generated code automatically conforms to architectural standards.

##### Dependency Layering Model

```
┌─────────────────────────────────────────────┐
│                    UI                        │ ← Can import all layers below
├─────────────────────────────────────────────┤
│                 Runtime                      │ ← App bootstrap, middleware, routing
├─────────────────────────────────────────────┤
│                 Service                      │ ← Business logic
├─────────────────────────────────────────────┤
│                Repository                    │ ← Data access
├─────────────────────────────────────────────┤
│                  Config                      │ ← Configuration management
├─────────────────────────────────────────────┤
│                  Types                       │ ← Pure type definitions, zero dependencies
└─────────────────────────────────────────────┘
```

##### packages/linters — Custom ESLint Rules

```typescript
// eslint-plugin-harness
export const rules = {
  // Prevent cross-layer import violations
  "no-layer-violation": { /* Checks import paths against layering rules */ },
  // Enforce data validation at boundaries
  "validate-at-boundary": { /* Checks API boundaries for zod/joi schemas */ },
  // Prevent runtime dependencies in the types layer
  "types-no-runtime": { /* Types directory allows only type-only imports */ },
  // Enforce public APIs via barrel exports
  "explicit-module-api": { /* Every module must have an index.ts barrel */ },
};
```

##### packages/structural-tests — Architectural Constraint Tests

```typescript
// ArchUnit-like implementation for TypeScript
import { defineArchTest } from "@harness/structural-tests";

// Ensure dependency direction is correct
defineArchTest("service-layer-dependencies", {
  rule: "files matching 'src/service/**' should NOT import from 'src/ui/**'",
});

// Ensure every module has a barrel export
defineArchTest("barrel-exports", {
  rule: "every directory in 'src/' with more than 1 file should have 'index.ts'",
});

// Ensure test files are co-located with source files
defineArchTest("colocated-tests", {
  rule: "every '*.ts' in 'src/' (excluding index.ts) should have sibling '*.test.ts'",
});
```

##### Java Spring Boot Specific Constraints

For the `react-springboot` template, using **ArchUnit** (Java):

```java
@ArchTest
static final ArchRule service_should_not_depend_on_controller =
    noClasses().that().resideInAPackage("..service..")
        .should().dependOnClassesThat().resideInAPackage("..controller..");

@ArchTest
static final ArchRule repository_should_not_depend_on_service =
    noClasses().that().resideInAPackage("..repository..")
        .should().dependOnClassesThat().resideInAPackage("..service..");
```

##### CI Integration

Generated GitHub Actions workflow:

```yaml
# .github/workflows/harness-checks.yml
name: Harness Checks
on: [push, pull_request]
jobs:
  context-validation:
    # Verify documentation-code consistency
    - name: Validate MAP.md is up-to-date
    - name: Validate cross-links in docs/
    - name: Check CLAUDE.md/AGENTS.md completeness

  architectural-constraints:
    # Run architectural constraint tests
    - name: Run structural tests
    - name: Run custom ESLint rules
    - name: Check dependency layer violations

  standard-checks:
    # Standard CI pipeline
    - name: Type check
    - name: Unit tests
    - name: Integration tests
    - name: Build
```

#### 3.3 Entropy Management ("Garbage Collection")

**Goal**: Combat entropy accumulation in AI-generated codebases over time.

##### Cleanup Script Suite

```
scripts/entropy/
├── doc-consistency.ts        # Check documentation-code consistency
├── dead-code-scanner.ts      # Scan for unused exports and dead code
├── naming-convention.ts      # Check for naming convention deviations
├── dependency-audit.ts       # Check for circular or unnecessary dependencies
├── pattern-enforcement.ts    # Check for deviations from established patterns
└── run-all.ts               # Run all cleanup checks at once
```

##### Scheduling

- **Pre-commit hook**: Fast checks (lint, type check)
- **CI**: Full architectural constraint tests
- **Periodic (weekly)**: Full entropy management scan, generate report
- **Optional**: Configure AI agents to auto-fix discovered issues

### 4. Tech Stack Template Designs

#### 4.1 Next.js Fullstack Template

```
templates/nextjs-fullstack/
├── src/
│   ├── types/            # Layer 0: Pure types
│   ├── config/           # Layer 1: Configuration
│   ├── repository/       # Layer 2: Data access (Prisma)
│   ├── service/          # Layer 3: Business logic
│   ├── app/              # Layer 4-5: Runtime + UI (Next.js App Router)
│   │   ├── api/          # API Routes
│   │   ├── (pages)/      # Page components
│   │   └── layout.tsx
│   └── lib/              # Shared utilities
├── prisma/
│   └── schema.prisma
├── docs/                 # Harness documentation
├── tests/
│   ├── structural/       # Architectural constraint tests
│   └── e2e/             # End-to-end tests
├── scripts/entropy/      # Entropy management scripts
├── CLAUDE.md
├── AGENTS.md
├── .eslintrc.js          # Includes harness custom rules
├── .github/workflows/    # CI configuration
└── package.json
```

#### 4.2 React + Spring Boot Template

```
templates/react-springboot/
├── frontend/                   # React (Vite + TypeScript)
│   ├── src/
│   │   ├── types/
│   │   ├── config/
│   │   ├── services/          # API call layer
│   │   ├── hooks/
│   │   ├── components/
│   │   └── pages/
│   ├── docs/
│   ├── CLAUDE.md
│   └── package.json
│
├── backend/                    # Java Spring Boot
│   ├── src/main/java/
│   │   └── com/example/
│   │       ├── types/         # Layer 0: DTOs, Value Objects
│   │       ├── config/        # Layer 1: Configuration
│   │       ├── repository/    # Layer 2: JPA Repositories
│   │       ├── service/       # Layer 3: Business logic
│   │       └── controller/    # Layer 4: REST Controllers
│   ├── src/test/java/
│   │   └── structural/        # ArchUnit tests
│   └── pom.xml / build.gradle
│
├── docs/                       # Project-level Harness documentation
├── CLAUDE.md                   # Unified project agent configuration
├── AGENTS.md
├── scripts/entropy/
├── .github/workflows/
└── docker-compose.yml
```

#### 4.3 React + Node.js Template

```
templates/react-node/
├── packages/
│   ├── shared/                 # Shared types & validation between frontend and backend
│   │   └── src/types/
│   ├── frontend/               # React (Vite)
│   │   └── src/
│   │       ├── config/
│   │       ├── services/
│   │       ├── hooks/
│   │       ├── components/
│   │       └── pages/
│   └── backend/                # Node.js (Express/Fastify)
│       └── src/
│           ├── config/
│           ├── repository/
│           ├── service/
│           ├── routes/         # Runtime layer
│           └── middleware/
├── docs/
├── CLAUDE.md
├── AGENTS.md
├── scripts/entropy/
├── .github/workflows/
├── turbo.json
└── pnpm-workspace.yaml
```

### 5. Multi-Repo & Existing Project Support (Federated Harness)

A key real-world challenge: **frontend and backend live in separate Git repositories**. Classic Harness Engineering assumes "repo = single source of truth", but multi-repo setups break this assumption.

We solve this with a **Federated Harness** architecture — each repo gets its own harness, connected through a shared contract layer.

#### 5.1 Two Supported Modes

```
Mode A: Independent Repos + API Contract Bridge
┌─────────────────┐         ┌─────────────────┐
│  frontend-repo   │         │  backend-repo    │
│  ┌────────────┐ │   API   │ ┌─────────────┐ │
│  │ .harness/  │ │ Contract│ │  .harness/   │ │
│  │ CLAUDE.md  │◄├────────►├►│  CLAUDE.md   │ │
│  │ linters    │ │(OpenAPI)│ │  ArchUnit    │ │
│  └────────────┘ │         │ └─────────────┘ │
└─────────────────┘         └─────────────────┘
        │                           │
        └─────── CI validates ──────┘
           contract consistency

Mode B: Multi-Repo + Shared Contract Repo
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ frontend-repo │  │ contract-repo │  │ backend-repo  │
│              │  │ (shared types │  │              │
│  CLAUDE.md   │◄─┤  + schemas)  ├─►│  CLAUDE.md   │
│  .harness/   │  │  CLAUDE.md   │  │  .harness/   │
└──────────────┘  └──────────────┘  └──────────────┘
       ▲               │                   ▲
       └── npm/maven package publish ──────┘
```

#### 5.2 CLI for Existing & Multi-Repo Projects

```bash
# Inject harness into an existing frontend repo
npx create-harness@latest --inject --role frontend

# Inject harness into an existing backend repo
npx create-harness@latest --inject --role backend

# Inject harness into a shared contract repo
npx create-harness@latest --inject --role contract

# Specify contract mode
npx create-harness@latest --inject --role frontend --contract openapi
npx create-harness@latest --inject --role backend  --contract openapi

# Specify the contract source (URL or local path)
npx create-harness@latest --inject --role frontend \
  --contract-source "https://api.example.com/openapi.json"
```

**Inject Interactive Flow:**

```
? Detected existing project at ./my-frontend
  Framework: React (Vite)
  Language: TypeScript

? What is this repo's role in the system?
  ❯ Frontend — UI application consuming APIs
    Backend — API server providing endpoints
    Contract — Shared types, schemas, and API definitions
    Fullstack — Frontend + Backend in one repo (monorepo)

? How does this repo connect to other services?
  ❯ OpenAPI/Swagger spec (URL or file path)
    Shared npm package (@company/api-types)
    Shared Maven/Gradle artifact
    GraphQL schema
    No cross-repo contract (standalone)

? Where is the API contract located?
  > https://api.example.com/openapi.json
  (or: ../backend-repo/openapi.yaml)
  (or: @company/api-contracts)

? Existing source directory structure detected:
  src/components/  src/pages/  src/hooks/  src/services/  src/utils/
  Map to harness layers? (recommended)
  ❯ Yes — auto-detect and map existing directories to layers
    No — I'll configure manually
```

#### 5.3 Harness Manifest (`.harness/manifest.json`)

Each repo declares its identity and relationships. This is the key to federated harness coordination.

```jsonc
// frontend-repo/.harness/manifest.json
{
  "harness": "1.0",
  "role": "frontend",
  "techStack": {
    "framework": "react",
    "language": "typescript",
    "bundler": "vite"
  },
  "layers": {
    // Maps existing project directories to harness layers
    "types": "src/types",
    "config": "src/config",
    "service": "src/services",    // API client calls
    "ui": ["src/components", "src/pages"]
  },
  "contracts": [
    {
      "name": "main-api",
      "type": "openapi",
      "source": "https://api.example.com/openapi.json",
      // or: "source": "@company/api-contracts"
      // or: "source": "../backend-repo/openapi.yaml"
      "generatedClient": "src/services/api-client.generated.ts"
    }
  ],
  "peers": [
    {
      "name": "backend-repo",
      "url": "https://github.com/company/backend-repo",
      "role": "backend"
    }
  ]
}
```

```jsonc
// backend-repo/.harness/manifest.json
{
  "harness": "1.0",
  "role": "backend",
  "techStack": {
    "framework": "spring-boot",
    "language": "java",
    "buildTool": "gradle"
  },
  "layers": {
    "types": "src/main/java/com/example/dto",
    "config": "src/main/java/com/example/config",
    "repository": "src/main/java/com/example/repository",
    "service": "src/main/java/com/example/service",
    "runtime": "src/main/java/com/example/controller"
  },
  "contracts": [
    {
      "name": "main-api",
      "type": "openapi",
      "source": "src/main/resources/openapi.yaml",
      "owner": true  // This repo owns/publishes the contract
    }
  ],
  "peers": [
    {
      "name": "frontend-repo",
      "url": "https://github.com/company/frontend-repo",
      "role": "frontend"
    }
  ]
}
```

#### 5.4 Smart Directory Mapping for Existing Projects

The CLI auto-detects existing project structure and maps it to harness layers:

```typescript
// Auto-detection heuristics
const DETECTION_RULES = {
  // React/Vue/Angular frontend patterns
  frontend: {
    types:   ["src/types", "src/interfaces", "src/@types", "types"],
    config:  ["src/config", "src/constants", "src/env"],
    service: ["src/services", "src/api", "src/lib/api", "src/queries"],
    ui:      ["src/components", "src/pages", "src/views", "src/app",
              "src/features", "src/modules"],
    hooks:   ["src/hooks", "src/composables"],
  },
  // Spring Boot / Node.js backend patterns
  backend: {
    types:      ["src/**/dto", "src/**/model", "src/**/entity",
                 "src/types", "src/models"],
    config:     ["src/**/config", "src/config"],
    repository: ["src/**/repository", "src/**/dao", "src/repositories"],
    service:    ["src/**/service", "src/services"],
    runtime:    ["src/**/controller", "src/**/routes", "src/routes",
                 "src/middleware", "src/app"],
  },
};
```

For projects that don't follow standard conventions, the CLI falls back to interactive mapping:

```
? We couldn't auto-detect your layer structure.
  Please map your directories to harness layers:

  Types layer (pure types, zero deps):
  > src/shared/typedefs

  Service layer (business logic):
  > src/core

  Runtime layer (controllers, routes):
  > src/api/handlers

  (press Enter to skip a layer)
```

#### 5.5 Cross-Repo Context Engineering

##### CLAUDE.md for Frontend Repo (auto-generated)

```markdown
# Project: MyApp Frontend

## System Context
This is the **frontend** repo of a multi-repo system.
- Peer: backend-repo (Spring Boot API server)
- API Contract: OpenAPI spec at https://api.example.com/openapi.json

## Architecture
- Tech Stack: React + TypeScript + Vite
- Layer Mapping:
  - Types:   src/types/         (pure types + API response types)
  - Config:  src/config/        (env, feature flags)
  - Service: src/services/      (API client layer — auto-generated from contract)
  - UI:      src/components/, src/pages/

## Cross-Repo Rules
- NEVER manually edit files in src/services/api-client.generated.ts
  (auto-generated from OpenAPI contract)
- API types MUST come from the contract, not hand-written
- If you need a new API endpoint, document it in docs/api-requests/
  and coordinate with the backend team
- Read docs/contracts/main-api.md for the current API surface

## Before Every Task
1. Read docs/MAP.md for codebase structure
2. Run `npm run contract:validate` to ensure contract is in sync
3. Run `npm test` to verify current state
```

##### CLAUDE.md for Backend Repo (auto-generated)

```markdown
# Project: MyApp Backend

## System Context
This is the **backend** repo of a multi-repo system.
- Peer: frontend-repo (React SPA)
- API Contract: OpenAPI spec at src/main/resources/openapi.yaml (OWNER)

## Architecture
- Tech Stack: Java 21 + Spring Boot 3 + Gradle
- Layer Mapping:
  - Types:      com.example.dto/       (DTOs, Value Objects)
  - Config:     com.example.config/    (Spring configuration)
  - Repository: com.example.repository/ (JPA repositories)
  - Service:    com.example.service/   (Business logic)
  - Runtime:    com.example.controller/ (REST controllers)

## Cross-Repo Rules
- This repo OWNS the API contract (openapi.yaml)
- Any change to controller endpoints MUST update openapi.yaml
- Run `./gradlew contractTest` to validate controller ↔ spec consistency
- Breaking API changes require a new version tag in the contract
- Document breaking changes in docs/api-changelog.md

## Before Every Task
1. Read docs/MAP.md for codebase structure
2. If touching controllers: read src/main/resources/openapi.yaml
3. Run `./gradlew test` to verify current state
```

#### 5.6 Cross-Repo Architectural Constraints

##### Contract Consistency Validation

```typescript
// packages/structural-tests — cross-repo contract tests

// For frontend: validate generated client matches contract
defineArchTest("contract-client-sync", {
  rule: "generated API client at 'src/services/api-client.generated.ts' " +
        "must match OpenAPI spec at contract source",
  type: "contract-sync",
});

// For frontend: no hand-written API calls bypassing the client
defineArchTest("no-raw-fetch", {
  rule: "files in 'src/' should NOT contain raw fetch()/axios() calls " +
        "to API endpoints — use the generated client instead",
  type: "import-restriction",
});
```

##### For Spring Boot: Controller ↔ Spec Consistency

```java
// Uses springdoc-openapi or swagger-request-validator
@Test
void controllerMatchesOpenApiSpec() {
    OpenApiInteractionValidator validator =
        OpenApiInteractionValidator
            .createForSpecificationUrl("/openapi.yaml")
            .build();
    // Validates all controller endpoints match the declared spec
}
```

##### CI Workflows for Multi-Repo

```yaml
# frontend-repo/.github/workflows/harness-checks.yml
name: Harness Checks (Frontend)
on: [push, pull_request]
jobs:
  contract-validation:
    steps:
      - name: Fetch latest API contract
        run: curl -o contract/openapi.json ${{ secrets.CONTRACT_URL }}
      - name: Validate generated client is up-to-date
        run: npm run contract:generate -- --check
      - name: Check no raw API calls bypass generated client
        run: npm run lint:harness

  architectural-constraints:
    steps:
      - name: Run structural tests
      - name: Run custom ESLint rules (layer violations)
      - name: Validate MAP.md is current
```

```yaml
# backend-repo/.github/workflows/harness-checks.yml
name: Harness Checks (Backend)
on: [push, pull_request]
jobs:
  contract-validation:
    steps:
      - name: Validate controllers match openapi.yaml
        run: ./gradlew contractTest
      - name: Publish updated contract (on main branch merge)
        if: github.ref == 'refs/heads/main'
        run: ./gradlew publishContract

  architectural-constraints:
    steps:
      - name: Run ArchUnit tests
      - name: Run structural tests
      - name: Validate MAP.md is current
```

#### 5.7 Entropy Management for Multi-Repo

```
scripts/entropy/
├── contract-drift.ts         # Check if local contract copy is stale
├── dead-api-scanner.ts       # Find API endpoints not used by any client
├── type-consistency.ts       # Verify shared types match across boundary
├── cross-repo-doc-sync.ts    # Check if cross-repo references are valid
└── ...existing single-repo scripts
```

#### 5.8 Mode B: Shared Contract Repo

For teams that maintain a dedicated contract repository:

```
contract-repo/
├── schemas/
│   ├── openapi.yaml           # REST API specification
│   └── graphql/schema.graphql # GraphQL schema (if applicable)
├── types/
│   ├── ts/                    # Generated TypeScript types
│   │   └── package.json       # Published as @company/api-types
│   └── java/                  # Generated Java DTOs
│       └── build.gradle       # Published as Maven artifact
├── docs/
│   ├── MAP.md
│   └── api-changelog.md
├── CLAUDE.md
├── .harness/manifest.json     # role: "contract"
└── scripts/
    ├── generate-ts.sh         # Generate TS types from spec
    └── generate-java.sh       # Generate Java DTOs from spec
```

The contract repo's CLAUDE.md focuses on:
- Maintaining backward compatibility
- Versioning discipline (semver for breaking changes)
- Auto-generating client types for both frontend and backend
- Keeping changelog up to date

### 6. Documentation Site Design

Built with **VitePress**, deployed to GitHub Pages.

```
docs/
├── .vitepress/config.ts
├── index.md                     # Home page
├── guide/
│   ├── what-is-harness.md       # Concept introduction
│   ├── quick-start.md           # 5-minute quickstart
│   ├── context-engineering.md   # Pillar 1 deep dive
│   ├── architectural-constraints.md  # Pillar 2 deep dive
│   ├── entropy-management.md    # Pillar 3 deep dive
│   ├── customization.md         # Customization & extension
│   └── faq.md
├── templates/
│   ├── nextjs.md                # Next.js template details
│   ├── react-springboot.md      # Spring Boot template details
│   └── react-node.md            # Node.js template details
├── reference/
│   ├── cli.md                   # CLI command reference
│   ├── config.md                # Configuration file reference
│   ├── linter-rules.md          # Custom lint rules listing
│   └── structural-tests.md      # Structural test API
└── examples/
    ├── solo-developer.md        # Level 1: Solo developer case study
    ├── team-project.md          # Level 2: Team project case study
    └── enterprise.md            # Level 3: Enterprise case study
```

### 6. Monorepo Management

- **Package Manager**: pnpm (workspace)
- **Build Orchestration**: Turborepo
- **Version Management**: Changesets

```jsonc
// pnpm-workspace.yaml
packages:
  - "packages/*"
  - "templates/*"
  - "docs"
```

### 7. Dogfooding

This project itself is developed using the Harness Engineering paradigm:

- Its own `CLAUDE.md` and `AGENTS.md` guide AI agents contributing code
- Architectural constraint tests ensure correct dependency relationships between packages
- CI pipeline runs all harness checks
- Documentation stays in sync with code

### 8. Implementation Roadmap

#### Phase 1 — Infrastructure (1–2 weeks)
- [ ] Initialize monorepo (pnpm + Turborepo)
- [ ] Build `packages/core` — Config schema, template engine
- [ ] Build `packages/cli` — Basic interactive flow
- [ ] Complete Context Engineering layer for one template (Next.js Fullstack)

#### Phase 2 — Architectural Constraints (1–2 weeks)
- [ ] Implement `packages/linters` — Custom ESLint rules
- [ ] Implement `packages/structural-tests` — Architectural constraint test library
- [ ] Add full constraint layer to Next.js template
- [ ] CI configuration templates

#### Phase 3 — Multi-Template + Entropy Management (1–2 weeks)
- [ ] Complete React + Spring Boot template
- [ ] Complete React + Node.js template
- [ ] Implement entropy management script suite
- [ ] CLI enhancements (--inject mode, --only option)

#### Phase 4 — Documentation Site + Release (1 week)
- [ ] VitePress documentation site setup
- [ ] Complete guide writing
- [ ] Publish CLI to npm
- [ ] GitHub Pages deployment

---

## Quick Start

```bash
# Create a brand new project
npx create-harness@latest

# Or inject harness into an existing project
cd your-existing-project
npx create-harness@latest --inject
```

## Contributing

This project itself uses the Harness Engineering paradigm. Please read [CLAUDE.md](./CLAUDE.md) first to understand project constraints and conventions.

## License

MIT