import { site } from '@site';

/** 首页没有侧栏，版权信息放在页面最下面一行；文档页的在侧栏左下角。 */
export function Footer() {
  return (
    <footer className="footer shell" data-pagefind-ignore>
      <span>© {new Date().getFullYear()} {site.org} · 文档内容以 CC BY 4.0 协议发布</span>
      <nav aria-label="资源">
        <a href={site.repo} rel="noopener">GitHub</a>
        <a href="/llms.txt">llms.txt</a>
        <a href="/sitemap.xml">Sitemap</a>
      </nav>
    </footer>
  );
}
