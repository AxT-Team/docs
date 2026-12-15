import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUp, Clock, Copy, FileText, Pencil } from 'lucide-react';
import { site } from '@site';
import { abs, getDoc, getDocs, groupLabel, jsonLd, pageTitle, readingTime, resolveSection, siblings } from '@/lib/content.mjs';
import { renderMdx } from '@/lib/mdx';
import { Sidebar } from '@/components/Sidebar';
import { Toc } from '@/components/Toc';

type Props = { params: Promise<{ slug: string[] }> };

export const dynamicParams = false;
export const generateStaticParams = () => getDocs().map((d) => ({ slug: d.id.split('/') }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const doc = getDoc((await params).slug.join('/'));
  if (!doc) return {};
  const section = resolveSection(doc.id);
  const description = doc.description || section?.project?.description || site.description;
  const url = `/${doc.id}/`;
  return {
    title: pageTitle(doc),
    description,
    keywords: doc.keywords,
    alternates: { canonical: url, types: { 'text/markdown': abs(`${url}index.md`), 'text/plain': [{ url: '/llms.txt', title: 'llms.txt' }] } },
    openGraph: {
      type: 'article', title: doc.title, description, url, modifiedTime: doc.updated,
      images: [{ url: abs(`/og/${doc.id}.png`), width: 1200, height: 630, alt: doc.title }],
    },
  };
}

export default async function DocPage({ params }: Props) {
  const doc = getDoc((await params).slug.join('/'));
  const section = doc && resolveSection(doc.id);
  if (!doc || !section) notFound();
  const { content, toc } = await renderMdx(doc.body);
  const group = groupLabel(doc.id, section.sidebar);
  const { prev, next } = siblings(doc.id);
  const md = `/${doc.id}/index.md`;
  const edit = site.editBase + doc.file;

  const actions = (
    <>
      <button type="button" data-copy-md={md}><Copy size={14} aria-hidden="true" /><span data-label>复制为 Markdown</span></button>
      <a href={md} target="_blank" rel="noopener"><FileText size={14} aria-hidden="true" />查看 Markdown 原文</a>
      <a href={edit} rel="noopener"><Pencil size={14} aria-hidden="true" />编辑此页</a>
    </>
  );

  return (
    <div className="shell docs">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(doc) }} />
      <Sidebar id={doc.id} />

      <main className="main">
        <article data-pagefind-body>
          <header className="page-head">
            <nav className="crumbs" aria-label="面包屑导航" data-pagefind-ignore>
              <ol>
                <li><Link href="/">文档</Link></li>
                <li>{doc.id === section.slug ? <span aria-current="page">{section.name}</span> : <Link href={`/${section.slug}/`}>{section.name}</Link>}</li>
                {group && <li><span>{group}</span></li>}
              </ol>
            </nav>
            <h1 id="_top" data-pagefind-meta="title">{doc.title}</h1>
            {doc.description && <p className="lead">{doc.description}</p>}
            <div className="page-meta" data-pagefind-ignore>
              <span><Clock size={14} aria-hidden="true" />约 {readingTime(doc.body)} 分钟读完</span>
              {section.project && <span className="ver">{section.project.version}</span>}
              <span className="page-actions">{actions}</span>
            </div>
          </header>

          {toc.length > 0 && (
            <details className="toc-mobile" data-pagefind-ignore>
              <summary>本页目录</summary>
              <ul>
                {toc.map((t) => (
                  <li key={t.id} data-depth={t.depth}><a href={`#${t.id}`}>{t.text}</a></li>
                ))}
              </ul>
            </details>
          )}

          <div className="prose">{content}</div>
        </article>

        <div className="page-foot">
          <a href={edit} rel="noopener"><Pencil size={14} aria-hidden="true" />在 GitHub 上编辑此页</a>
          {doc.updated && (
            <span>最后更新 <time dateTime={doc.updated}>{new Intl.DateTimeFormat('zh-CN', { dateStyle: 'long', timeZone: 'Asia/Shanghai' }).format(new Date(doc.updated))}</time></span>
          )}
        </div>
        <nav className="pager" aria-label="上一篇和下一篇">
          {prev ? <Link href={prev.href} rel="prev"><span><ArrowLeft size={14} aria-hidden="true" />上一篇</span><strong>{prev.title}</strong></Link> : <span />}
          {next ? <Link href={next.href} rel="next" className="next"><span>下一篇<ArrowRight size={14} aria-hidden="true" /></span><strong>{next.title}</strong></Link> : <span />}
        </nav>
      </main>

      <aside className="toc" aria-label="本页目录">
        <div className="toc-inner">
          <h2>本页目录</h2>
          <Toc items={toc} />
          <div className="toc-actions">
            {actions}
            <a href="#_top"><ArrowUp size={14} aria-hidden="true" />回到顶部</a>
          </div>
        </div>
      </aside>
    </div>
  );
}
