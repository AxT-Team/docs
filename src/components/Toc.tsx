'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { TocItem } from '@/lib/mdx';

const INDENT = 12;
const TURN = 5;
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** 页内目录。轨道线在子级处向右折进，当前位置的高亮段沿轨道滑动。 */
export function Toc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState('');
  const [rail, setRail] = useState<{ d: string; w: number; h: number } | null>(null);
  const [thumb, setThumb] = useState<{ top: number; height: number } | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const segs = useRef<{ top: number; height: number }[]>([]);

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
      const xs = rows.map((li) => (li.dataset.depth === '3' ? INDENT : 0) + 0.5);
      let d = '';
      // 斜线只占相邻两项之间的 TURN*2 像素，每项的高亮段避开它，拐角处不会带出一截
      segs.current = rows.map((li, i) => {
        const top = li.offsetTop + (i > 0 && xs[i - 1] !== xs[i] ? TURN : 0);
        const bottom = li.offsetTop + li.offsetHeight - (i < rows.length - 1 && xs[i + 1] !== xs[i] ? TURN : 0);
        d += `${i ? ' L' : 'M'}${xs[i]} ${top} L${xs[i]} ${bottom}`;
        return { top, height: bottom - top };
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
    if (!ul) return;
    const i = [...ul.children].findIndex((li) => li.querySelector('a[aria-current="true"]'));
    const seg = segs.current[i];
    if (seg) setThumb(seg);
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
