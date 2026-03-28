# 什么是 Harness Engineering？

Harness Engineering 是 OpenAI 提出的一种范式，旨在随着代码库规模增长，保持 AI 辅助开发的可维护性。它定义了三大支柱，协同工作，为 AI 代理提供所需上下文、约束其不违反架构规则，并防止随时间积累的熵增。

## 三大支柱

### 🧭 上下文工程（Context Engineering）

> *"在代理上路之前，给它一张精准的地图。"*

上下文工程是编写和维护结构化文档的实践，AI 代理在触碰代码之前会先读取这些文档。没有它，代理每次任务都会从头发明架构，偏离团队意图。

**产出物：**
- `CLAUDE.md` — 面向 Claude Code 代理
- `AGENTS.md` — 面向 OpenAI Codex 代理
- `docs/MAP.md` — 活文档代码库地图：层级、文件、约定

这些文件回答了：*存在哪些层级？什么可以导入什么？功能 X 在哪里？命名约定是什么？*

---

### 🏛️ 架构约束（Architectural Constraints）

> *"不只是记录规则——要强制执行它们。"*

架构约束是机器可检查的边界，防止代理（和人类）跨越禁止的层级边界导入、在配置层之外访问原始环境变量，或跨层泄漏类型。

**产出物：**
- 自定义 ESLint 规则（`eslint-plugin-harness`）
- ArchUnit 风格结构测试（`@harness/structural-tests`）
- 每次 PR 的 CI 强制执行

---

### 🌡️ 熵管理（Entropy Management）

> *"测量并减少随时间积累的代码库漂移。"*

熵管理是定期运行检查的实践，用于检测代码库何时偏离其预期结构：死代码导出、未记录的目录、命名约定违规或过时的跨仓库契约。

**产出物：**
- `scripts/entropy/doc-consistency.ts` — 检查 `docs/MAP.md` 与实际目录是否一致
- `scripts/entropy/dead-code-scanner.ts` — 检测未使用的导出
- `scripts/entropy/naming-convention.ts` — 强制文件命名规则
- 当漂移超过阈值时失败的 CI 熵门控

---

## 为什么重要

没有 harness engineering，AI 辅助的代码库往往会：

1. **积累架构债务** — 每次代理会话随意导入，逐渐消融层级边界。
2. **丢失上下文** — 代理重新发明其他地方已有的约定，造成不一致。
3. **悄悄漂移** — 死代码和过时文档在人工审查周期之间不断堆积。

Harness Engineering 让这些问题变得可见且可自动强制执行。

## `create-harness` 如何帮助

`create-harness` CLI 自动化整个配置过程：

```bash
# 新项目
npx create-harness@latest

# 注入到现有项目
npx create-harness@latest inject
```

它检测你的框架，将现有目录映射到 harness 层级，并在一分钟内生成所有三个支柱的配置文件。
