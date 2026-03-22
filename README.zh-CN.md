[English](./README.md) | **中文**

# Fullstack Harness Engineering

> 帮助团队快速无痛地启动 **Harness Engineering** 范式的全栈工程脚手架 & 工具集。
>
> 基于 [OpenAI Harness Engineering](https://openai.com/index/harness-engineering/) 方法论，
> 提供 CLI 生成器 + 多技术栈参考模板 + 最佳实践文档站。

---

## 什么是 Harness Engineering？

Harness Engineering 是 OpenAI Codex 团队提出的工程方法论——**人类工程师不再直接写代码，而是设计"缰绳"（harness）来驾驭 AI agent 产出高质量代码**。

核心隐喻：AI 模型是一匹强壮但不知方向的马，Harness 是缰绳和鞍具，人类是骑手提供方向。

### 三大支柱

| 支柱 | 核心理念 | 本项目覆盖 |
|------|---------|-----------|
| **Context Engineering** | 确保 agent 在正确时间获得正确信息 | AGENTS.md / CLAUDE.md 生成、结构化文档体系、可观测性集成 |
| **Architectural Constraints** | 机械化强制代码质量，而非依赖 agent "自觉" | 依赖分层规则、自定义 linter、结构性测试、CI 校验 |
| **Entropy Management** | 对抗 AI 代码库随时间的熵增 | 定期清理 agent、文档一致性检查、模式违规扫描 |

---

## 项目目标

帮助任何团队在 **1-2 小时内**（个人）或 **1-2 天内**（团队）搭建完整的 Harness Engineering 基础设施：

1. **CLI 脚手架** (`create-harness`) — 交互式生成 harness 配置到已有或新项目
2. **多技术栈模板** — 开箱即用的 fullstack 参考实现
3. **文档站** — 从零到一的 Harness Engineering 指南

---

## 技术方案

### 1. 项目整体架构

```
fullstack-harness-engineering/
├── packages/
│   ├── cli/                          # CLI 脚手架工具 (create-harness)
│   ├── core/                         # 核心抽象层（模板引擎、配置 schema、校验逻辑）
│   ├── linters/                      # 可复用的自定义 lint 规则集
│   └── structural-tests/            # 可复用的架构约束测试库
│
├── templates/                        # 技术栈模板（CLI 选择后生成）
│   ├── nextjs-fullstack/            # Next.js App Router + TypeScript + Prisma
│   ├── react-springboot/            # React + Java Spring Boot
│   └── react-node/                  # React + Node.js (Express/Fastify)
│
├── docs/                            # 文档站源码 (VitePress/Nextra)
│   ├── guide/                       # 从零到一指南
│   ├── reference/                   # API & 配置参考
│   └── examples/                    # 实战案例
│
├── shared/                          # 跨模板共享资源
│   ├── agent-configs/               # AI agent 配置模板
│   │   ├── claude.md.hbs            # CLAUDE.md 模板
│   │   └── agents.md.hbs            # AGENTS.md 模板
│   ├── ci/                          # CI/CD 配置模板
│   │   ├── github-actions/
│   │   └── gitlab-ci/
│   ├── docs-templates/              # 结构化文档模板
│   │   ├── architecture.md.hbs
│   │   ├── api-contracts.md.hbs
│   │   └── execution-plan.md.hbs
│   └── hooks/                       # Git hooks 模板
│       ├── pre-commit
│       └── commit-msg
│
├── CLAUDE.md                        # 本项目自身的 harness（dogfooding）
├── AGENTS.md
├── turbo.json                       # Turborepo 配置
├── pnpm-workspace.yaml
└── package.json
```

### 2. CLI 脚手架设计 (`create-harness`)

#### 2.1 使用方式

```bash
# 在新项目中初始化完整 harness
npx create-harness@latest

# 在已有项目中添加 harness 层
npx create-harness@latest --inject

# 只生成特定支柱的配置
npx create-harness@latest --only context        # 仅 Context Engineering
npx create-harness@latest --only constraints     # 仅 Architectural Constraints
npx create-harness@latest --only entropy         # 仅 Entropy Management
```

#### 2.2 交互式流程

```
? 选择项目模式
  ❯ 全新项目（生成完整模板 + harness）
    已有项目（注入 harness 层到现有代码库）

? 选择技术栈
  ❯ Next.js Fullstack (App Router + TypeScript + Prisma)
    React + Java Spring Boot
    React + Node.js (Express/Fastify/Hono)

? 选择 AI Agent 平台
  ❯ Claude Code (CLAUDE.md)
    Codex (AGENTS.md)
    两者都要

? 选择要启用的 Harness 支柱 (多选)
  ✓ Context Engineering — 结构化文档 + agent 配置
  ✓ Architectural Constraints — linter + 结构测试 + CI
  ✓ Entropy Management — 清理 agent + 一致性检查

? CI/CD 平台
  ❯ GitHub Actions
    GitLab CI
    暂不配置

? 项目名称: my-awesome-app
```

#### 2.3 技术实现

- **运行时**: Node.js ≥ 18
- **CLI 框架**: [citty](https://github.com/unjs/citty) 或 [Commander.js](https://github.com/tj/commander.js)
- **交互式提示**: [@inquirer/prompts](https://github.com/SBoudrias/Inquirer.js)
- **模板引擎**: [Handlebars](https://handlebarsjs.com/) — 渲染 `.hbs` 模板为最终文件
- **文件操作**: [fs-extra](https://github.com/jprichardson/node-fs-extra)
- **美化输出**: [chalk](https://github.com/chalk/chalk) + [ora](https://github.com/sindresorhus/ora)

### 3. 三大支柱的具体实现

#### 3.1 Context Engineering（上下文工程）

**目标**: 让 AI agent 在 repo 内获得所有需要的信息，repo 即单一信息源。

##### 生成的文件结构

```
project-root/
├── CLAUDE.md                    # Claude Code 的项目级指令
├── AGENTS.md                    # Codex 的项目级指令
├── docs/
│   ├── MAP.md                   # 代码库地图（目录结构 + 模块职责）
│   ├── architecture/
│   │   ├── overview.md          # 架构总览
│   │   ├── dependency-layers.md # 依赖分层规则
│   │   └── decisions/           # ADR (Architecture Decision Records)
│   │       └── 001-template.md
│   ├── api/
│   │   └── contracts.md         # API 契约定义
│   ├── execution-plans/         # 任务执行计划模板
│   │   └── template.md
│   └── style-guide.md           # 代码风格指南
```

##### CLAUDE.md 模板核心内容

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

##### 动态上下文接入

CLI 可选生成 observability 集成配置：
- **日志**: 结构化 JSON 日志（pino / winston / SLF4J）
- **Metrics**: OpenTelemetry 基础配置
- **Tracing**: 分布式追踪基础 setup

#### 3.2 Architectural Constraints（架构约束）

**目标**: 机械化强制代码质量，让 agent 产出的代码自动符合架构规范。

##### 依赖分层模型

```
┌─────────────────────────────────────────────┐
│                    UI                        │ ← 可以导入所有下层
├─────────────────────────────────────────────┤
│                 Runtime                      │ ← 应用启动、中间件、路由
├─────────────────────────────────────────────┤
│                 Service                      │ ← 业务逻辑
├─────────────────────────────────────────────┤
│                Repository                    │ ← 数据访问
├─────────────────────────────────────────────┤
│                  Config                      │ ← 配置管理
├─────────────────────────────────────────────┤
│                  Types                       │ ← 纯类型定义，零依赖
└─────────────────────────────────────────────┘
```

##### packages/linters — 自定义 ESLint 规则

```typescript
// eslint-plugin-harness
export const rules = {
  // 禁止跨层导入违规
  "no-layer-violation": { /* 检查 import 路径是否符合分层规则 */ },
  // 强制 boundary 处的数据校验
  "validate-at-boundary": { /* 检查 API 边界是否有 zod/joi schema */ },
  // 禁止在 types 层引入运行时依赖
  "types-no-runtime": { /* types 目录只允许 type-only imports */ },
  // 强制公共 API 通过 barrel exports
  "explicit-module-api": { /* 每个模块必须有 index.ts barrel */ },
};
```

##### packages/structural-tests — 架构约束测试

```typescript
// 类似 ArchUnit 的 TypeScript 实现
import { defineArchTest } from "@harness/structural-tests";

// 确保依赖方向正确
defineArchTest("service-layer-dependencies", {
  rule: "files matching 'src/service/**' should NOT import from 'src/ui/**'",
});

// 确保每个模块有 barrel export
defineArchTest("barrel-exports", {
  rule: "every directory in 'src/' with more than 1 file should have 'index.ts'",
});

// 确保测试文件与源文件共存
defineArchTest("colocated-tests", {
  rule: "every '*.ts' in 'src/' (excluding index.ts) should have sibling '*.test.ts'",
});
```

##### Java Spring Boot 特定约束

对于 `react-springboot` 模板，使用 **ArchUnit** (Java)：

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

##### CI 集成

生成的 GitHub Actions workflow：

```yaml
# .github/workflows/harness-checks.yml
name: Harness Checks
on: [push, pull_request]
jobs:
  context-validation:
    # 检查文档与代码的一致性
    - name: Validate MAP.md is up-to-date
    - name: Validate cross-links in docs/
    - name: Check CLAUDE.md/AGENTS.md completeness

  architectural-constraints:
    # 运行架构约束测试
    - name: Run structural tests
    - name: Run custom ESLint rules
    - name: Check dependency layer violations

  standard-checks:
    # 标准 CI 流程
    - name: Type check
    - name: Unit tests
    - name: Integration tests
    - name: Build
```

#### 3.3 Entropy Management（熵管理 / "垃圾回收"）

**目标**: 对抗 AI 生成代码库随时间的熵增。

##### 清理脚本集

```
scripts/entropy/
├── doc-consistency.ts        # 检查文档与代码的一致性
├── dead-code-scanner.ts      # 扫描未使用的导出和死代码
├── naming-convention.ts      # 检查命名规范偏离
├── dependency-audit.ts       # 检查循环依赖和不必要的依赖
├── pattern-enforcement.ts    # 检查是否偏离已建立的模式
└── run-all.ts               # 一键运行所有清理检查
```

##### 调度执行

- **Pre-commit hook**: 快速检查（lint、type check）
- **CI**: 完整架构约束测试
- **定期（每周）**: 完整熵管理扫描，生成报告
- **可选**: 配置 AI agent 自动修复发现的问题

### 4. 各技术栈模板设计

#### 4.1 Next.js Fullstack 模板

```
templates/nextjs-fullstack/
├── src/
│   ├── types/            # Layer 0: 纯类型
│   ├── config/           # Layer 1: 配置
│   ├── repository/       # Layer 2: 数据访问 (Prisma)
│   ├── service/          # Layer 3: 业务逻辑
│   ├── app/              # Layer 4-5: Runtime + UI (Next.js App Router)
│   │   ├── api/          # API Routes
│   │   ├── (pages)/      # Page components
│   │   └── layout.tsx
│   └── lib/              # 共享工具函数
├── prisma/
│   └── schema.prisma
├── docs/                 # Harness 文档
├── tests/
│   ├── structural/       # 架构约束测试
│   └── e2e/             # 端到端测试
├── scripts/entropy/      # 熵管理脚本
├── CLAUDE.md
├── AGENTS.md
├── .eslintrc.js          # 含 harness 自定义规则
├── .github/workflows/    # CI 配置
└── package.json
```

#### 4.2 React + Spring Boot 模板

```
templates/react-springboot/
├── frontend/                   # React (Vite + TypeScript)
│   ├── src/
│   │   ├── types/
│   │   ├── config/
│   │   ├── services/          # API 调用层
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
│   │       ├── config/        # Layer 1: 配置
│   │       ├── repository/    # Layer 2: JPA Repositories
│   │       ├── service/       # Layer 3: 业务逻辑
│   │       └── controller/    # Layer 4: REST Controllers
│   ├── src/test/java/
│   │   └── structural/        # ArchUnit 测试
│   └── pom.xml / build.gradle
│
├── docs/                       # 项目级 Harness 文档
├── CLAUDE.md                   # 统一的项目 agent 配置
├── AGENTS.md
├── scripts/entropy/
├── .github/workflows/
└── docker-compose.yml
```

#### 4.3 React + Node.js 模板

```
templates/react-node/
├── packages/
│   ├── shared/                 # 前后端共享类型 & 校验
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

### 5. 多仓库 & 已有项目支持（联邦式 Harness）

现实中的关键挑战：**前端和后端在不同的 Git 仓库中**。经典 Harness Engineering 假设"仓库 = 单一信息源"，但多仓库架构打破了这一假设。

我们通过 **Federated Harness（联邦式 Harness）** 架构来解决——每个仓库拥有自己的 harness，通过共享的契约层连接。

#### 5.1 两种支持模式

```
模式 A：独立仓库 + API 契约桥接
┌─────────────────┐         ┌─────────────────┐
│  frontend-repo   │         │  backend-repo    │
│  ┌────────────┐ │   API   │ ┌─────────────┐ │
│  │ .harness/  │ │   契约   │ │  .harness/   │ │
│  │ CLAUDE.md  │◄├────────►├►│  CLAUDE.md   │ │
│  │ linters    │ │(OpenAPI)│ │  ArchUnit    │ │
│  └────────────┘ │         │ └─────────────┘ │
└─────────────────┘         └─────────────────┘
        │                           │
        └─────── CI 校验契约 ───────┘
              一致性

模式 B：多仓库 + 共享契约仓库
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ frontend-repo │  │ contract-repo │  │ backend-repo  │
│              │  │ (共享类型     │  │              │
│  CLAUDE.md   │◄─┤  + schema)   ├─►│  CLAUDE.md   │
│  .harness/   │  │  CLAUDE.md   │  │  .harness/   │
└──────────────┘  └──────────────┘  └──────────────┘
       ▲               │                   ▲
       └── npm/maven 包发布 ───────────────┘
```

#### 5.2 已有项目 & 多仓库的 CLI 使用

```bash
# 向已有前端仓库注入 harness
npx create-harness@latest --inject --role frontend

# 向已有后端仓库注入 harness
npx create-harness@latest --inject --role backend

# 向共享契约仓库注入 harness
npx create-harness@latest --inject --role contract

# 指定契约模式
npx create-harness@latest --inject --role frontend --contract openapi
npx create-harness@latest --inject --role backend  --contract openapi

# 指定契约来源（URL 或本地路径）
npx create-harness@latest --inject --role frontend \
  --contract-source "https://api.example.com/openapi.json"
```

**注入交互流程：**

```
? 检测到已有项目 ./my-frontend
  框架: React (Vite)
  语言: TypeScript

? 此仓库在系统中的角色是什么？
  ❯ 前端 — 消费 API 的 UI 应用
    后端 — 提供 API 端点的服务器
    契约 — 共享类型、schema 和 API 定义
    全栈 — 前后端在同一仓库（monorepo）

? 此仓库如何与其他服务连接？
  ❯ OpenAPI/Swagger 规范（URL 或文件路径）
    共享 npm 包（@company/api-types）
    共享 Maven/Gradle 构件
    GraphQL schema
    无跨仓库契约（独立运行）

? API 契约的位置？
  > https://api.example.com/openapi.json
  （或: ../backend-repo/openapi.yaml）
  （或: @company/api-contracts）

? 检测到已有源码目录结构:
  src/components/  src/pages/  src/hooks/  src/services/  src/utils/
  是否映射到 harness 分层？（推荐）
  ❯ 是 — 自动检测并映射现有目录到分层
    否 — 我手动配置
```

#### 5.3 Harness 清单（`.harness/manifest.json`）

每个仓库声明自身身份和关系。这是联邦式 harness 协调的关键。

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
    // 将现有项目目录映射到 harness 分层
    "types": "src/types",
    "config": "src/config",
    "service": "src/services",    // API 调用层
    "ui": ["src/components", "src/pages"]
  },
  "contracts": [
    {
      "name": "main-api",
      "type": "openapi",
      "source": "https://api.example.com/openapi.json",
      // 或: "source": "@company/api-contracts"
      // 或: "source": "../backend-repo/openapi.yaml"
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
      "owner": true  // 此仓库拥有/发布契约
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

#### 5.4 已有项目的智能目录映射

CLI 自动检测现有项目结构并映射到 harness 分层：

```typescript
// 自动检测启发式规则
const DETECTION_RULES = {
  // React/Vue/Angular 前端模式
  frontend: {
    types:   ["src/types", "src/interfaces", "src/@types", "types"],
    config:  ["src/config", "src/constants", "src/env"],
    service: ["src/services", "src/api", "src/lib/api", "src/queries"],
    ui:      ["src/components", "src/pages", "src/views", "src/app",
              "src/features", "src/modules"],
    hooks:   ["src/hooks", "src/composables"],
  },
  // Spring Boot / Node.js 后端模式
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

对于不遵循标准约定的项目，CLI 回退到交互式映射：

```
? 无法自动检测你的分层结构。
  请手动映射目录到 harness 分层：

  Types 层（纯类型，零依赖）:
  > src/shared/typedefs

  Service 层（业务逻辑）:
  > src/core

  Runtime 层（控制器、路由）:
  > src/api/handlers

  （按 Enter 跳过某层）
```

#### 5.5 跨仓库上下文工程

##### 前端仓库的 CLAUDE.md（自动生成）

```markdown
# Project: MyApp Frontend

## System Context
这是一个多仓库系统的 **前端** 仓库。
- 对端: backend-repo (Spring Boot API 服务)
- API 契约: OpenAPI spec 位于 https://api.example.com/openapi.json

## Architecture
- Tech Stack: React + TypeScript + Vite
- 分层映射:
  - Types:   src/types/         (纯类型 + API 响应类型)
  - Config:  src/config/        (环境变量、特性开关)
  - Service: src/services/      (API 客户端层 — 从契约自动生成)
  - UI:      src/components/, src/pages/

## Cross-Repo Rules
- 绝对不要手动编辑 src/services/api-client.generated.ts
  （从 OpenAPI 契约自动生成）
- API 类型必须来自契约，不要手写
- 如需新 API 端点，请在 docs/api-requests/ 中记录
  并与后端团队协调
- 阅读 docs/contracts/main-api.md 了解当前 API 接口

## Before Every Task
1. 阅读 docs/MAP.md 了解代码库结构
2. 运行 `npm run contract:validate` 确保契约同步
3. 运行 `npm test` 验证当前状态
```

##### 后端仓库的 CLAUDE.md（自动生成）

```markdown
# Project: MyApp Backend

## System Context
这是一个多仓库系统的 **后端** 仓库。
- 对端: frontend-repo (React SPA)
- API 契约: OpenAPI spec 位于 src/main/resources/openapi.yaml（此仓库为 OWNER）

## Architecture
- Tech Stack: Java 21 + Spring Boot 3 + Gradle
- 分层映射:
  - Types:      com.example.dto/       (DTOs, Value Objects)
  - Config:     com.example.config/    (Spring 配置)
  - Repository: com.example.repository/ (JPA 仓储)
  - Service:    com.example.service/   (业务逻辑)
  - Runtime:    com.example.controller/ (REST 控制器)

## Cross-Repo Rules
- 此仓库拥有 API 契约 (openapi.yaml)
- 任何控制器端点变更必须同步更新 openapi.yaml
- 运行 `./gradlew contractTest` 验证控制器 ↔ 规范一致性
- 破坏性 API 变更需要在契约中新增版本标签
- 在 docs/api-changelog.md 中记录破坏性变更

## Before Every Task
1. 阅读 docs/MAP.md 了解代码库结构
2. 如涉及控制器: 阅读 src/main/resources/openapi.yaml
3. 运行 `./gradlew test` 验证当前状态
```

#### 5.6 跨仓库架构约束

##### 契约一致性校验

```typescript
// packages/structural-tests — 跨仓库契约测试

// 前端: 验证生成的客户端与契约匹配
defineArchTest("contract-client-sync", {
  rule: "generated API client at 'src/services/api-client.generated.ts' " +
        "must match OpenAPI spec at contract source",
  type: "contract-sync",
});

// 前端: 禁止绕过生成客户端的手写 API 调用
defineArchTest("no-raw-fetch", {
  rule: "files in 'src/' should NOT contain raw fetch()/axios() calls " +
        "to API endpoints — use the generated client instead",
  type: "import-restriction",
});
```

##### Spring Boot: 控制器 ↔ 规范一致性

```java
// 使用 springdoc-openapi 或 swagger-request-validator
@Test
void controllerMatchesOpenApiSpec() {
    OpenApiInteractionValidator validator =
        OpenApiInteractionValidator
            .createForSpecificationUrl("/openapi.yaml")
            .build();
    // 验证所有控制器端点与声明的规范匹配
}
```

##### 多仓库 CI 工作流

```yaml
# frontend-repo/.github/workflows/harness-checks.yml
name: Harness Checks (Frontend)
on: [push, pull_request]
jobs:
  contract-validation:
    steps:
      - name: 拉取最新 API 契约
        run: curl -o contract/openapi.json ${{ secrets.CONTRACT_URL }}
      - name: 验证生成的客户端是最新的
        run: npm run contract:generate -- --check
      - name: 检查无原始 API 调用绕过生成客户端
        run: npm run lint:harness

  architectural-constraints:
    steps:
      - name: 运行结构测试
      - name: 运行自定义 ESLint 规则（分层违规）
      - name: 验证 MAP.md 是最新的
```

```yaml
# backend-repo/.github/workflows/harness-checks.yml
name: Harness Checks (Backend)
on: [push, pull_request]
jobs:
  contract-validation:
    steps:
      - name: 验证控制器与 openapi.yaml 匹配
        run: ./gradlew contractTest
      - name: 发布更新的契约（合并到 main 分支时）
        if: github.ref == 'refs/heads/main'
        run: ./gradlew publishContract

  architectural-constraints:
    steps:
      - name: 运行 ArchUnit 测试
      - name: 运行结构测试
      - name: 验证 MAP.md 是最新的
```

#### 5.7 多仓库熵管理

```
scripts/entropy/
├── contract-drift.ts         # 检查本地契约副本是否过期
├── dead-api-scanner.ts       # 查找未被任何客户端使用的 API 端点
├── type-consistency.ts       # 验证共享类型在边界处匹配
├── cross-repo-doc-sync.ts    # 检查跨仓库引用是否有效
└── ...既有的单仓库脚本
```

#### 5.8 模式 B：共享契约仓库

适用于维护专用契约仓库的团队：

```
contract-repo/
├── schemas/
│   ├── openapi.yaml           # REST API 规范
│   └── graphql/schema.graphql # GraphQL schema（如适用）
├── types/
│   ├── ts/                    # 生成的 TypeScript 类型
│   │   └── package.json       # 发布为 @company/api-types
│   └── java/                  # 生成的 Java DTO
│       └── build.gradle       # 发布为 Maven 构件
├── docs/
│   ├── MAP.md
│   └── api-changelog.md
├── CLAUDE.md
├── .harness/manifest.json     # role: "contract"
└── scripts/
    ├── generate-ts.sh         # 从规范生成 TS 类型
    └── generate-java.sh       # 从规范生成 Java DTO
```

契约仓库的 CLAUDE.md 聚焦于：
- 维护向后兼容性
- 版本管理纪律（破坏性变更使用 semver）
- 为前端和后端自动生成客户端类型
- 保持变更日志更新

### 6. 文档站设计

使用 **VitePress** 构建，部署到 GitHub Pages。

```
docs/
├── .vitepress/config.ts
├── index.md                     # 首页
├── guide/
│   ├── what-is-harness.md       # 概念介绍
│   ├── quick-start.md           # 5 分钟上手
│   ├── context-engineering.md   # 支柱 1 深度指南
│   ├── architectural-constraints.md  # 支柱 2 深度指南
│   ├── entropy-management.md    # 支柱 3 深度指南
│   ├── customization.md         # 定制与扩展
│   └── faq.md
├── templates/
│   ├── nextjs.md                # Next.js 模板详解
│   ├── react-springboot.md      # Spring Boot 模板详解
│   └── react-node.md            # Node.js 模板详解
├── reference/
│   ├── cli.md                   # CLI 命令参考
│   ├── config.md                # 配置文件参考
│   ├── linter-rules.md          # 自定义 lint 规则列表
│   └── structural-tests.md      # 结构测试 API
└── examples/
    ├── solo-developer.md        # Level 1: 个人开发者案例
    ├── team-project.md          # Level 2: 团队项目案例
    └── enterprise.md            # Level 3: 企业级案例
```

### 6. Monorepo 管理

- **包管理器**: pnpm (workspace)
- **构建编排**: Turborepo
- **版本管理**: Changesets

```jsonc
// pnpm-workspace.yaml
packages:
  - "packages/*"
  - "templates/*"
  - "docs"
```

### 7. 项目自身 Dogfooding

本项目自身使用 Harness Engineering 范式开发：

- ✅ 自身的 `CLAUDE.md` 和 `AGENTS.md` 指导 AI agent 贡献代码
- ✅ 架构约束测试确保 packages 之间的依赖关系正确
- ✅ CI pipeline 运行所有 harness checks
- ✅ 文档与代码保持同步

### 8. 实施路线图

#### Phase 1 — 基础设施（1-2 周）
- [ ] 初始化 monorepo (pnpm + Turborepo)
- [ ] 搭建 `packages/core` — 配置 schema、模板引擎
- [ ] 搭建 `packages/cli` — 基本交互流程
- [ ] 完成一个模板（Next.js Fullstack）的 Context Engineering 层

#### Phase 2 — 架构约束（1-2 周）
- [ ] 实现 `packages/linters` — 自定义 ESLint 规则
- [ ] 实现 `packages/structural-tests` — 架构约束测试库
- [ ] 为 Next.js 模板添加完整的约束层
- [ ] CI 配置模板

#### Phase 3 — 多模板 + 熵管理（1-2 周）
- [ ] 完成 React + Spring Boot 模板
- [ ] 完成 React + Node.js 模板
- [ ] 实现熵管理脚本集
- [ ] CLI 完善（--inject 模式、--only 选项）

#### Phase 4 — 文档站 + 发布（1 周）
- [ ] VitePress 文档站搭建
- [ ] 完整指南编写
- [ ] CLI 发布到 npm
- [ ] GitHub Pages 部署

---

## 快速开始

```bash
# 创建全新项目
npx create-harness@latest

# 或在已有项目中注入 harness
cd your-existing-project
npx create-harness@latest --inject
```

## 贡献

本项目自身使用 Harness Engineering 范式。请先阅读 [CLAUDE.md](./CLAUDE.md) 了解项目约束和规范。

## License

MIT
