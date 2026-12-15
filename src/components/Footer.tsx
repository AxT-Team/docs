import Link from 'next/link';
import { site } from '@site';
import { sections } from '@/lib/content.mjs';
import { Logo } from './Logo';

const community = [
  { href: '/community/contributing/', t: '贡献指南' },
  { href: '/community/add-a-project/', t: '接入新项目' },
  { href: '/community/writing-guide/', t: '写作规范' },
  { href: '/community/components/', t: '组件展示' },
];

export function Footer() {
  return (
    <footer className="footer" data-pagefind-ignore>
      <div className="shell">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/" className="brand">
              <Logo />
              <span>{site.name}</span>
            </Link>
            <p>{site.tagline}</p>
          </div>
          <nav aria-label="项目">
            <h2>项目</h2>
            <ul>
              {sections.filter((s) => s.project).map((s) => (
                <li key={s.slug}><Link prefetch={false} href={`/${s.slug}/`}>{s.name}</Link></li>
              ))}
            </ul>
          </nav>
          <nav aria-label="社区">
            <h2>社区</h2>
            <ul>
              {community.map((c) => (
                <li key={c.href}><Link prefetch={false} href={c.href}>{c.t}</Link></li>
              ))}
            </ul>
          </nav>
          <nav aria-label="资源">
            <h2>资源</h2>
            <ul>
              <li><a href={site.repo} rel="noopener">GitHub</a></li>
              <li><a href="/llms.txt">llms.txt</a></li>
              <li><a href="/sitemap.xml">Sitemap</a></li>
            </ul>
          </nav>
        </div>
        <div className="footer-base">
          <span>© {new Date().getFullYear()} {site.org}</span>
          <span>文档内容以 CC BY 4.0 协议发布</span>
        </div>
      </div>
    </footer>
  );
}
