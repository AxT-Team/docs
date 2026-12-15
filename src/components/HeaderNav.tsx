'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Check, ChevronsUpDown, Menu, X } from 'lucide-react';
import { Icon } from './icons';

type Item = { slug: string; name: string; desc: string; icon: string };

/** 顶栏里的项目切换：按钮显示当前项目，点开是带说明的下拉列表。 */
export function ProjectMenu({ items }: { items: Item[] }) {
  const pathname = usePathname();
  const current = items.find((i) => i.slug === pathname.split('/')[1]);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      root.current?.querySelector('button')?.focus();
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="pmenu" ref={root} data-open={open ? '' : undefined}>
      <button type="button" className="pmenu-btn" aria-haspopup="true" aria-expanded={open} aria-controls="pmenu-list" onClick={() => setOpen((o) => !o)}>
        {current ? <Icon name={current.icon} size={15} /> : null}
        <span>{current?.name ?? '选择项目'}</span>
        <ChevronsUpDown size={14} strokeWidth={1.75} aria-hidden="true" />
      </button>
      <div className="pmenu-pop" id="pmenu-list" inert={!open}>
        <p>项目</p>
        <ul>
          {items.map((i) => (
            <li key={i.slug}>
              <Link href={`/${i.slug}/`} aria-current={i === current ? 'true' : undefined} onClick={() => setOpen(false)}>
                <span className="pmenu-icon"><Icon name={i.icon} /></span>
                <span className="pmenu-text">
                  <strong>{i.name}</strong>
                  <small>{i.desc}</small>
                </span>
                {i === current && <Check size={15} strokeWidth={2} aria-hidden="true" />}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** 手机端的导航抽屉开关。抽屉本身是页面里的侧栏，用 html[data-nav] 控制显隐。 */
export function MenuButton() {
  const pathname = usePathname();
  const set = (open: boolean) => {
    const root = document.documentElement;
    if (open) root.dataset.nav = 'open';
    else delete root.dataset.nav;
    document.querySelectorAll('[data-menu]').forEach((b) => b.setAttribute('aria-expanded', String(open)));
  };

  useEffect(() => set(false), [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && set(false);
    const mq = matchMedia('(min-width: 50rem)');
    const onMq = () => mq.matches && set(false);
    window.addEventListener('keydown', onKey);
    mq.addEventListener('change', onMq);
    return () => {
      window.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onMq);
    };
  }, []);

  return (
    <button type="button" className="icon-btn menu-btn" data-menu aria-label="菜单" aria-expanded="false" aria-controls="sidebar" onClick={() => set(document.documentElement.dataset.nav !== 'open')}>
      <Menu className="i-open" size={18} strokeWidth={1.75} aria-hidden="true" />
      <X className="i-close" size={18} strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}
