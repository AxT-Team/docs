'use client';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CornerDownLeft, FileText, Hash, Search as SearchIcon, SearchX } from 'lucide-react';
import { Icon as NamedIcon } from './icons';

type Sub = { title: string; url: string; excerpt: string };
type Result = { url: string; excerpt: string; meta: { title?: string }; sub_results: Sub[] };
type Pagefind = {
  init(): Promise<void>;
  options(o: Record<string, unknown>): Promise<void>;
  debouncedSearch(q: string, o?: unknown, ms?: number): Promise<{ results: { data(): Promise<Result> }[] } | null>;
};
type Item = { url: string; title: string; excerpt: string; kind: 'section' | 'page' | 'hash'; group?: string; icon?: string };
export type Section = { slug: string; name: string; desc: string; icon: string };

const MAX_PAGES = 8;
const MAX_SUBS = 3;
let pagefind: Promise<Pagefind | null> | undefined;

export function loadPagefind() {
  return (pagefind ??= (async () => {
    try {
      const pf: Pagefind = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ `${location.origin}/pagefind/pagefind.js`);
      await pf.options({ excerptLength: 18 });
      await pf.init();
      return pf;
    } catch {
      pagefind = undefined;
      return null;
    }
  })());
}

/** 摘要常以标题本身开头，去掉这段重复文字。Pagefind 的摘要已转义，只含 <mark>。 */
function stripTitle(excerpt: string, title: string) {
  const plain = excerpt.replace(/<\/?mark>/g, '');
  const trim = (x: string) => x.replace(/^[\s。.,，:：;；、—-]+/, '');
  if (!title || !plain.startsWith(title)) return trim(excerpt);
  let seen = 0;
  let i = 0;
  while (i < excerpt.length && seen < title.length) {
    const tag = /^<\/?mark>/.exec(excerpt.slice(i));
    if (tag) i += tag[0].length;
    else {
      i++;
      seen++;
    }
  }
  return trim(excerpt.slice(i).replace(/^<\/mark>/, ''));
}

const path = (url: string) => {
  const [p, hash] = url.split('#');
  const clean = p.replace(/\.html$/, '/');
  return (clean.endsWith('/') ? clean : `${clean}/`) + (hash ? `#${hash}` : '');
};

