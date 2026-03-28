# CLI 参考

## 安装

```bash
# 一次性使用（推荐）
npx create-harness@latest

# 全局安装
npm install -g create-harness
pnpm add -g create-harness
```

## 命令

### `create-harness`（默认）

从模板创建新项目的交互向导。

```bash
npx create-harness@latest
# 或
npx create-harness@latest create [project-name]
```

**参数：**

| 参数 | 描述 |
|------|------|
| `[project-name]` | 可选。跳过项目名称询问。|

**流程：**

1. 询问项目名称（如未提供）
2. 询问选择模板
3. 将模板复制到 `<project-name>/` 目录
4. 打印后续步骤

---

### `create-harness inject`

将 Harness Engineering **注入到现有**项目中。

```bash
npx create-harness@latest inject
```

**功能：**

1. 自动检测框架、语言和包管理器
2. 询问：
   - 项目角色（`fullstack` / `frontend` / `backend` / `contract`）
   - AI 代理（`claude` / `codex` / `both`）
   - 要启用的 harness 支柱
   - CI 平台（`github-actions` / `gitlab-ci` / `none`）
   - 层级到目录的映射（预填检测到的路径）
3. 生成上下文文件：`CLAUDE.md`、`AGENTS.md`、`docs/MAP.md`
4. 生成 CI 工作流文件
5. 写入 `.harness/manifest.json`

---

## 生成的文件

| 文件 | 描述 |
|------|------|
| `CLAUDE.md` | Claude Code 代理上下文文件 |
| `AGENTS.md` | OpenAI Codex 代理上下文文件 |
| `docs/MAP.md` | 活文档代码库地图 |
| `.github/workflows/harness.yml` | GitHub Actions CI 工作流 |
| `.harness/manifest.json` | 机器可读的 harness 配置 |

## 环境要求

| 要求 | 版本 |
|------|------|
| Node.js | >= 18.0.0 |
| pnpm | >= 9.0.0 |
