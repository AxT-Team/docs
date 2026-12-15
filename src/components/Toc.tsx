'use client';
import { useEffect, useState } from 'react';
import type { TocItem } from '@/lib/mdx';

/** 页内目录，随滚动高亮当前小节。 */
export function Toc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState('');

  useEffect(() => {
    const heads = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    if (!heads.length) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 120;
      let current = '';
      for (const h of heads) {
        if (h.getBoundingClientRect().top - offset <= 64) current = h.id;
        else break;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = heads[heads.length - 1].id;
      setActive(current);
    };
    const onScroll = () => (frame ||= requestAnimationFrame(update));
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [items]);

  return (
    <ul>
      <li>
        <a href="#_top" aria-current={active === '' ? 'true' : undefined}>概述</a>
      </li>
      {items.map((i) => (
        <li key={i.id} data-depth={i.depth}>
          <a href={`#${i.id}`} aria-current={active === i.id ? 'true' : undefined}>{i.text}</a>
        </li>
      ))}
    </ul>
  );
}
