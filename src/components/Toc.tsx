'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { TocItem } from '@/lib/mdx';

const INDENT = 12;
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** 页内目录。轨道线在子级处向右折进，当前位置的高亮段沿轨道滑动。 */
export function Toc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState('');
  const [rail, setRail] = useState<{ d: string; w: number; h: number } | null>(null);
  const [thumb, setThumb] = useState<{ top: number; height: number } | null>(null);
  const list = useRef<HTMLUListElement>(null);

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

  // 按每一项的位置和层级画出轨道：同级是竖线，层级变化处用一小段斜线过渡。
  useIsoLayoutEffect(() => {
    const ul = list.current;
    if (!ul) return;
    const measure = () => {
      const rows = [...ul.querySelectorAll<HTMLElement>('li')];
      if (!rows.length || !ul.offsetHeight) return setRail(null);
      let d = '';
      let prevX = 0;
      rows.forEach((li, i) => {
        const x = (li.dataset.depth === '3' ? INDENT : 0) + 0.5;
        const top = li.offsetTop;
        const bottom = top + li.offsetHeight;
        if (i === 0) d += `M${x} ${top}`;
        else if (x !== prevX) d += ` L${prevX} ${top - 5} L${x} ${top + 5}`;
        d += ` L${x} ${bottom}`;
        prevX = x;
      });
      setRail({ d, w: INDENT + 1, h: ul.offsetHeight });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(ul);
    return () => ro.disconnect();
  }, [items]);

  useIsoLayoutEffect(() => {
    const ul = list.current;
    const li = ul?.querySelector<HTMLElement>('a[aria-current="true"]')?.parentElement;
    if (li) setThumb({ top: li.offsetTop, height: li.offsetHeight });
  }, [active, rail]);

  const mask = rail
    ? `url("data:image/svg+xml,${encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${rail.w} ${rail.h}'><path d='${rail.d}' stroke='black' stroke-width='1' fill='none'/></svg>`,
      )}")`
    : undefined;

  return (
    <div className="toc-list" data-rail={rail ? '' : undefined}>
      {rail && (
        <>
          <svg className="toc-rail" aria-hidden="true" width={rail.w} height={rail.h} viewBox={`0 0 ${rail.w} ${rail.h}`}>
            <path d={rail.d} fill="none" stroke="currentColor" strokeWidth="1" />
          </svg>
          <div className="toc-track" aria-hidden="true" style={{ width: rail.w, height: rail.h, maskImage: mask, WebkitMaskImage: mask }}>
            {thumb && <span style={{ transform: `translateY(${thumb.top}px)`, height: thumb.height }} />}
          </div>
        </>
      )}
      <ul ref={list}>
        <li>
          <a href="#_top" aria-current={active === '' ? 'true' : undefined}>概述</a>
        </li>
        {items.map((i) => (
          <li key={i.id} data-depth={i.depth}>
            <a href={`#${i.id}`} aria-current={active === i.id ? 'true' : undefined}>{i.text}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
