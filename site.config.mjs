// 站点与项目注册表：新增项目只需在 projects 里加一项，并在 content/<slug>/ 下写文档。
export const site = {
  // 部署时通过环境变量 SITE_URL 覆盖，sitemap / canonical / OG / llms.txt 都依赖它。
  url: process.env.SITE_URL || 'https://docs.example.com',
  name: 'AxT 文档',
  tagline: '社区开源项目的统一文档中心',
  description:
    '社区开源项目的统一文档中心：按项目组织的快速上手、指南与 API 参考，全文搜索，移动端友好，并为搜索引擎与 AI 助手优化。',
  org: 'AxT Team',
  repo: 'https://github.com/AxT-Team/docs',
  editBase: 'https://github.com/AxT-Team/docs/edit/main/',
  locale: 'zh-CN',
};

/** @type {Array<{slug:string,name:string,tagline:string,description:string,icon:string,accent:string,version:string,repo:string,license:string,category:string,language:string,sidebar:any[]}>} */
export const projects = [
  {
    slug: 'aurora',
    name: 'Aurora',
    tagline: '轻量、可访问的 Web 组件库',
    description: 'Aurora 是一套基于 Web Components 的轻量 UI 组件库，零运行时依赖，内置无障碍与暗色模式支持。',
    icon: 'puzzle',
    accent: '#7c5cff',
    version: 'v2.4.0',
    repo: 'https://github.com/your-org/aurora',
    license: 'MIT',
    category: 'DeveloperApplication',
    language: 'TypeScript',
    sidebar: [
      { label: '开始', items: ['aurora', 'aurora/getting-started/installation', 'aurora/getting-started/quick-start'] },
      { label: '指南', items: ['aurora/guides/theming', 'aurora/guides/accessibility'] },
      { label: '参考', items: ['aurora/reference/components', 'aurora/reference/changelog'] },
    ],
  },
  {
    slug: 'nimbus',
    name: 'Nimbus',
    tagline: '面向团队的命令行部署工具',
    description: 'Nimbus 是一个用 Rust 编写的命令行部署工具，用一份声明式配置完成构建、发布与回滚。',
    icon: 'rocket',
    accent: '#0ea5e9',
    version: 'v1.9.2',
    repo: 'https://github.com/your-org/nimbus',
    license: 'Apache-2.0',
    category: 'DeveloperApplication',
    language: 'Rust',
    sidebar: [
      { label: '开始', items: ['nimbus', 'nimbus/getting-started/installation', 'nimbus/getting-started/first-deploy'] },
      { label: '指南', items: ['nimbus/guides/configuration', 'nimbus/guides/ci'] },
      { label: '参考', items: ['nimbus/reference/cli', 'nimbus/reference/faq'] },
    ],
  },
  {
    slug: 'tidal',
    name: 'Tidal',
    tagline: '本地优先的数据同步引擎',
    description: 'Tidal 是一个本地优先（local-first）的数据同步引擎，基于 CRDT 实现离线可用与多端实时协作。',
    icon: 'shuffle',
    accent: '#10b981',
    version: 'v0.8.1',
    repo: 'https://github.com/your-org/tidal',
    license: 'MIT',
    category: 'DeveloperApplication',
    language: 'Go',
    sidebar: [
      { label: '开始', items: ['tidal', 'tidal/getting-started/installation', 'tidal/getting-started/core-concepts'] },
      { label: '指南', items: ['tidal/guides/conflict-resolution', 'tidal/guides/self-hosting'] },
      { label: '参考', items: ['tidal/reference/api', 'tidal/reference/faq'] },
    ],
  },
];

export const community = {
  slug: 'community',
  name: '社区',
  tagline: '贡献指南与文档写作规范',
  icon: 'heart',
  sidebar: [
    { label: '参与社区', items: ['community', 'community/contributing', 'community/add-a-project'] },
    { label: '文档规范', items: ['community/writing-guide', 'community/components'] },
  ],
};

export const projectBySlug = (slug) => projects.find((p) => p.slug === slug);
