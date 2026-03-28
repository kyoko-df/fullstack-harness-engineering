# 多仓库支持

许多团队将前端和后端分成独立的 Git 仓库。Harness Engineering 通过**联邦 Harness**支持这种场景——每个仓库声明自己的 manifest 和角色，CLI 自动配置跨仓库上下文。

## 架构

```
frontend-repo/               backend-repo/
├── .harness/                ├── .harness/
│   └── manifest.json        │   └── manifest.json
│       role: frontend       │       role: backend
│       peers:               │       contracts:
│         - backend-repo     │         - openapi/users.yaml
├── CLAUDE.md  ←─────────────┤── CLAUDE.md
│   （包含系统上下文         │   （包含系统上下文
│    含 API 契约 URL）        │    含前端对等信息）
```

## 角色

在 `.harness/manifest.json` 中将 `role` 设置为以下之一：

| 角色 | 描述 |
|------|------|
| `frontend` | React、Vue 等 UI——消费后端契约 |
| `backend` | API 服务器——发布契约 |
| `contract` | 专用契约仓库（OpenAPI 规范、proto 文件）|
| `fullstack` | 包含前后端的单仓库 |

## 配置联邦对

### 步骤 1 — 后端仓库

```bash
cd my-backend
npx create-harness@latest inject
# ? 项目角色: → 后端 API
# ? 对等仓库: （留空——前端将指向这里）
```

### 步骤 2 — 前端仓库

```bash
cd my-frontend
npx create-harness@latest inject
# ? 项目角色: → 前端
# ? 对等仓库: → my-backend（git URL）
# ? 契约来源: → ../my-backend/openapi/users.yaml
```

### 生成内容

前端 `CLAUDE.md` 会增加**系统上下文**章节：

```markdown
## 系统上下文

**角色**：前端（React + Vite）
**对等仓库**：backend-api（../my-backend）

### 跨仓库规则
- API 类型来自 `../my-backend/openapi/users.yaml`——绝不手写
- 只有 `src/services/api.ts` 可以调用后端——不要在组件中直接 fetch()
- 如果后端契约变化，更新 `src/services/api.ts` 并运行 `pnpm generate:types`
```

## 多仓库熵脚本

在 CI 中添加跨仓库熵检查：

```bash
# 检查生成的类型是否与 OpenAPI 规范同步
pnpm entropy:contract-drift

# 检测后端声明但前端从未调用的 API 端点
pnpm entropy:dead-api-scanner

# 验证仓库间所有契约类型的一致性
pnpm entropy:type-consistency
```
