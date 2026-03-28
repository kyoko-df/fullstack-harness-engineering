# 核心概念

## 层级模型

Harness Engineering 将代码组织为严格的垂直层级体系。每个层级只能从**低于**它的层级导入——不能从高于或同级的层级导入（除非明确允许）。

```
┌─────────────────────────────────┐  ← 第 5 层：UI（组件、页面）
├─────────────────────────────────┤  ← 第 4 层：运行时（API 路由、Express 处理器）
├─────────────────────────────────┤  ← 第 3 层：服务（业务逻辑）
├─────────────────────────────────┤  ← 第 2 层：仓储（数据访问）
├─────────────────────────────────┤  ← 第 1 层：配置（环境变量、DB 客户端）
└─────────────────────────────────┘  ← 第 0 层：类型（纯 TypeScript 接口）
```

### 为什么这对 AI 代理很重要

没有强制执行的层级，代理会在 UI 组件中直接导入 Prisma 模型，或在服务函数中调用 `process.env`。经过多次会话，架构就会崩溃。层级模型给代理一条清晰的规则：**"你在第 X 层，只能从低于第 X 层的层级导入。"**

## Manifest 文件

每个 harness 项目都包含 `.harness/manifest.json`：

```json
{
  "harness": "1.0",
  "role": "fullstack",
  "techStack": {
    "framework": "nextjs",
    "language": "typescript",
    "packageManager": "pnpm"
  },
  "layers": {
    "types":      "src/types",
    "config":     "src/config",
    "repository": "src/repository",
    "service":    "src/service",
    "runtime":    "src/app/api",
    "ui":         ["src/components", "src/app/(routes)"]
  },
  "pillars": {
    "contextEngineering":       true,
    "architecturalConstraints": true,
    "entropyManagement":        true
  },
  "agent": "both",
  "ci": "github-actions"
}
```

这个文件是所有工具的**唯一事实来源**。ESLint 插件、结构测试和熵脚本都读取它来了解项目拓扑。

## 代理上下文文件

### CLAUDE.md

Claude Code 在每次任务前自动读取。包含：
- **系统上下文**：项目角色、技术栈、对等仓库（多仓库场景）
- **架构**：层级图、各目录内容
- **跨仓库规则**：共享哪些 API，契约位置
- **约定**：命名、测试、导入风格
- **常见任务**：如何端到端添加一个功能

### AGENTS.md

由 OpenAI Codex 自动读取。内容与 CLAUDE.md 一致，但格式更注重检查清单：
- 仓库概述、技术栈、工作区布局
- 关键规则（如"所有导入必须使用 `.js` 扩展名"）
- 任务前/后检查清单
- 允许的命令

## ESLint 规则

### `harness/no-layer-violation`

禁止从低层级导入高层级。

```ts
// src/repository/user.ts — 第 2 层
import { sendEmail } from '../service/email'; // ❌ 错误：service 是第 3 层
import { UserInput } from '../types';          // ✅ OK — types 是第 0 层
```

### `harness/no-raw-env`

禁止在 config 层之外访问 `process.env`。

```ts
// src/service/user.service.ts — 第 3 层
const key = process.env.SECRET_KEY; // ❌ 错误
import { env } from '../config/env'; // ✅ 使用 config 层
```

### `harness/no-cross-layer-type-leak`

当类型专属导入跨越层级边界时给出警告。

## 结构测试

`@harness/structural-tests` 提供 ArchUnit 风格的测试，在 Vitest 套件中运行：

```ts
import { defineArchTest, runArchTests } from '@harness/structural-tests';

defineArchTest('no-fetch-in-components', {
  rule: 'fetch() 只能在服务层调用',
  type: 'no-raw-api-call',
  layers: { service: 'src/services', ui: 'src/components' },
});

describe('architecture', () => {
  it('通过所有结构规则', () => runArchTests());
});
```
