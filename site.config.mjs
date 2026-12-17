// 站点与项目注册表：新增项目只需在 projects 里加一项，并在 content/<slug>/ 下写文档。
export const site = {
  // 部署时通过环境变量 SITE_URL 覆盖，sitemap / canonical / OG / llms.txt 都依赖它。
  url: process.env.SITE_URL || 'https://docs.example.com',
  name: 'AxT 文档',
  tagline: 'AxT 社区项目官方文档',
  description:
    'UAPI、AxTBot、ACAgent 等 AxT 社区项目的官方文档：安装上手、SDK 接入、插件开发、部署运维与 API 参考，按项目查阅，支持全文搜索。',
  org: 'AxT Team',
  repo: 'https://github.com/AxT-Team/docs',
  editBase: 'https://github.com/AxT-Team/docs/edit/main/',
  locale: 'zh-CN',
};

/** @type {Array<{slug:string,name:string,tagline:string,description:string,icon:string,accent:string,version:string,repo:string,license?:string,note?:string,link?:{label:string,href:string},category:string,language:string,sidebar:any[]}>} */
export const projects = [
  {
    slug: 'uapi',
    name: 'UAPI',
    tagline: 'uapis.cn 官方多语言 SDK、CLI、MCP 与 Agent Skills',
    description:
      'UAPI（uapis.cn）生态接入文档：覆盖 Python、TypeScript、Browser、Go、Rust、Java、C#、PHP、C++ 九种官方 SDK，以及 CLI、MCP Server 与 Agent Skills。',
    icon: 'uapi',
    accent: '#2eae5d',
    // UAPI 是线上服务而非开源项目：不写协议，版本取接口版本，入口指向官网
    version: 'API v1',
    note: '100+ 接口',
    repo: 'https://github.com/orgs/AxT-Team/repositories?q=uapi',
    link: { label: '官网', href: 'https://uapis.cn' },
    category: 'DeveloperApplication',
    language: '9 种语言 SDK',
    sidebar: [
      {
        label: '开始',
        items: ['uapi', 'uapi/getting-started/quickstart', 'uapi/getting-started/auth', 'uapi/getting-started/errors'],
      },
      {
        label: '官方 SDK',
        items: ['uapi/sdks/python', 'uapi/sdks/typescript', 'uapi/sdks/go', 'uapi/sdks/rust', 'uapi/sdks/more'],
      },
      {
        label: 'CLI 与 AI 接入',
        items: ['uapi/guides/cli', 'uapi/guides/mcp', 'uapi/guides/agent-skills'],
      },
      { label: '参考', items: ['uapi/reference/faq'] },
    ],
  },
  {
    slug: 'axtbot',
    name: 'AxTBot',
    tagline: '基于 QQ 官方 API 与 FastAPI 的可扩展 Python 机器人框架',
    description:
      'AxTBot v2.2 是由 AxT 社区维护的 QQ 官方机器人框架，基于 Python 3.11+、FastAPI 与 Webhook 构建，提供装饰器消息分发、会话管理与 PyPI 插件生态。',
    icon: 'axtbot',
    accent: '#7c5cff',
    version: 'v2.2.0+00036',
    repo: 'https://github.com/AxT-Team/AxTBot',
    license: 'AGPL-3.0',
    category: 'DeveloperApplication',
    language: 'Python',
    sidebar: [
      {
        label: '开始',
        items: [
          'axtbot',
          'axtbot/getting-started/installation',
          'axtbot/getting-started/webhook',
          'axtbot/getting-started/configuration',
        ],
      },
      {
        label: '插件开发',
        items: [
          'axtbot/guides/plugin-basics',
          'axtbot/guides/decorators',
          'axtbot/guides/messaging',
          'axtbot/guides/sessions',
        ],
      },
      {
        label: '进阶与生态',
        items: ['axtbot/guides/advanced', 'axtbot/guides/plugin-store'],
      },
      { label: '参考', items: ['axtbot/reference/faq'] },
    ],
  },
  {
    slug: 'acagent',
    name: 'ACAgent',
    tagline: '轻量、默认安全的自托管服务器探针与状态页',
    description:
      'ACAgent 是轻量级自托管服务器探针、可用性监控与公开状态页系统。Agent 常驻内存低于 20 MB 且默认无远程执行面，Server 内嵌前端与 SQLite 单文件运行。',
    icon: 'acagent',
    accent: '#0ea5e9',
    version: 'v1.0.3',
    repo: 'https://github.com/AxT-Team/ACAgent',
    license: 'Apache-2.0',
    category: 'DeveloperApplication',
    language: 'Go',
    sidebar: [
      {
        label: '开始',
        items: [
          'acagent',
          'acagent/getting-started/deploy-server',
          'acagent/getting-started/reverse-proxy',
          'acagent/getting-started/install-agent',
        ],
      },
      {
        label: '配置与运维',
        items: ['acagent/guides/configuration', 'acagent/guides/monitoring', 'acagent/guides/maintenance'],
      },
      {
        label: '安全与插件',
        items: ['acagent/guides/security', 'acagent/guides/plugins-usage', 'acagent/guides/plugins-dev'],
      },
      {
        label: '参考',
        items: ['acagent/reference/architecture', 'acagent/reference/protocol', 'acagent/reference/faq'],
      },
    ],
  },
];

export const community = {
  slug: 'community',
  name: '社区',
  tagline: '贡献指南与文档写作规范',
  icon: 'axt',
  sidebar: [
    { label: '参与社区', items: ['community', 'community/contributing', 'community/add-a-project'] },
    { label: '文档规范', items: ['community/writing-guide', 'community/components'] },
  ],
};

export const projectBySlug = (slug) => projects.find((p) => p.slug === slug);
