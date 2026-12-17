import { Footer } from '@/components/Footer';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { site, projects } from '@site';
import { abs, docCount, jsonLd } from '@/lib/content.mjs';
import { Icon } from '@/components/icons';
import { Sidebar } from '@/components/Sidebar';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: { title: `${site.name} — ${site.tagline}`, description: site.description, url: '/', images: [{ url: abs('/og/index.png'), width: 1200, height: 630, alt: site.name }] },
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd() }} />
      <Sidebar />
      <main className="shell home" id="_top">
        <section className="hero">
          <h1>
            社区项目文档<span>安装、指南与 API 参考</span>
          </h1>
          <p>{projects.map((p: { name: string }) => p.name).join('、')} 的官方文档：从安装上手到 SDK 接入、插件开发与部署运维，按项目查阅，支持全文搜索。</p>
          <div className="hero-actions">
            <Link className="btn primary" href="/community/contributing/">贡献指南</Link>
            <Link className="btn secondary" href="/community/writing-guide/">写作规范</Link>
          </div>
        </section>

        <ul className="projects" id="projects" aria-label="项目">
          {projects.map((p: (typeof projects)[number]) => (
            <li key={p.slug}>
              <Link href={`/${p.slug}/`}>
                <span className="projects-top">
                  <span className="mark"><Icon name={p.icon} size={18} /></span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </span>
                <strong>{p.name}</strong>
                <span className="desc">{p.tagline}</span>
                <span className="foot">
                  <span><i style={{ background: p.accent }} />{p.language}</span>
                  <span>{p.version}</span>
                  <span>{p.license ?? p.note}</span>
                  <span className="n">{docCount(p.slug)} 篇</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

      </main>
      <Footer />
    </>
  );
}
