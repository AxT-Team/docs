'use client';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

const EVENT = 'cd:tabs';

/** 标签页。相同 syncKey 的标签页全站同步选择，并记住上次的选择。 */
export function TabsClient({ syncKey, labels, panels }: { syncKey?: string; labels: string[]; panels: ReactNode[] }) {
  const [active, setActive] = useState(0);
  const id = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!syncKey) return;
    const apply = (label: string | null) => {
      const i = label ? labels.indexOf(label) : -1;
      if (i >= 0) setActive(i);
    };
    apply(localStorage.getItem(`tabs:${syncKey}`));
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ key: string; label: string }>).detail;
      if (d.key === syncKey) apply(d.label);
    };
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, [syncKey, labels]);

  const select = (i: number, focus = false) => {
    setActive(i);
    if (focus) tabs.current[i]?.focus();
    if (syncKey) {
      localStorage.setItem(`tabs:${syncKey}`, labels[i]);
      window.dispatchEvent(new CustomEvent(EVENT, { detail: { key: syncKey, label: labels[i] } }));
    }
  };
  const onKey = (e: KeyboardEvent) => {
    const n = labels.length;
    const next = e.key === 'ArrowRight' ? (active + 1) % n : e.key === 'ArrowLeft' ? (active - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    select(next, true);
  };

  return (
    <div className="tabs">
      <div className="tabs-list" role="tablist" onKeyDown={onKey}>
        {labels.map((label, i) => (
          <button
            key={label}
            ref={(el) => { tabs.current[i] = el; }}
            type="button"
            role="tab"
            id={`${id}t${i}`}
            aria-controls={`${id}p${i}`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            onClick={() => select(i)}
          >
            {label}
          </button>
        ))}
      </div>
      {panels.map((panel, i) => (
        <div key={i} role="tabpanel" id={`${id}p${i}`} aria-labelledby={`${id}t${i}`} hidden={i !== active} className="tabs-panel">
          {panel}
        </div>
      ))}
    </div>
  );
}
