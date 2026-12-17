import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import matter from 'gray-matter';
import { site, projects, community } from '../../site.config.mjs';

const ROOT = path.join(process.cwd(), 'content');

/**
 * @typedef {{ id: string, file: string, title: string, description?: string, keywords?: string[],
 *   faq?: { q: string, a: string }[], body: string, updated?: string }} Doc
 */

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : /\.mdx?$/.test(e.name) ? [p] : [];
  });
}

function lastUpdated(file) {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', file], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return out || undefined;
  } catch {
    return undefined;
  }
}

/** @type {Doc[] | undefined} */
let cache;

/** 读取 content/ 下的全部文档。id 形如 `acagent/guides/security`，目录的 index.mdx 对应目录本身。 */
export function getDocs() {
  if (cache && process.env.NODE_ENV === 'production') return cache;
  /** @type {Doc[]} */
  const docs = walk(ROOT).map((file) => {
    const rel = path.relative(ROOT, file).split(path.sep).join('/');
    const id = rel.replace(/\.mdx?$/, '').replace(/(^|\/)index$/, '');
    const { data, content } = matter(fs.readFileSync(file, 'utf8'));
    if (!data.title) throw new Error(`${rel} 缺少 title`);
    return { id, file: `content/${rel}`, body: content, updated: lastUpdated(file), ...data };
  });
  cache = docs;
  return docs;
}

export const getDoc = (id) => getDocs().find((d) => d.id === id);

export const sections = [
  ...projects.map((p) => ({ slug: p.slug, name: p.name, tagline: p.tagline, icon: p.icon, sidebar: p.sidebar, project: p })),
  { slug: community.slug, name: community.name, tagline: community.tagline, icon: community.icon, sidebar: community.sidebar, project: undefined },
];

export const abs = (p) => new URL(p, site.url).href;

/** 根据页面 id 解析所属项目。 */
export const resolveSection = (id) => sections.find((s) => s.slug === id.split('/')[0]);

export const groupLabel = (id, sidebar) => sidebar.find((g) => g.items.includes(id) && g.items[0] !== id)?.label;

/** 侧栏顺序下的上一篇 / 下一篇。 */
export function siblings(id) {
  const section = resolveSection(id);
  const flat = section ? section.sidebar.flatMap((g) => g.items) : [];
  const i = flat.indexOf(id);
  const link = (x) => (x ? { href: `/${x}/`, title: getDoc(x)?.title ?? x } : undefined);
  return { prev: link(flat[i - 1]), next: link(flat[i + 1]) };
}

export const docCount = (slug) => getDocs().filter((d) => d.id === slug || d.id.startsWith(slug + '/')).length;

/** 中英文混排的阅读时间估算：中文 400 字/分钟，英文 220 词/分钟。 */
export function readingTime(body = '') {
  const text = body.replace(/```[\s\S]*?```/g, ' ').replace(/<[^>]+>/g, ' ');
  const cjk = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  const words = (text.replace(/[\u4e00-\u9fff]/g, ' ').match(/[A-Za-z0-9_]+/g) || []).length;
  return Math.max(1, Math.round(cjk / 400 + words / 220));
}

/** 适合 AI 读取的 Markdown 原文。 */
export function toPlainMarkdown(doc) {
  const body = doc.body.replace(/\n{3,}/g, '\n\n').trim();
  return `# ${doc.title}\n\n${doc.description ? `> ${doc.description}\n\n` : ''}${body}\n`;
}

export function pageTitle(doc) {
  const section = resolveSection(doc.id);
  return section && doc.title !== section.name ? `${doc.title} · ${section.name} | ${site.name}` : `${doc.title} | ${site.name}`;
}

/** 每页的 JSON-LD @graph。 */
export function jsonLd(doc) {
  const org = { '@type': 'Organization', '@id': abs('/#org'), name: site.org, url: abs('/'), logo: abs('/icon-512.png') };
  const website = {
    '@type': 'WebSite', '@id': abs('/#website'), url: abs('/'), name: site.name, description: site.description,
    inLanguage: site.locale, publisher: { '@id': abs('/#org') },
  };
  const graph = [org, website];
  const section = doc && resolveSection(doc.id);
  if (doc && section) {
    const url = abs(`/${doc.id}/`);
    const description = doc.description || section.project?.description || site.description;
    const crumbs = [{ name: site.name, item: abs('/') }, { name: section.name, item: abs(`/${section.slug}/`) }];
    if (doc.id !== section.slug) crumbs.push({ name: doc.title, item: url });
    graph.push({
      '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
      itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.item })),
    });
    const p = section.project;
    if (p) {
      graph.push({
        '@id': abs(`/${p.slug}/#software`), name: p.name, description: p.description, url: abs(`/${p.slug}/`),
        ...(p.license
          ? {
              '@type': 'SoftwareSourceCode', codeRepository: p.repo, programmingLanguage: p.language,
              license: `https://spdx.org/licenses/${p.license}.html`, version: p.version.replace(/^v/, ''),
            }
          : { '@type': 'WebAPI', provider: { '@type': 'Organization', name: p.name, url: p.link?.href }, documentation: abs(`/${p.slug}/`) }),
      });
    }
    const group = groupLabel(doc.id, section.sidebar);
    graph.push({
      '@type': 'TechArticle', '@id': `${url}#article`, headline: doc.title, description, url, mainEntityOfPage: url,
      inLanguage: site.locale, image: abs(`/og/${doc.id}.png`), isPartOf: { '@id': abs('/#website') },
      publisher: { '@id': abs('/#org') }, author: { '@id': abs('/#org') },
      ...(p ? { about: { '@id': abs(`/${p.slug}/#software`) } } : {}),
      ...(group ? { articleSection: group } : {}),
      ...(doc.keywords?.length ? { keywords: doc.keywords.join(', ') } : {}),
      ...(doc.updated ? { dateModified: doc.updated } : {}),
    });
    if (doc.faq?.length) {
      graph.push({
        '@type': 'FAQPage', '@id': `${url}#faq`,
        mainEntity: doc.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      });
    }
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}
