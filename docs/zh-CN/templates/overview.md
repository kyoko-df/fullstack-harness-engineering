# 模板概览

`create-harness` 提供两个生产就绪的模板。两者都开箱即用地实现了所有三个 Harness Engineering 支柱。

## 可用模板

### [Next.js 全栈](/zh-CN/templates/nextjs-fullstack)

**适合：** 在同一仓库中用 API 路由构建全栈应用的团队。

| 属性 | 值 |
|------|-----|
| 框架 | Next.js 15（App Router）|
| 语言 | TypeScript |
| 数据库 | PostgreSQL via Prisma |
| 包管理器 | pnpm |
| 层级 | types → config → repository → service → API routes → UI |

### [React + Node.js](/zh-CN/templates/react-node)

**适合：** 希望在单一 monorepo 中实现前后端清晰分离的团队。

| 属性 | 值 |
|------|-----|
| 前端 | React 19 + Vite |
| 后端 | Node.js + Express |
| 语言 | TypeScript |
| 包管理器 | pnpm workspaces |
| 层级 | shared types → config → repository → service → routes / services → UI |

---

## 共同特性

两个模板都包含：

- ✅ **分层架构**，ESLint 规则强制执行边界
- ✅ **`CLAUDE.md` + `AGENTS.md`**，针对项目结构预配置
- ✅ **`docs/MAP.md`**，含层级图和目录描述
- ✅ **`scripts/entropy/`**，包含四个熵检查脚本
- ✅ **`.harness/manifest.json`**，含完整层级映射
- ✅ **Vitest**，用于单元测试和结构测试
- ✅ **GitHub Actions** CI 工作流

## 如何选择模板

```
是否希望前后端在同一代码库中？
  是 → Next.js 全栈
  否 → React + Node.js（也可之后添加多仓库支持）

是否需要数据库？
  是，关系型（Postgres）→ Next.js 全栈（已含 Prisma）
  是，其他 / 否 → React + Node.js（自行添加）

是否偏好 Express 作为 API？
  是 → React + Node.js
  否（Next.js Route Handlers 就够）→ Next.js 全栈
```
