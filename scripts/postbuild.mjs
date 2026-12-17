// 构建后处理：每页 Markdown 原文、llms.txt 系列、分享卡片图，以及站内死链检查。
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { site, projects } from '../site.config.mjs';
import { abs, getDocs, resolveSection, sections, toPlainMarkdown } from '../src/lib/content.mjs';

const OUT = path.join(process.cwd(), 'out');
const docs = getDocs();
const write = async (rel, data) => {
  const file = path.join(OUT, rel);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, data);
};

// ---------- Markdown 原文 ----------
for (const doc of docs) await write(`${doc.id}/index.md`, toPlainMarkdown(doc));

// ---------- llms.txt ----------
const ordered = sections.flatMap((s) => s.sidebar.flatMap((g) => g.items.map((id) => ({ section: s, group: g.label, doc: docs.find((d) => d.id === id) })))).filter((x) => x.doc);
const intro = [
  `# ${site.name}`,
  '',
  `> ${site.description}`,
  '',
  '本站按项目组织文档，每个项目有独立路径：',
  '',
  ...projects.map((p) => `- \`/${p.slug}/\`：${p.name} — ${p.description}`),
  '',
  '每个文档页面的 Markdown 原文可通过在页面 URL 后追加 `index.md` 获取（例如 `/uapi/getting-started/quickstart/index.md`）。',
  '',
];
const index = [...intro];
for (const s of sections) {
  index.push(`## ${s.name}`, '');
  for (const x of ordered.filter((o) => o.section === s)) {
    index.push(`- [${x.doc.title}](${abs(`/${x.doc.id}/index.md`)})${x.doc.description ? `：${x.doc.description}` : ''}`);
  }
  index.push('');
}
index.push('## 可选', '', `- [完整文档](${abs('/llms-full.txt')})：全部页面合并为一个文件`, `- [精简文档](${abs('/llms-small.txt')})：只含各项目的上手与指南`, '');
const bundle = (list) => [...intro, ...list.map((x) => `---\n\n<!-- ${abs(`/${x.doc.id}/`)} -->\n\n${toPlainMarkdown(x.doc)}`)].join('\n');
await write('llms.txt', index.join('\n'));
await write('llms-full.txt', bundle(ordered));
await write('llms-small.txt', bundle(ordered.filter((x) => x.section.project && x.group !== '参考')));

// ---------- 分享卡片图 ----------
const require = createRequire(import.meta.url);
const font = (f) => fs.readFile(require.resolve(`@fontsource/noto-sans-sc/files/${f}`));
const [l4, l7, c4, c7] = await Promise.all([
  font('noto-sans-sc-latin-400-normal.woff'), font('noto-sans-sc-latin-700-normal.woff'),
  font('noto-sans-sc-chinese-simplified-400-normal.woff'), font('noto-sans-sc-chinese-simplified-700-normal.woff'),
]);
const fonts = [
  { name: 'Noto', data: l4, weight: 400, style: 'normal' }, { name: 'Noto', data: l7, weight: 700, style: 'normal' },
  { name: 'Noto SC', data: c4, weight: 400, style: 'normal' }, { name: 'Noto SC', data: c7, weight: 700, style: 'normal' },
];
const logo = `data:image/svg+xml;base64,${(await fs.readFile(new URL('../public/logo.svg', import.meta.url))).toString('base64')}`;
const h = (style, children) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });

async function og(id, title, description) {
  const section = id ? resolveSection(id) : undefined;
  const tree = h(
    { width: 1200, height: 630, flexDirection: 'column', justifyContent: 'space-between', padding: '72px 80px', backgroundColor: '#0a0a0a', color: '#ededed', fontFamily: 'Noto, Noto SC' },
    [
      h({ alignItems: 'center', fontSize: 30, color: '#a1a1a1' }, [
        { type: 'img', props: { src: logo, width: 44, height: 44, style: { marginRight: 18 } } },
        h({ color: '#ededed', fontWeight: 700 }, site.name),
        ...(section ? [h({ margin: '0 16px', color: '#454545' }, '/'), h({}, section.name)] : []),
      ]),
      h({ flexDirection: 'column' }, [
        h({ fontSize: title.length > 16 ? 68 : 84, fontWeight: 700, lineHeight: 1.2, letterSpacing: '-0.03em', color: '#ffffff' }, title),
        h({ marginTop: 28, fontSize: 32, lineHeight: 1.55, color: '#8f8f8f' }, (description || '').slice(0, 70)),
      ]),
      h({ justifyContent: 'space-between', fontSize: 26, color: '#666666', borderTop: '1px solid #242424', paddingTop: 28 }, [
        h({}, new URL(site.url).host + (id ? `/${id}/` : '')),
        h({}, section?.project ? `${section.project.version} · ${section.project.license ?? section.project.note}` : ''),
      ]),
    ],
  );
  const svg = await satori(tree, { width: 1200, height: 630, fonts });
  await write(`og/${id || 'index'}.png`, new Resvg(svg).render().asPng());
}
await og('', site.tagline, site.description);
await Promise.all(docs.map((d) => og(d.id, d.title, d.description || resolveSection(d.id)?.project?.description)));

// ---------- 站内死链检查 ----------
async function htmlFiles(dir) {
  const out = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    if (e.name === '_next' || e.name === 'pagefind') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await htmlFiles(p)));
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}
const exists = (p) => fs.access(p).then(() => true, () => false);
const broken = [];
for (const file of await htmlFiles(OUT)) {
  const html = await fs.readFile(file, 'utf8');
  for (const [, href] of html.matchAll(/<a\b[^>]*\shref="(\/[^"#?]*)(?:[#?][^"]*)?"/g)) {
    if (href.startsWith('/_next/')) continue;
    const target = path.join(OUT, decodeURI(href));
    if (!(await exists(href.endsWith('/') ? path.join(target, 'index.html') : target))) broken.push(`${path.relative(OUT, file)} → ${href}`);
  }
}
if (broken.length) {
  console.error(`发现 ${broken.length} 个站内死链：\n` + [...new Set(broken)].join('\n'));
  process.exit(1);
}
console.log(`postbuild: ${docs.length} 篇 Markdown、llms.txt、${docs.length + 1} 张分享图，站内链接检查通过`);
