'use client';
import { useEffect } from 'react';

/** 全站事件委托：代码块复制、复制为 Markdown；滚动后给顶栏加悬浮态。服务端渲染的按钮只需带上 data 属性。 */
export function Behaviors() {
  useEffect(() => {
    const flash = (el: HTMLElement, ok: boolean) => {
      el.dataset.state = ok ? 'copied' : 'failed';
      const label = el.querySelector('[data-label]');
      const original = label?.textContent;
      if (label) label.textContent = ok ? '已复制' : '复制失败';
      setTimeout(() => {
        delete el.dataset.state;
        if (label && original) label.textContent = original;
      }, 1600);
    };
    const onClick = async (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-copy],[data-copy-md]');
      if (!el || el.dataset.state) return;
      try {
        const text = el.dataset.copy ?? (await (await fetch(el.dataset.copyMd!)).text());
        await navigator.clipboard.writeText(text);
        flash(el, true);
      } catch {
        flash(el, false);
      }
    };
    const root = document.documentElement;
    const onScroll = () => root.toggleAttribute('data-scrolled', window.scrollY > 12);
    onScroll();
    document.addEventListener('click', onClick);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);
  return null;
}
