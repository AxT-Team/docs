import Link from 'next/link';
import { site } from '@site';
import { sections } from '@/lib/content.mjs';
import { GitHubMark } from './icons';
import { MenuButton, ProjectMenu } from './HeaderNav';
import { Logo } from './Logo';
import { Search } from './Search';
import { ThemeToggle } from './ThemeToggle';

export function Header() {
  const items = sections.map((s) => ({ slug: s.slug, name: s.name, desc: s.tagline, icon: s.icon }));
  return (
    <header className="header">
      <div className="shell header-main">
        <div className="header-start">
          <Link href="/" className="brand">
            <Logo />
            <span>{site.name}</span>
          </Link>
          <ProjectMenu items={items} />
        </div>
        <Search sections={items} />
        <div className="header-tools">
          <a className="icon-btn gh" href={site.repo} rel="noopener" aria-label="GitHub">
            <GitHubMark />
          </a>
          <ThemeToggle />
          <MenuButton />
        </div>
      </div>
    </header>
  );
}
