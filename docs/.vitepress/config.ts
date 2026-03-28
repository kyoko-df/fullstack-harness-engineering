import { defineConfig } from 'vitepress';

export default defineConfig({
  title: 'Harness Engineering',
  description: 'CLI scaffold & toolkit to bootstrap Harness Engineering for fullstack projects',
  base: '/',
  cleanUrls: true,
  ignoreDeadLinks: [/^http:\/\/localhost/],

  head: [['link', { rel: 'icon', href: '/favicon.svg' }]],

  locales: {
    root: {
      label: 'English',
      lang: 'en',
    },
    'zh-CN': {
      label: '简体中文',
      lang: 'zh-CN',
      themeConfig: {
        nav: [
          { text: '指南', link: '/zh-CN/guide/what-is-harness' },
          { text: 'CLI 参考', link: '/zh-CN/reference/cli' },
          { text: '模板', link: '/zh-CN/templates/overview' },
        ],
        sidebar: {
          '/zh-CN/guide/': [
            {
              text: '简介',
              items: [
                { text: '什么是 Harness Engineering', link: '/zh-CN/guide/what-is-harness' },
                { text: '快速开始', link: '/zh-CN/guide/getting-started' },
                { text: '核心概念', link: '/zh-CN/guide/concepts' },
                { text: '多仓库支持', link: '/zh-CN/guide/multi-repo' },
              ],
            },
          ],
          '/zh-CN/reference/': [
            {
              text: '参考',
              items: [{ text: 'CLI 命令', link: '/zh-CN/reference/cli' }],
            },
          ],
          '/zh-CN/templates/': [
            {
              text: '模板',
              items: [
                { text: '概览', link: '/zh-CN/templates/overview' },
                { text: 'Next.js 全栈', link: '/zh-CN/templates/nextjs-fullstack' },
                { text: 'React + Node.js', link: '/zh-CN/templates/react-node' },
              ],
            },
          ],
        },
      },
    },
  },

  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Harness Engineering',

    nav: [
      { text: 'Guide', link: '/guide/what-is-harness' },
      { text: 'CLI Reference', link: '/reference/cli' },
      { text: 'Templates', link: '/templates/overview' },
      {
        text: 'GitHub',
        link: 'https://github.com/your-org/fullstack-harness-engineering',
      },
    ],

    sidebar: {
      '/guide/': [
        {
          text: 'Introduction',
          items: [
            { text: 'What is Harness Engineering?', link: '/guide/what-is-harness' },
            { text: 'Getting Started', link: '/guide/getting-started' },
            { text: 'Core Concepts', link: '/guide/concepts' },
            { text: 'Multi-Repo Support', link: '/guide/multi-repo' },
          ],
        },
        {
          text: 'Pillars',
          items: [
            { text: 'Context Engineering', link: '/guide/context-engineering' },
            { text: 'Architectural Constraints', link: '/guide/architectural-constraints' },
            { text: 'Entropy Management', link: '/guide/entropy-management' },
          ],
        },
      ],
      '/reference/': [
        {
          text: 'Reference',
          items: [{ text: 'CLI Commands', link: '/reference/cli' }],
        },
      ],
      '/templates/': [
        {
          text: 'Templates',
          items: [
            { text: 'Overview', link: '/templates/overview' },
            { text: 'Next.js Fullstack', link: '/templates/nextjs-fullstack' },
            { text: 'React + Node.js', link: '/templates/react-node' },
          ],
        },
      ],
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/your-org/fullstack-harness-engineering' },
    ],

    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2026 Harness Engineering Contributors',
    },

    search: {
      provider: 'local',
    },

    editLink: {
      pattern:
        'https://github.com/your-org/fullstack-harness-engineering/edit/main/docs/:path',
      text: 'Edit this page on GitHub',
    },
  },
});
