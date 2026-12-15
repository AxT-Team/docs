import Link from 'next/link';
import { Sidebar } from '@/components/Sidebar';

export const metadata = { title: '页面不存在', robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <Sidebar />
      <main className="shell notfound" id="_top">
        <p>404</p>
        <h1>页面不存在</h1>
        <span>链接可能已失效，或者页面被移动了。</span>
        <Link className="btn primary" href="/">回到首页</Link>
      </main>
    </>
  );
}
