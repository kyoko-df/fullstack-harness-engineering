# React + Node.js 模板

## 概览

一个 pnpm monorepo，包含 React/Vite 前端、Express 后端和共享类型包。在单一仓库中实现清晰的前后端分离，并配置了所有三个 Harness Engineering 支柱。

## 快速开始

```bash
npx create-harness@latest my-app
# 选择：React + Node.js

cd my-app
pnpm install
pnpm dev        # 同时启动前端（端口 3000）和后端（端口 3001）
```

## 目录结构

```
my-app/
├── packages/
│   ├── shared/src/index.ts    # 第 0 层 — 共享类型
│   ├── backend/src/
│   │   ├── config/env.ts      # 第 1 层 — Zod 验证环境变量
│   │   ├── repository/        # 第 2 层 — 内存 CRUD（可替换为 Prisma）
│   │   ├── service/           # 第 3 层 — 业务逻辑
│   │   └── routes/            # 运行时层 — Express Router 处理器
│   └── frontend/src/
│       └── services/api.ts    # 唯一调用 fetch() 的地方
├── .harness/manifest.json
├── CLAUDE.md
└── AGENTS.md
```

## 共享类型模式

`packages/shared` 是前后端共用类型的唯一事实来源：

```ts
export interface Result<T> {
  ok: true; data: T;
} | {
  ok: false; error: ApiError;
}
```

后端服务返回 `Result<T>`，Express 路由解包它们：

```ts
const result = getUserById(req.params.id);
if (!result.ok) return res.status(result.error.statusCode).json(result.error);
res.json(result.data);
```

## 替换内存存储

仓储层使用内存存储作为零依赖演示。替换为 Prisma：

1. `cd packages/backend && pnpm add @prisma/client`
2. `pnpm add -D prisma && npx prisma init`
3. 用 Prisma 客户端重写 `src/repository/user.repository.ts`

其他层无需更改——服务层和路由层与数据访问实现完全解耦。

## 可用脚本

```bash
pnpm dev              # 前端 + 后端并行运行
pnpm build            # 构建所有包
pnpm test             # 运行所有测试
pnpm lint             # 检查所有包
```
