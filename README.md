# AxT 文档站

AxT 社区项目官方文档站。React 19 + [Next.js](https://nextjs.org) App Router，构建时预渲染成纯静态 HTML（`output: 'export'`），布局、导航、搜索面板与文档组件都是本仓库自己的代码。

## 开发

```sh
npm install
npm run dev      # http://localhost:4321（搜索需要先 build 一次）
npm run build    # 输出到 out/：静态页面、Markdown 原文、llms.txt、分享图、搜索索引，并校验站内链接
npm run preview  # 预览 out/
npm run check    # 类型检查
```

需要 Node.js 22+。部署时设置环境变量 `SITE_URL`（如 `https://docs.example.org`），canonical、sitemap、分享图与 llms.txt 都依赖它。设置 `STATS_SITE_ID` 后会加载 stats.axtn.net 的访问统计脚本，不设置则不加载。`out/` 可以放到任何静态托管上。

## 结构

| 路径 | 作用 |
| --- | --- |
| `site.config.mjs` | 站点信息与**项目注册表**（路径、侧栏、版本、仓库） |
| `content/<项目>/` | 各项目的 MDX 文档，`index.mdx` 是项目首页 |
| `src/app/` | 路由：首页、文档页 `[...slug]`、`robots.txt`、`sitemap.xml`、全局样式 |
| `src/components/` | 顶栏、侧栏、页内目录、搜索面板、主题切换 |
| `src/components/mdx.tsx` | 文档内可用的组件：`Aside`、`Tabs`、`Steps`、`Card`、`FileTree` 等 |
| `src/lib/content.mjs` | 读取文档、生成每页的 JSON-LD |
| `src/lib/mdx.tsx` | MDX 编译：代码高亮、标题锚点与目录、表格容器 |
| `scripts/postbuild.mjs` | 每页 Markdown 原文、`llms*.txt`、分享卡片图、死链检查 |

## 新增项目

1. 在 `site.config.mjs` 的 `projects` 中加一项。
2. 在 `content/<slug>/` 下写文档。

顶栏标签、侧栏、首页卡片、分享图、结构化数据与 `llms.txt` 条目会自动生成。

## SEO / GEO

- `sitemap.xml`、`robots.txt`（含 AI 爬虫白名单）、canonical、Open Graph / Twitter 卡片、每页分享图
- JSON-LD：TechArticle、BreadcrumbList、SoftwareSourceCode；frontmatter 的 `faq` 字段生成 FAQPage
- `llms.txt`、`llms-full.txt`、`llms-small.txt`
- 每页 `index.md` 原文与 `<link rel="alternate" type="text/markdown">`
