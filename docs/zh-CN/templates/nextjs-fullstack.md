# Next.js 全栈模板

## 概览

一个生产就绪的 Next.js 15 App Router 项目，具有严格的分层架构、Prisma ORM，并预配置了所有三个 Harness Engineering 支柱。

## 快速开始

```bash
npx create-harness@latest my-app
# 选择：Next.js 全栈

cd my-app
pnpm install
cp .env.example .env        # 填写 DATABASE_URL
pnpm db:generate            # 生成 Prisma 客户端
pnpm db:push                # 推送 schema 到数据库
pnpm dev                    # http://localhost:3000
```

## 目录结构

```
my-app/
├── prisma/
│   └── schema.prisma          # User + Post 模型
├── src/
│   ├── types/index.ts         # 第 0 层 — 共享 TS 接口
│   ├── config/
│   │   ├── env.ts             # 第 1 层 — Zod 验证环境变量（唯一 process.env 访问点）
│   │   └── db.ts              # 第 1 层 — Prisma 客户端单例
│   ├── repository/            # 第 2 层 — Prisma CRUD
│   ├── service/               # 第 3 层 — 业务逻辑
│   └── app/api/               # 运行时层 — Next.js Route Handlers
├── scripts/entropy/           # 四个熵检查脚本
├── docs/MAP.md
├── .harness/manifest.json
├── CLAUDE.md
└── AGENTS.md
```

## 层级规则

| 来源 ↓ / 目标 → | types | config | repository | service | runtime | ui |
|--------------|-------|--------|------------|---------|---------|-----|
| **config** | ✅ | — | ❌ | ❌ | ❌ | ❌ |
| **repository** | ✅ | ✅ | — | ❌ | ❌ | ❌ |
| **service** | ✅ | ✅ | ✅ | — | ❌ | ❌ |
| **runtime** | ✅ | ✅ | ✅ | ✅ | — | ❌ |
| **ui** | ✅ | ❌ | ❌ | ✅ | ❌ | — |

✅ = 允许 · ❌ = ESLint 错误

## 可用脚本

```bash
pnpm dev              # Next.js 开发服务器
pnpm build            # 生产构建
pnpm lint             # ESLint 含 harness 规则
pnpm test             # Vitest（单元 + 结构）
pnpm db:generate      # prisma generate
pnpm db:push          # prisma db push
pnpm entropy:check    # 运行所有熵脚本
```
