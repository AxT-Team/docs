import Link from 'next/link';
import { site } from '@site';
import { getDoc, resolveSection, sections } from '@/lib/content.mjs';
import { ArrowUpRight } from 'lucide-react';
import { Icon, GitHubMark } from './icons';

/** 左侧导航。手机端它同时是抽屉菜单，顶部多一组项目切换。 */
export function Sidebar({ id }: { id?: string }) {
  const section = id ? resolveSection(id) : undefined;
  return (
    <aside className={`sidebar${section ? '' : ' drawer-only'}`} id="sidebar">
      <nav aria-label="文档导航">
        <ul className="switcher">
          {sections.map((s) => (
            <li key={s.slug}>
              <Link href={`/${s.slug}/`} prefetch={false} aria-current={s.slug === section?.slug ? 'true' : undefined}>
                <Icon name={s.icon} />
                {s.name}
              </Link>
            </li>
          ))}
        </ul>
        {section && (
          <div className="project-meta">
            <span className="mark"><Icon name={section.icon} size={18} /></span>
            <strong>{section.name}</strong>
            {section.project && (
              <p>
                {section.project.license && (
                  <>
                    <span title={section.project.version}>{section.project.version.split('+')[0]}</span>
                    <span>{section.project.license}</span>
                  </>
                )}
                <a href={section.project.link?.href ?? section.project.repo} rel="noopener">
                  {section.project.link?.label ?? '源码'}
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </p>
            )}
          </div>
        )}
        {section?.sidebar.map((group: { label: string; items: string[] }) => (
          <section key={group.label} className="nav-group">
            <h2>{group.label}</h2>
            <ul>
              {group.items.map((item) => (
                <li key={item}>
                  <Link href={`/${item}/`} aria-current={item === id ? 'page' : undefined}>
                    {item === section.slug ? '概览' : (getDoc(item)?.title ?? item)}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <div className="sidebar-foot">
          <p>
            <a href={site.repo} rel="noopener">
              <GitHubMark size={14} />
              GitHub
            </a>
            <Link href="/community/contributing/" prefetch={false}>参与贡献</Link>
            <a href="/llms.txt">llms.txt</a>
          </p>
          <small>© {new Date().getFullYear()} {site.org} · CC BY 4.0</small>
        </div>
      </nav>
    </aside>
  );
}
