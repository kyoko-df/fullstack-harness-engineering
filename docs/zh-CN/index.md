---
layout: home

hero:
  name: "Harness Engineering"
  text: "AI 原生的全栈脚手架"
  tagline: 在几分钟内完成上下文工程、架构约束和熵管理的配置——而非数周。
  actions:
    - theme: brand
      text: 快速开始
      link: /zh-CN/guide/getting-started
    - theme: alt
      text: 查看 GitHub
      link: https://github.com/your-org/fullstack-harness-engineering

features:
  - icon: 🧭
    title: 上下文工程
    details: 自动生成 CLAUDE.md 和 AGENTS.md，为 AI 代理提供精准的代码库上下文——层级图谱、开发约定和跨仓库规则。

  - icon: 🏛️
    title: 架构约束
    details: 自定义 ESLint 规则（no-layer-violation、no-raw-env）和 ArchUnit 风格的结构测试，在每次提交时强制执行层级边界。

  - icon: 🌡️
    title: 熵管理
    details: 内置脚本检查文档一致性、扫描死代码并强制命名约定——随着代码库增长保持低熵状态。

  - icon: ⚡
    title: 零配置启动
    details: 只需一条命令。CLI 自动检测你的技术栈，将现有目录映射到 harness 层级，并自动生成所有配置文件。

  - icon: 🔗
    title: 多仓库支持
    details: 前后端分离仓库的联邦 Harness 模式——每个仓库在 .harness/manifest.json 中声明其角色、层级和契约。

  - icon: 🤖
    title: Claude Code + Codex
    details: 开箱即用地原生支持 Claude Code（CLAUDE.md）和 OpenAI Codex（AGENTS.md）两种代理。
---
