'use client';
import { useEffect, useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';

type Mode = 'auto' | 'light' | 'dark';
const modes = [
  { id: 'auto', label: '跟随系统', Icon: Monitor },
  { id: 'light', label: '浅色', Icon: Sun },
  { id: 'dark', label: '深色', Icon: Moon },
] as const;

/** 在 <head> 内联执行，首屏绘制前确定主题，避免闪烁。 */
export const themeScript = `(function(){try{var m=localStorage.getItem('theme')||'auto';var d=m==='auto'?matchMedia('(prefers-color-scheme: light)').matches?'light':'dark':m;document.documentElement.dataset.theme=d;document.documentElement.dataset.themeMode=m}catch(e){}try{var n=navigator,c=n.connection;if(n.deviceMemory<4||n.hardwareConcurrency<=2||(c&&c.saveData))document.documentElement.dataset.lite=''}catch(e){}})()`;

export function ThemeToggle() {
  const [mode, setMode] = useState<Mode | null>(null);

  useEffect(() => {
    setMode((document.documentElement.dataset.themeMode as Mode) || 'auto');
  }, []);

  useEffect(() => {
    if (!mode) return;
    const mq = matchMedia('(prefers-color-scheme: light)');
    const apply = () => {
      document.documentElement.dataset.theme = mode === 'auto' ? (mq.matches ? 'light' : 'dark') : mode;
      document.documentElement.dataset.themeMode = mode;
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [mode]);

  const pick = (m: Mode) => {
    setMode(m);
    localStorage.setItem('theme', m);
  };

  return (
    <div
      className="theme"
      role="radiogroup"
      aria-label="主题"
      onKeyDown={(e) => {
        const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        const i = (modes.findIndex((m) => m.id === (mode ?? 'auto')) + d + 3) % 3;
        pick(modes[i].id);
        (e.currentTarget.children[i] as HTMLElement).focus();
      }}
    >
      {modes.map(({ id, label, Icon }) => (
        <button key={id} type="button" role="radio" aria-checked={mode === id} aria-label={label} title={label} tabIndex={(mode ?? 'auto') === id ? 0 : -1} onClick={() => pick(id)}>
          <Icon size={14} strokeWidth={1.75} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
