import type { MetadataRoute } from 'next';
import { abs } from '@/lib/content.mjs';

export const dynamic = 'force-static';

// 明确允许主流搜索引擎与 AI 爬虫抓取（GEO）。
const aiBots = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'PerplexityBot',
  'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bytespider', 'CCBot', 'Amazonbot', 'DuckAssistBot',
  'meta-externalagent', 'Baiduspider', 'YisouSpider', 'Sogou web spider', '360Spider',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: '/pagefind/' }, { userAgent: aiBots, allow: '/' }],
    sitemap: abs('/sitemap.xml'),
  };
}