/** 搜索面板本体。首次打开时才加载这个模块；open 由外层的触发按钮控制。 */
export default function SearchPalette({ sections, open, onClose }: { sections: Section[]; open: boolean; onClose: () => void }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const seq = useRef(0);
  const [query, setQuery] = useState('');
  const [found, setFound] = useState<Item[] | null>(null);
  const [message, setMessage] = useState('');
  const [active, setActive] = useState(0);
  const [busy, setBusy] = useState(false);

  const defaults: Item[] = sections.map((s) => ({ url: `/${s.slug}/`, title: s.name, excerpt: s.desc, kind: 'section', group: '跳转到', icon: s.icon }));
  const items = found ?? defaults;

  /** 先播放退场动画再真正关闭；没有动画（省电模式、减少动效）时立即关闭。 */
  const close = useCallback(() => {
    const d = dialog.current;
    if (!d?.open || d.dataset.closing !== undefined) return;
    const finish = () => {
      delete d.dataset.closing;
      d.close();
    };
    d.dataset.closing = '';
    if (getComputedStyle(d).animationName === 'none') return finish();
    const timer = setTimeout(finish, 220);
    d.addEventListener('animationend', (e) => e.target === d && (clearTimeout(timer), finish()), { once: true });
  }, []);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      document.documentElement.dataset.searchOpen = '';
      input.current?.select();
      loadPagefind();
    } else if (!open && d.open) close();
  }, [open, close]);

  useEffect(() => {
    const id = ++seq.current;
    const q = query.trim();
    if (!q) {
      setBusy(false);
      setFound(null);
      setMessage('');
      setActive(0);
      return;
    }
    setBusy(true);
    (async () => {
      const pf = await loadPagefind();
      if (id !== seq.current) return;
      if (!pf) {
        setBusy(false);
        setFound([]);
        return setMessage('搜索索引仅在构建后可用，请先运行 npm run build。');
      }
      const res = await pf.debouncedSearch(q, {}, 120);
      if (!res || id !== seq.current) return;
      const pages = await Promise.all(res.results.slice(0, MAX_PAGES).map((r) => r.data()));
      if (id !== seq.current) return;
      const names = Object.fromEntries(sections.map((s) => [s.slug, s.name]));
      const grouped = new Map<string, Item[]>();
      for (const p of pages) {
        const url = path(p.url);
        const group = names[url.split('/').filter(Boolean)[0]] ?? '文档';
        const title = p.meta.title ?? url;
        const subs = p.sub_results.filter((s) => s.url.includes('#') && s.title !== title).slice(0, MAX_SUBS);
        const bucket = grouped.get(group) ?? [];
        bucket.push({ url, title, excerpt: subs.length ? '' : stripTitle(p.excerpt, title), kind: 'page', group });
        for (const s of subs) bucket.push({ url: path(s.url), title: s.title, excerpt: stripTitle(s.excerpt, s.title), kind: 'hash', group });
        grouped.set(group, bucket);
      }
      const flat = [...grouped.values()].flat();
      setBusy(false);
      setFound(flat);
      setMessage(flat.length ? '' : `没有找到与“${q}”相关的内容`);
      setActive(0);
      if (list.current) list.current.scrollTop = 0;
    })();
  }, [query, sections]);

  useEffect(() => {
    list.current?.querySelector('[data-active]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const go = (item?: Item) => {
    if (!item) return;
    close();
    router.push(item.url);
  };

  return (
    <dialog
      ref={dialog}
      className="cmdk"
      aria-label="搜索文档"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClose={() => {
        delete document.documentElement.dataset.searchOpen;
        setQuery('');
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="cmdk-panel">
        <div className="cmdk-head" data-busy={busy ? '' : undefined}>
          <SearchIcon size={18} strokeWidth={1.75} aria-hidden="true" />
          <input
            ref={input}
            type="search"
            value={query}
            placeholder="搜索文档、指南与 API"
            aria-label="搜索文档"
            role="combobox"
            aria-expanded="true"
            aria-controls="cmdk-list"
            aria-activedescendant={items[active] ? `cmdk-${active}` : undefined}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="search"
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              const n = items.length;
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                if (n) setActive((a) => (a + (e.key === 'ArrowDown' ? 1 : -1) + n) % n);
              } else if (e.key === 'Escape') {
                e.preventDefault();
                close();
              } else if (e.key === 'Enter') {
                e.preventDefault();
                go(items[active]);
              }
            }}
          />
          <button type="button" className="kbd cmdk-esc" onClick={close} aria-label="关闭搜索">Esc</button>
          <button type="button" className="cmdk-cancel" onClick={close}>取消</button>
        </div>

        <div className="cmdk-body" id="cmdk-list" role="listbox" aria-label="搜索结果" ref={list}>
          {items.map((item, i) => (
            <div key={item.url + i} role="presentation">
              {item.group !== items[i - 1]?.group && <div className="cmdk-group" role="presentation">{item.group}</div>}
              <a
                id={`cmdk-${i}`}
                className={`cmdk-item ${item.kind}`}
                role="option"
                aria-selected={i === active}
                data-active={i === active ? '' : undefined}
                href={item.url}
                onMouseMove={() => i !== active && setActive(i)}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                  e.preventDefault();
                  go(item);
                }}
              >
                <span className="cmdk-icon">
                  {item.kind === 'section' ? <NamedIcon name={item.icon ?? 'file'} /> : item.kind === 'page' ? <FileText size={16} strokeWidth={1.75} aria-hidden="true" /> : <Hash size={14} strokeWidth={1.75} aria-hidden="true" />}
                </span>
                <span className="cmdk-text">
                  <span className="cmdk-title">{item.title}</span>
                  {item.excerpt && <span className="cmdk-desc" dangerouslySetInnerHTML={{ __html: item.excerpt }} />}
                </span>
                <CornerDownLeft className="cmdk-enter" size={14} strokeWidth={1.75} aria-hidden="true" />
              </a>
            </div>
          ))}
          {message && (
            <p className="cmdk-empty" role="status">
              <SearchX size={22} strokeWidth={1.5} aria-hidden="true" />
              {message}
            </p>
          )}
        </div>

        <div className="cmdk-foot" aria-hidden="true">
          <span><kbd className="kbd">↑</kbd><kbd className="kbd">↓</kbd>选择</span>
          <span><kbd className="kbd">↵</kbd>打开</span>
          <span><kbd className="kbd">Esc</kbd>关闭</span>
          {found && found.length > 0 && <span className="cmdk-count">{found.length} 条结果</span>}
        </div>
      </div>
    </dialog>
  );
}
