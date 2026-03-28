# 快速开始

## 前置要求

- Node.js >= 18
- pnpm >= 9（`npm install -g pnpm`）

## 方案 A：新建项目

运行交互式向导：

```bash
npx create-harness@latest
```

你将被询问：

1. **项目名称** — 用于创建新目录
2. **模板** — Next.js 全栈 或 React + Node.js

CLI 复制模板、配置 `.harness/manifest.json`，并打印后续步骤。

```
✅ 项目已就绪！

  后续步骤：

    cd my-app
    pnpm install
    cp .env.example .env   # 设置 DATABASE_URL
    pnpm db:generate
    pnpm dev
```

## 方案 B：注入到现有项目

如果你已有项目并想添加 Harness Engineering：

```bash
cd my-existing-project
npx create-harness@latest inject
```

`inject` 命令会：

1. **自动检测**你的框架、语言和包管理器
2. **交互询问**项目角色、AI 代理偏好、CI 平台和层级映射
3. **生成** `CLAUDE.md`、`AGENTS.md`、`docs/MAP.md` 和 CI 工作流文件
4. **写入** `.harness/manifest.json` 记录你的配置

## 验证配置

配置完成后运行：

```bash
pnpm lint          # 检查架构约束
pnpm test          # 运行单元测试 + 结构测试
pnpm entropy:check # 检查文档一致性和命名规范
```

## 下一步

- 阅读[核心概念](/zh-CN/guide/concepts)了解层级模型
- 浏览 [CLI 参考](/zh-CN/reference/cli)了解所有可用命令
- 查看[模板](/zh-CN/templates/overview)了解每个脚手架提供的内容
