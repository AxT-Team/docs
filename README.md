# AxT 文档

[docs.axtn.net](https://docs.axtn.net) 的源码与文档内容。这里收录 AxT 社区各项目的官方文档：安装上手、SDK 接入、插件开发、部署运维与 API 参考。

## 文档

| 项目 | 简介 | 文档 |
| --- | --- | --- |
| UAPI | [uapis.cn](https://uapis.cn) 的多语言 SDK、CLI、MCP 与 Agent Skills | [docs.axtn.net/uapi](https://docs.axtn.net/uapi/) |
| AxTBot | 基于 QQ 官方 API 与 FastAPI 的可扩展 Python 机器人框架 | [docs.axtn.net/axtbot](https://docs.axtn.net/axtbot/) |
| ACAgent | 轻量、默认安全的自托管服务器探针与状态页 | [docs.axtn.net/acagent](https://docs.axtn.net/acagent/) |

站点支持全文搜索（`Ctrl K`）和明暗主题。每篇文档都可以在网址后加 `index.md` 取得 Markdown 原文，另有面向 AI 工具的 [llms.txt](https://docs.axtn.net/llms.txt)。

## 参与贡献

发现错误、内容过时或有想补充的地方，欢迎提 [Issue](https://github.com/AxT-Team/docs/issues) 或直接发 Pull Request。

- 文档是 `content/<项目>/` 下的 MDX 文件，每页右侧的「编辑此页」会直接跳到对应文件。
- 提交前请先看[贡献指南](https://docs.axtn.net/community/contributing/)和[写作规范](https://docs.axtn.net/community/writing-guide/)。
- 文档里可以用的提示块、标签页、步骤等组件见[文档组件](https://docs.axtn.net/community/components/)。
- 想把新项目的文档放进来，见[接入新项目](https://docs.axtn.net/community/add-a-project/)。

## 本地预览

需要 Node.js 22 或更高版本。

```sh
npm install
npm run dev      # 开发模式，http://localhost:4321
npm run build    # 构建静态站点到 out/，同时检查站内链接
npm run preview  # 预览构建结果
```

开发模式下搜索要先执行一次 `npm run build` 才有结果。

## 目录结构

| 路径 | 内容 |
| --- | --- |
| `content/` | 各项目的文档，按项目分目录 |
| `site.config.mjs` | 站点信息、项目列表与各项目的侧栏 |
| `src/` | 站点本身：页面、组件与样式（React + Next.js） |
| `scripts/` | 构建后生成 Markdown 原文、llms.txt、分享图 |
| `public/` | 图标、logo 等静态资源 |

## 自行部署

构建产物是纯静态文件，`out/` 目录可以放到任何静态托管服务上。两个可选的环境变量：

| 变量 | 作用 |
| --- | --- |
| `SITE_URL` | 站点地址，用于 sitemap、canonical 与分享图；默认 `https://docs.axtn.net` |
| `STATS_SITE_ID` | 访问统计的站点 ID；不设置则不加载统计脚本 |

## 许可

- 站点代码（`src/`、`scripts/` 与配置文件）以 [MIT](LICENSE) 协议发布。
- 文档内容（`content/`）以 [CC BY 4.0](content/LICENSE) 协议发布，转载或修改请署名并附上原文链接。
- 各项目的名称与 logo 归各自项目所有，不在上述许可范围内；各项目本身的许可见其各自的仓库。
