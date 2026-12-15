'use client';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import type { Section } from './SearchPalette';

const load = () => import('./SearchPalette');
const Palette = lazy(load);

/** 顶栏的搜索入口。面板代码在首次悬停、聚焦或打开时才下载，不占首屏。 */
export function Search({ sections }: { sections: Section[] }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [mac, setMac] = useState(false);

  useEffect(() => {
    setMac(/(Mac|iPhone|iPod|iPad)/i.test(navigator.platform));
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
      if ((e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        setMounted(true);
        setOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <button
        type="button"
        className="search-trigger"
        onPointerEnter={load}
        onFocus={load}
        onClick={() => {
          setMounted(true);
          setOpen(true);
        }}
        aria-label="搜索文档"
        aria-keyshortcuts={mac ? 'Meta+K' : 'Control+K'}
      >
        <SearchIcon size={15} strokeWidth={1.75} aria-hidden="true" />
        <span>搜索文档…</span>
        <kbd className="kbd">{mac ? '⌘K' : 'Ctrl K'}</kbd>
      </button>
      {mounted && (
        <Suspense fallback={null}>
          <Palette sections={sections} open={open} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
